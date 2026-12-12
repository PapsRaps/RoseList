import {
  updateDisplayName,
  updatePreferences,
  getAppData,
  updateAppData,
  updatePassword,
  deleteAccount,
} from "../controllers/accountController.js";

import requireAuth from "../middleware/requireAuth.js";

import { errorResponse } from "../utils/response.js";

export default async function accountRoutes(context) {
  const { request, session, prisma, env, secure } = context;
  const url = new URL(request.url);

  const user = await requireAuth(
    session,
    prisma,
    env,
    { secure }
  );

  if (user instanceof Response) {
    return user;
  }

  context.user = user;

  if (
    url.pathname === "/api/account/profile" &&
    request.method === "PATCH"
  ) {
    return updateDisplayName(context);
  }

  if (
    url.pathname === "/api/account/preferences" &&
    request.method === "PATCH"
  ) {
    return updatePreferences(context);
  }

  if (
    url.pathname === "/api/account/app-data" &&
    request.method === "GET"
    ) {
    return getAppData(context);
    }

    if (
    url.pathname === "/api/account/app-data" &&
    request.method === "PATCH"
    ) {
    return updateAppData(context);
    }
    
    if (
  url.pathname === "/api/account/password" &&
  request.method === "PATCH"
) {
  return updatePassword(context);
}

if (
  url.pathname === "/api/account" &&
  request.method === "DELETE"
) {
  return deleteAccount(context);
}

  return errorResponse(
    404,
    "NOT_FOUND",
    "The requested resource could not be found."
  );
}