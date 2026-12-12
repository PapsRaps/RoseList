export function successResponse(data, status = 200, headers = {}) {
  return Response.json(
    {
      success: true,
      data,
    },
    {
      status,
      headers,
    }
  );
}

export function errorResponse(status, code, message, field) {
  return Response.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(field !== undefined ? { field } : {}),
      },
    },
    { status }
  );
}