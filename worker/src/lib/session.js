
const COOKIE_NAME = "connect.sid";

/**
 * Converts bytes into a URL-safe Base64 string.
 */
function toBase64Url(bytes) {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(value) {
  const base64 = value
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const binary = atob(base64);

  return Uint8Array.from(binary, (char) =>
    char.charCodeAt(0)
  );
}

/**
 * Creates an HMAC-SHA256 signature for a session ID.
 */
async function signSessionId(sessionId, secret) {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(sessionId)
  );

  return toBase64Url(new Uint8Array(signature));
}

/**
 * Creates the signed session cookie value.
 */
export async function createSessionCookieValue(sessionId, secret) {
  const signature = await signSessionId(sessionId, secret);

  return `${sessionId}.${signature}`;
}

/**
 * Verifies a signed session cookie and returns its session ID.
 * Returns null if the cookie is invalid.
 */
export async function verifySessionCookie(cookieValue, secret) {
  if (!cookieValue) return null;

  const separatorIndex = cookieValue.lastIndexOf(".");

  if (separatorIndex === -1) return null;

  const sessionId = cookieValue.slice(0, separatorIndex);
  const suppliedSignature = cookieValue.slice(separatorIndex + 1);

  if (!sessionId || !suppliedSignature) return null;

  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"]
  );

  try {
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      fromBase64Url(suppliedSignature),
      encoder.encode(sessionId)
    );

    return valid ? sessionId : null;
  } catch {
    return null;
  }
}

/**
 * Extracts the session cookie from a Cookie header.
 */
export function getSessionCookie(request) {
  const cookieHeader = request.headers.get("Cookie");

  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(";");

  for (const cookie of cookies) {
    const [name, ...valueParts] = cookie.trim().split("=");

    if (name === COOKIE_NAME) {
      return valueParts.join("=");
    }
  }

  return null;
}


const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
const SESSION_REFRESH_INTERVAL_SECONDS = 15 * 60;

/**
 * Creates a new session record in D1.
 */
export async function createSession(
  db,
  sessionId,
  sessionData,
  expectedPasswordHash
) {
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_SECONDS * 1000
  ).toISOString();

  const result = await db.prepare(`
    INSERT INTO session (sid, sess, expire)
    SELECT ?, ?, ?
    FROM users
    WHERE id = ?
      AND deleted = false
      AND password_hash = ?
  `).bind(
    sessionId,
    JSON.stringify(sessionData),
    expiresAt,
    sessionData.userId,
    expectedPasswordHash
  ).run();

  if (result.meta.changes === 0) {
    return null;
  }

  return expiresAt;
}

/**
 * Retrieves a session from D1.
 * Deletes the record if it has expired.
 */
export async function getSession(db, sessionId) {
  const now = new Date().toISOString();

  const result = await db.prepare(`
    SELECT sess, expire
    FROM session
    WHERE sid = ? AND expire > ?
  `).bind(sessionId, now).first();

  if (!result) {
    // Remove an expired record, if one exists.
    await db.prepare(`
      DELETE FROM session
      WHERE sid = ? AND expire <= ?
    `).bind(sessionId, now).run();

    return null;
  }

  try {
    return {
      data: JSON.parse(result.sess),
      expiresAt: result.expire,
    };
  } catch {
    await deleteSession(db, sessionId);
    return null;
  }
}

/**
 * Updates changed session properties and refreshes expiration.
 */
export async function updateSession(
  db,
  sessionId,
  sessionData,
  originalData
) {
  const now = new Date();

  const expiresAt = new Date(
    now.getTime() + SESSION_TTL_SECONDS * 1000
  ).toISOString();

  const changes = [];

  if (
    sessionData.lastAccessedListId !==
    originalData.lastAccessedListId
  ) {
    changes.push([
      "$.lastAccessedListId",
      sessionData.lastAccessedListId ?? null,
    ]);
  }

  if (
    sessionData.appData?.lastSelectedListId !==
    originalData.appData?.lastSelectedListId
  ) {
    changes.push([
      "$.appData.lastSelectedListId",
      sessionData.appData?.lastSelectedListId ?? null,
    ]);
  }

  let sessionExpression = "sess";
  const values = [];

  for (const [path, value] of changes) {
    sessionExpression = `json_set(${sessionExpression}, ?, ?)`;

    values.push(path, value);
  }

  const result = await db.prepare(`
    UPDATE session
    SET sess = ${sessionExpression},
        expire = ?
    WHERE sid = ? AND expire > ?
  `).bind(
    ...values,
    expiresAt,
    sessionId,
    now.toISOString()
  ).run();

  return {
    updated: result.meta.changes > 0,
    expiresAt,
  };
}

