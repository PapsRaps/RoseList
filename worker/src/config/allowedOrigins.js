export default function getAllowedOrigins(env) {
  const allowedOrigins = (env.CLIENT_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      const parsedOrigin = new URL(origin);

      if (parsedOrigin.origin !== origin) {
        throw new Error(
          `Invalid CLIENT_ORIGINS entry: ${origin}`
        );
      }

      return parsedOrigin.origin;
    });

  if (allowedOrigins.length === 0) {
    throw new Error(
      "CLIENT_ORIGINS must contain at least one allowed origin."
    );
  }

  return allowedOrigins;
}