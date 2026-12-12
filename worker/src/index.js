import createPrismaClient from "./config/database.js";
import sessionMiddleware from "./middleware/sessionMiddleware.js";

import applySecurityHeaders from "./middleware/securityHeaders.js";

import parseJsonBody from "./middleware/jsonBody.js";

import getAllowedOrigins from "./config/allowedOrigins.js";
import verifyOrigin from "./middleware/verifyOrigin.js";
import {
  handleCors,
  applyCorsHeaders,
} from "./middleware/cors.js";

import authRoutes from "./routes/authRoutes.js";
import accountRoutes from "./routes/accountRoutes.js";
import listRoutes from "./routes/listRoutes.js";
import itemRoutes from "./routes/itemRoutes.js";

import { errorResponse } from "./utils/response.js";

import { cleanupExpiredRecords } from "./lib/cleanup.js";

export default {
  async fetch(request, env) {
    let allowedOrigins = [];

    try {
      allowedOrigins = getAllowedOrigins(env);

      // 1. Handle CORS and preflight requests.
      const corsResponse = handleCors(request, allowedOrigins);

      if (corsResponse) {
        return applySecurityHeaders(corsResponse);
      }

      // 2. Verify the request origin.
      const originError = verifyOrigin(request, allowedOrigins);

      if (originError) {
        return applySecurityHeaders(
          applyCorsHeaders(request, originError, allowedOrigins)
        );
      }

      // 3. Process the request.
      const { body, error: bodyError } = await parseJsonBody(request);

		if (bodyError) {
			return applySecurityHeaders(
				applyCorsHeaders(request, bodyError, allowedOrigins)
			);
		}

		const response = await sessionMiddleware(
			request,
			env,
			(sessionContext) =>
				handleRequest(request, env, sessionContext, body)
		);

      // 4. Attach CORS and security headers.
      return applySecurityHeaders(
        applyCorsHeaders(request, response, allowedOrigins)
      );
    } catch (error) {
      console.error("Unhandled request error:", error);

      const response = errorResponse(
		500,
		"SERVER_ERROR",
		"Something went wrong on our end. Please try again in a moment."
		);

      return applySecurityHeaders(
        applyCorsHeaders(request, response, allowedOrigins)
      );
    }
  },

  async scheduled(controller, env) {
    try {
        const result = await cleanupExpiredRecords(env.DB);

        console.log("Database cleanup completed:", result);
    } catch (error) {
        console.error("Database cleanup failed:", error);
        throw error;
    }
  },
};



async function handleRequest(request, env, sessionContext, body) {
  const url = new URL(request.url);
  const prisma = createPrismaClient(env);

  const context = {
		request,
		env,
		prisma,
		body,
		...sessionContext,
	};

  try {
	if (url.pathname.startsWith("/api/auth/")) {
		return await authRoutes(context);
	}

	if (
		url.pathname === "/api/account" ||
		url.pathname.startsWith("/api/account/")
	) {
		return await accountRoutes(context);
	}

	if (
		/^\/api\/lists\/[^/]+\/items(?:\/|$)/.test(url.pathname) ||
		url.pathname.startsWith("/api/items/")
	) {
		return await itemRoutes(context);
	}

	if (
		url.pathname === "/api/lists" ||
		url.pathname.startsWith("/api/lists/")
	) {
		return await listRoutes(context);
	}

    if (
      url.pathname === "/api/health/db" &&
      request.method === "GET"
    ) {
      const userCount = await context.prisma.user.count();

      return Response.json({
        success: true,
        data: {
          database: "connected",
          userCount,
        },
      });
    }

    return errorResponse(
		404,
		"NOT_FOUND",
		"We couldn't find what you're looking for."
	);
  } finally {
    await prisma.$disconnect();
  }
}
