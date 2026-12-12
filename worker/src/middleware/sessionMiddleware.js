import {
  loadSession,
  saveSession,
  touchSession,
} from "../lib/session.js";

export default async function sessionMiddleware(
  request,
  env,
  next
) {
  const secure = new URL(request.url).protocol === "https:";

  const session = await loadSession(request, env);

  const originalData = session
    ? JSON.stringify(session.data)
    : null;

  const response = await next({ session, secure });

  // No existing session to refresh.
  if (!session) {
    return response;
  }

  // The controller has already created or cleared a cookie.
  if (response.headers.has("Set-Cookie")) {
    return response;
  }

  const sessionChanged =
    JSON.stringify(session.data) !== originalData;

  const cookie = sessionChanged
    ? await saveSession(env, session, {
        secure,
        originalData: JSON.parse(originalData),
      })
    : await touchSession(env, session, { secure });

  if (!cookie) {
    return response;
  }

  const headers = new Headers(response.headers);

  headers.append("Set-Cookie", cookie);

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}