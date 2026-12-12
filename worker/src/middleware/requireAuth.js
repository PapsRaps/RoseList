import {
  destroySession,
  clearSessionCookie,
} from "../lib/session.js";

export default async function requireAuth(
  session,
  prisma,
  env,
  { secure = false } = {}
) {
  try {
    if (!session?.data?.userId) {
      return Response.json(
        {
          success: false,
          error: {
            code: "UNAUTHENTICATED",
            message: "You must be logged in to access this resource.",
          },
        },
        { status: 401 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        id: session.data.userId,
        deleted: false,
      },
      select: {
        id: true,
      },
    });

    if (!user) {
      let cookie;

      try {
        cookie = await destroySession(env, session, { secure });
      } catch (error) {
        console.error("Session invalidation error:", error);
      }

      return Response.json(
        {
          success: false,
          error: {
            code: "UNAUTHENTICATED",
            message: "Your session is no longer valid. Please sign in again.",
          },
        },
        {
          status: 401,
          headers: {
            "Set-Cookie": cookie ?? clearSessionCookie({ secure }),
          },
        }
      );
    }

    return user;
  } catch (error) {
    console.error("Authentication middleware error:", error);

    return Response.json(
      {
        success: false,
        error: {
          code: "SERVER_ERROR",
          message: "Something went wrong while authenticating your request.",
        },
      },
      { status: 500 }
    );
  }
}