/**
 * Deletes a session from D1.
 */
export async function deleteSession(db, sessionId) {
  await db.prepare(`
    DELETE FROM session
    WHERE sid = ?
  `).bind(sessionId).run();
}


/**
 * Builds a Set-Cookie header for an authenticated session.
 */
export function buildSessionCookie(
  cookieValue,
  { rememberMe = false, secure = false } = {}
) {
  const attributes = [
    `${COOKIE_NAME}=${cookieValue}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];

  if (rememberMe) {
    attributes.push(`Max-Age=${SESSION_TTL_SECONDS}`);
  }

  if (secure) {
    attributes.push("Secure");
  }

  return attributes.join("; ");
}

/**
 * Builds a Set-Cookie header that removes the session cookie.
 */
export function clearSessionCookie({ secure = false } = {}) {
  const attributes = [
    `${COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];

  if (secure) {
    attributes.push("Secure");
  }

  return attributes.join("; ");
}


/**
 * Loads an existing session from an incoming request.
 */
export async function loadSession(request, env) {
  const cookieValue = getSessionCookie(request);

  const sessionId = await verifySessionCookie(
    cookieValue,
    env.SESSION_SECRET
  );

  if (!sessionId) return null;

  const session = await getSession(env.DB, sessionId);

  if (!session) return null;

  return {
    id: sessionId,
    data: session.data,
    expiresAt: session.expiresAt,
  };
}

/**
 * Creates a new authenticated session.
 */
export async function startSession(
  env,
  userId,
  {
    rememberMe = false,
    secure = false,
    previousSession = null,
    expectedPasswordHash,
  } = {}
) {
  const sessionId = crypto.randomUUID();

  const data = {
    userId,
    rememberMe,
  };

  const cookieValue = await createSessionCookieValue(
    sessionId,
    env.SESSION_SECRET
  );

  const expiresAt = await createSession(
    env.DB,
    sessionId,
    data,
    expectedPasswordHash
  );

  if (!expiresAt) {
    return null;
  }

  if (previousSession) {
    await deleteSession(env.DB, previousSession.id);
  }

  return {
    id: sessionId,
    data,
    cookie: buildSessionCookie(cookieValue, {
      rememberMe,
      secure,
    }),
  };
}

/**
 * Saves session data and refreshes its expiration.
 */
export async function saveSession(
  env,
  session,
  { secure = false, originalData } = {}
) {
  const result = await updateSession(
    env.DB,
    session.id,
    session.data,
    originalData
  );

  if (!result.updated) {
    return null;
  }

  const cookieValue = await createSessionCookieValue(
    session.id,
    env.SESSION_SECRET
  );

  return buildSessionCookie(cookieValue, {
    rememberMe: session.data.rememberMe,
    secure,
  });
}

/**
 * Destroys a session and returns a clearing cookie.
 */
export async function destroySession(
  env,
  session,
  { secure = false } = {}
) {
  if (session) {
    await deleteSession(env.DB, session.id);
  }

  return clearSessionCookie({ secure });
}

/**
 * Refreshes a session's expiration without modifying its data.
 */
export async function touchSession(
  env,
  session,
  { secure = false } = {}
) {
  const now = new Date();

  const refreshThreshold = new Date(
    now.getTime() +
    (SESSION_TTL_SECONDS -
      SESSION_REFRESH_INTERVAL_SECONDS) * 1000
  ).toISOString();

  // Skip refreshing recently updated sessions.
  if (session.expiresAt > refreshThreshold) {
    return null;
  }

  const expiresAt = new Date(
    now.getTime() + SESSION_TTL_SECONDS * 1000
  ).toISOString();

  const result = await env.DB.prepare(`
    UPDATE session
    SET expire = ?
    WHERE sid = ?
      AND expire > ?
      AND expire <= ?
  `).bind(
    expiresAt,
    session.id,
    now.toISOString(),
    refreshThreshold
  ).run();

  if (result.meta.changes === 0) {
    return null;
  }

  const cookieValue = await createSessionCookieValue(
    session.id,
    env.SESSION_SECRET
  );

  return buildSessionCookie(cookieValue, {
    rememberMe: session.data.rememberMe,
    secure,
  });
}