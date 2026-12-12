import { errorResponse } from "../utils/response.js";

export function handleCors(request, allowedOrigins) {
  const origin = request.headers.get("Origin");

  if (origin && !allowedOrigins.includes(origin)) {
    return errorResponse(
      403,
      "ORIGIN_NOT_ALLOWED",
      "We couldn't verify your request. Please refresh the page and try again."
    );
  }

  if (request.method === "OPTIONS") {
    const response = new Response(null, {
      status: 204,
    });

    response.headers.set(
      "Access-Control-Allow-Methods",
      "GET,HEAD,PUT,PATCH,POST,DELETE"
    );

    const requestedHeaders = request.headers.get(
      "Access-Control-Request-Headers"
    );

    if (requestedHeaders) {
      response.headers.set(
        "Access-Control-Allow-Headers",
        requestedHeaders
      );
    }

    response.headers.append(
      "Vary",
      "Access-Control-Request-Headers"
    );

    return applyCorsHeaders(request, response, allowedOrigins);
  }

  return null;
}

export function applyCorsHeaders(request, response, allowedOrigins) {
  const origin = request.headers.get("Origin");

  const headers = new Headers(response.headers);

  headers.append("Vary", "Origin");

  if (origin && allowedOrigins.includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Credentials", "true");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}