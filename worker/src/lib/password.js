const ITERATIONS = 5000;
const SALT_LENGTH = 32;
const HASH_LENGTH = 32;
const VERSION = "v1";

const encoder = new TextEncoder();

function toHex(bytes) {
  return Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

async function applyPepper(password, pepper) {
  if (!pepper || !/^[a-f0-9]{64}$/i.test(pepper)) {
    throw new Error("Invalid PASSWORD_PEPPER configuration.");
  }

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(pepper),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  return crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(password)
  );
}

async function deriveHash(password, pepper, salt, iterations) {
  const pepperedPassword = await applyPepper(password, pepper);

  const key = await crypto.subtle.importKey(
    "raw",
    pepperedPassword,
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const hash = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt,
      iterations,
    },
    key,
    HASH_LENGTH * 8
  );

  return new Uint8Array(hash);
}

export async function hashPassword(password, pepper) {
  const salt = crypto.getRandomValues(
    new Uint8Array(SALT_LENGTH)
  );

  const hash = await deriveHash(
    password,
    pepper,
    salt,
    ITERATIONS
  );

  return [
    VERSION,
    "pbkdf2-sha256",
    ITERATIONS,
    toHex(salt),
    toHex(hash),
  ].join("$");
}

function fromHex(hex) {
  return Uint8Array.from(
    hex.match(/.{2}/g),
    (byte) => parseInt(byte, 16)
  );
}

export async function verifyPassword(password, storedHash, pepper) {
  if (typeof storedHash !== "string") {
    return false;
  }

  const parts = storedHash.split("$");

  if (parts.length !== 5) {
    return false;
  }

  const [version, algorithm, iterations, saltHex, hashHex] = parts;

  if (
    version !== VERSION ||
    algorithm !== "pbkdf2-sha256" ||
    iterations !== String(ITERATIONS) ||
    !/^[a-f0-9]{64}$/i.test(saltHex) ||
    !/^[a-f0-9]{64}$/i.test(hashHex)
  ) {
    return false;
  }

  const salt = fromHex(saltHex);
  const expectedHash = fromHex(hashHex);

  const actualHash = await deriveHash(
    password,
    pepper,
    salt,
    Number(iterations)
  );

  return crypto.subtle.timingSafeEqual(
    actualHash,
    expectedHash
  );
}