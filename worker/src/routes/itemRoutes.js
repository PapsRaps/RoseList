import {
  createItem,
  getItems,
  updateItem,
  updateItemCompletion,
  deleteItem,
  reorderItems,
} from "../controllers/itemController.js";

import requireAuth from "../middleware/requireAuth.js";

import { errorResponse } from "../utils/response.js";

export default async function itemRoutes(context) {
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

  const listItemsMatch = url.pathname.match(
    /^\/api\/lists\/([^/]+)\/items$/
  );

  if (listItemsMatch) {
    context.params = {
      listId: listItemsMatch[1],
    };

    if (request.method === "POST") {
      return createItem(context);
    }

    if (request.method === "GET") {
      return getItems(context);
    }
  }

  const itemMatch = url.pathname.match(
    /^\/api\/items\/([^/]+)$/
    );

    if (itemMatch) {
        context.params = {
            itemId: itemMatch[1],
        };

        if (request.method === "PATCH") {
            return updateItem(context);
        }

        if (request.method === "DELETE") {
            return deleteItem(context);
        }
    }

    const completionMatch = url.pathname.match(
        /^\/api\/items\/([^/]+)\/completion$/
    );

    if (completionMatch) {
        context.params = {
            itemId: completionMatch[1],
        };

        if (request.method === "PATCH") {
            return updateItemCompletion(context);
        }
    }

    const reorderMatch = url.pathname.match(
        /^\/api\/lists\/([^/]+)\/items\/reorder$/
    );

    if (reorderMatch) {
        context.params = {
            listId: reorderMatch[1],
        };

        if (request.method === "PATCH") {
            return reorderItems(context);
        }
    }

  return errorResponse(
    404,
    "NOT_FOUND",
    "The requested resource could not be found."
  );
}