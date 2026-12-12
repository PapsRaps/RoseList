import {
  incrementRateLimit,
  decrementRateLimit,
} from "../lib/rateLimit.js";

function getClientIp(request) {
  return request.headers.get("CF-Connecting-IP") || "unknown";
}

function createRateLimiter({
  name,
  limit,
  code,
  message,
  failedOnly = false,
}) {
  return async function rateLimiter(context, next) {
    const { request, env } = context;

    const ip = getClientIp(request);
    const key = `${name}:${ip}`;

    const counter = await incrementRateLimit(env.DB, key);

    const reset = Math.max(
      0,
      Math.ceil(
        (new Date(counter.expires_at).getTime() - Date.now()) / 1000
      )
    );

    const remaining = Math.max(0, limit - counter.count);

    let response;

    if (counter.count > limit) {
      response = Response.json(
        {
          success: false,
          error: {
            code,
            message,
          },
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(reset),
          },
        }
      );
    } else {
      response = await next();
    }

    if (failedOnly && response.status !== 401) {
      await decrementRateLimit(
        env.DB,
        key,
        counter.expires_at
      );
    }

    const headers = new Headers(response.headers);

    headers.append(
      "RateLimit",
      `"${name}"; r=${remaining}; t=${reset}`
    );

    headers.append(
      "RateLimit-Policy",
      `"${name}"; q=${limit}; w=900`
    );

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
}

export const loginLimiter = createRateLimiter({
  name: "login",
  limit: 10,
  code: "TOO_MANY_REQUESTS",
  message: "Too many login attempts. Please try again later.",
});

export const failedLoginLimiter = createRateLimiter({
  name: "failed-login",
  limit: 5,
  code: "TOO_MANY_FAILED_LOGINS",
  message: "Too many failed login attempts. Please try again later.",
  failedOnly: true,
});

export const registerLimiter = createRateLimiter({
  name: "register",
  limit: 5,
  code: "TOO_MANY_REQUESTS",
  message: "Too many registration attempts. Please try again later.",
});