import {
  incrementRateLimit,
  decrementRateLimit,
} from "../lib/rateLimit.js";

import ipaddr from "ipaddr.js";

function getClientIp(request) {
  const rawIp = request.headers.get("CF-Connecting-IP");

  if (!rawIp || !ipaddr.isValid(rawIp)) {
    return "unknown";
  }

  const address = ipaddr.process(rawIp);

  if (address.kind() === "ipv4") {
    return address.toString();
  }

  return `${ipaddr.IPv6.networkAddressFromCIDR(
    `${address.toString()}/56`
  ).toString()}/56`;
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

    let currentCount = counter.count;
    let response;

    try {
      if (counter.count > limit) {
        const reset = Math.max(
          0,
          Math.ceil(
            (new Date(counter.expires_at).getTime() - Date.now()) / 1000
          )
        );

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
    } finally {
      if (failedOnly && response?.status !== 401) {
        const updatedCounter = await decrementRateLimit(
          env.DB,
          key,
          counter.expires_at
        );

        if (updatedCounter) {
          currentCount = updatedCounter.count;
        }
      }
    }

    const reset = Math.max(
      0,
      Math.ceil(
        (new Date(counter.expires_at).getTime() - Date.now()) / 1000
      )
    );

    const remaining = Math.max(0, limit - currentCount);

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
  message: "You've tried to sign in too many times. Please wait a few minutes before trying again.",
});

export const failedLoginLimiter = createRateLimiter({
  name: "failed-login",
  limit: 5,
  code: "TOO_MANY_FAILED_LOGINS",
  message: "Too many incorrect sign-in attempts. Please wait a few minutes before trying again.",
  failedOnly: true,
});

export const registerLimiter = createRateLimiter({
  name: "register",
  limit: 5,
  code: "TOO_MANY_REQUESTS",
  message: "You've tried to create an account too many times. Please wait a few minutes before trying again.",
});