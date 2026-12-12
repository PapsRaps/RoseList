import { errorResponse } from "../utils/response.js";

const MAX_BODY_SIZE = 100 * 1024;

export default async function parseJsonBody(request) {
  const contentType = request.headers.get("Content-Type") || "";

  const mediaType = contentType
    .split(";")[0]
    .trim()
    .toLowerCase();

  if (mediaType !== "application/json" || !request.body) {
    return { body: undefined };
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder();

  let size = 0;
  let text = "";

  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    size += value.byteLength;

    if (size > MAX_BODY_SIZE) {
      await reader.cancel();

      return {
        error: errorResponse(
          413,
          "PAYLOAD_TOO_LARGE",
          "Request body exceeds the maximum allowed size."
        ),
      };
    }

    text += decoder.decode(value, { stream: true });
  }

  text += decoder.decode();

  if (text.length === 0) {
    return { body: {} };
  }

  try {
    const body = JSON.parse(text);

    if (body === null || typeof body !== "object") {
      throw new SyntaxError("Invalid JSON body.");
    }

    return { body };
  } catch {
    return {
      error: errorResponse(
        400,
        "INVALID_JSON",
        "Invalid JSON body."
      ),
    };
  }
}