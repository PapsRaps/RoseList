import { errorResponse } from "../utils/response.js";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

export default function verifyOrigin(request, allowedOrigins) {
  if (SAFE_METHODS.includes(request.method)) {
    return null;
  }

  const origin = request.headers.get("Origin");

  if (!origin || !allowedOrigins.includes(origin)) {
    return errorResponse(
      403,
      "ORIGIN_NOT_ALLOWED",
      "We couldn't verify your request. Please refresh the page and try again."
    );
  }

  return null;
}