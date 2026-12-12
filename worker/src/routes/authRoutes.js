import {
  register,
  login,
  getCurrentUser,
  logout,
} from "../controllers/authController.js";

import {
  registerLimiter,
  loginLimiter,
  failedLoginLimiter,
} from "../middleware/authLimiter.js";

import requireAuth from "../middleware/requireAuth.js";

import { errorResponse } from "../utils/response.js";

export default async function authRoutes(context) {
  const { request } = context;
  const url = new URL(request.url);

  if (
    url.pathname === "/api/auth/register" &&
    request.method === "POST"
  ) {
    return registerLimiter(context, () => register(context));
  }

  if (
  url.pathname === "/api/auth/login" &&
  request.method === "POST"
) {
  return loginLimiter(context, () =>
    failedLoginLimiter(context, () =>
      login(context)
    )
  );
}

if (
  url.pathname === "/api/auth/me" &&
  request.method === "GET"
) {
  const user = await requireAuth(
    context.session,
    context.prisma,
    context.env,
    { secure: context.secure }
  );

  if (user instanceof Response) {
    return user;
  }

  context.user = user;

  return getCurrentUser(context);
}

if (
  url.pathname === "/api/auth/logout" &&
  request.method === "POST"
) {
  return logout(context);
}

  return errorResponse(
    404,
    "NOT_FOUND",
    "The requested resource could not be found."
  );
}