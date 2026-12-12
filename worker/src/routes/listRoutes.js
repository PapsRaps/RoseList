import {
  createList,
  getLists,
  getList,
  updateList,
  deleteList,
} from "../controllers/listController.js";

import requireAuth from "../middleware/requireAuth.js";

import { errorResponse } from "../utils/response.js";

export default async function listRoutes(context) {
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
    url.pathname === "/api/lists" &&
    request.method === "POST"
  ) {
    return createList(context);
  }

  if (
    url.pathname === "/api/lists" &&
    request.method === "GET"
  ) {
    return getLists(context);
  }

  const listMatch = url.pathname.match(
        /^\/api\/lists\/([^/]+)$/
    );

    if (listMatch) {
        context.params = {
            listId: listMatch[1],
        };

        if (request.method === "GET") {
            return getList(context);
        }

        if (request.method === "PATCH") {
            return updateList(context);
        }

        if (request.method === "DELETE") {
            return deleteList(context);
        }
    }

  return errorResponse(
    404,
    "NOT_FOUND",
    "The requested resource could not be found."
  );
}