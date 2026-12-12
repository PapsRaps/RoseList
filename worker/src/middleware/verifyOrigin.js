const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

export default function verifyOrigin(request, allowedOrigins) {
  if (SAFE_METHODS.includes(request.method)) {
    return null;
  }

  const origin = request.headers.get("Origin");

  if (!origin || !allowedOrigins.includes(origin)) {
    return Response.json(
      {
        message: "Request origin not allowed.",
      },
      { status: 403 }
    );
  }

  return null;
}