import {
  validateDisplayName,
  validatePassword,
} from "../utils/validation.js";

import {
  hashPassword,
  verifyPassword,
} from "../lib/password.js";

import {
  clearSessionCookie,
} from "../lib/session.js";

import {
  successResponse,
  errorResponse,
} from "../utils/response.js";

export async function updateDisplayName(context) {
  const { body, prisma, user } = context;

  try {
    const { displayName } = body ?? {};

    const displayNameError = validateDisplayName(displayName);

    if (displayNameError) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        displayNameError,
        "displayName"
      );
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        displayName: displayName.trim(),
      },
      select: {
        id: true,
        displayName: true,
        email: true,
      },
    });

    return successResponse({
      message: "Display name updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update display name error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't change your display name. Please try again."
    );
  }
}

export async function updatePreferences(context) {
  const { body, prisma, user } = context;

  try {
    const { showCreationDates, theme } = body ?? {};

    const validThemes = [
      "original-light",
      "original-dark",
      "greenRose-light",
      "greenRose-dark",
      "blueRose-light",
      "blueRose-dark",
      "monochrome-light",
      "monochrome-dark",
    ];

    if (
      typeof showCreationDates !== "boolean" ||
      typeof theme !== "string" ||
      !validThemes.includes(theme)
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "We couldn't save your preferences. Please check your settings and try again."
      );
    }

    const settings = await prisma.userSettings.update({
      where: {
        userId: user.id,
      },
      data: {
        showCreationDates,
        theme,
      },
      select: {
        showCreationDates: true,
        theme: true,
      },
    });

    return successResponse({
      message: "Preferences updated successfully.",
      settings,
    });
  } catch (error) {
    console.error("Update preferences error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't save your preferences. Please try again."
    );
  }
}

export async function getAppData(context) {
  const { session } = context;

  try {
    session.data.appData ??= {};

    session.data.appData.lastSelectedListId ??= null;

    return successResponse({
      appData: session.data.appData,
    });
  } catch (error) {
    console.error("Get app data error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't restore your previous list selection. Please try again."
    );
  }
}

export async function updateAppData(context) {
  const { body, prisma, user, session } = context;

  try {
    const { lastSelectedListId } = body ?? {};

    if (
      !Object.hasOwn(body ?? {}, "lastSelectedListId") ||
      (
        lastSelectedListId !== null &&
        (
          typeof lastSelectedListId !== "string" ||
          !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
            lastSelectedListId
          )
        )
      )
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "We couldn't save your selected list. Please try again."
      );
    }

    if (lastSelectedListId !== null) {
      const list = await prisma.list.findFirst({
        where: {
          id: lastSelectedListId,
          userId: user.id,
          deleted: false,
        },
        select: {
          id: true,
        },
      });

      if (!list) {
        return errorResponse(
          404,
          "LIST_NOT_FOUND",
          "This list is no longer available. Try refreshing the page."
        );
      }
    }

    session.data.appData ??= {};

    session.data.appData.lastSelectedListId =
      lastSelectedListId;

    return successResponse({
      message: "App data updated successfully.",
      appData: session.data.appData,
    });
  } catch (error) {
    console.error("Update app data error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't save your selected list. Please try again."
    );
  }
}

export async function updatePassword(context) {
  const { body, prisma, user, env, secure } = context;

  try {
    const { currentPassword, newPassword } = body ?? {};

    if (
      typeof currentPassword !== "string" ||
      currentPassword === "" ||
      typeof newPassword !== "string"
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Please enter your current password and a new password."
      );
    }

    const newPasswordError = validatePassword(newPassword);

    if (newPasswordError) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        newPasswordError,
        "newPassword"
      );
    }

    const currentUser = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
      select: {
        passwordHash: true,
      },
    });

    if (!currentUser) {
      return errorResponse(
        404,
        "USER_NOT_FOUND",
        "We couldn't find your account. Please try signing in again."
      );
    }

    const isPasswordValid = await verifyPassword(
      currentPassword,
      currentUser.passwordHash,
      env.PASSWORD_PEPPER
    );

    if (!isPasswordValid) {
      return errorResponse(
        401,
        "INVALID_PASSWORD",
        "Your current password is incorrect."
      );
    }

    if (currentPassword === newPassword) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Your new password must be different from your current password."
      );
    }

    const newPasswordHash = await hashPassword(
      newPassword,
      env.PASSWORD_PEPPER
    );

    const [passwordUpdateResult] = await env.DB.batch([
      env.DB.prepare(`
        UPDATE users
        SET password_hash = ?
        WHERE id = ?
          AND deleted = false
          AND password_hash = ?
      `).bind(
        newPasswordHash,
        user.id,
        currentUser.passwordHash
      ),

      env.DB.prepare(`
        DELETE FROM session
        WHERE json_extract(sess, '$.userId') = ?
          AND changes() = 1
      `).bind(user.id),
    ]);

    if (passwordUpdateResult.meta.changes === 0) {
      return errorResponse(
        401,
        "INVALID_PASSWORD",
        "Your current password is incorrect."
      );
    }

    return successResponse(
      {
        message:
          "Password changed successfully. Please sign in again.",
      },
      200,
      {
        "Set-Cookie": clearSessionCookie({ secure }),
      }
    );
  } catch (error) {
    console.error("Change password error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't change your password. Please try again."
    );
  }
}

export async function deleteAccount(context) {
  const { body, prisma, user, env, secure } = context;

  try {
    const { currentPassword } = body ?? {};

    if (
      typeof currentPassword !== "string" ||
      !currentPassword
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Please enter your current password."
      );
    }

    const currentUser = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
      select: {
        passwordHash: true,
      },
    });

    if (!currentUser) {
      return errorResponse(
        404,
        "USER_NOT_FOUND",
        "We couldn't find your account. Please try signing in again."
      );
    }

    const isPasswordValid = await verifyPassword(
      currentPassword,
      currentUser.passwordHash,
      env.PASSWORD_PEPPER
    );

    if (!isPasswordValid) {
      return errorResponse(
        401,
        "INVALID_PASSWORD",
        "Your current password is incorrect."
      );
    }

    await env.DB.batch([
      env.DB.prepare(`
        UPDATE users
        SET deleted = true, deleted_at = ?
        WHERE id = ?
      `).bind(new Date().toISOString(), user.id),

      env.DB.prepare(`
        DELETE FROM session
        WHERE json_extract(sess, '$.userId') = ?
      `).bind(user.id),
    ]);

    return successResponse(
      {
        message: "Account deleted successfully.",
      },
      200,
      {
        "Set-Cookie": clearSessionCookie({ secure }),
      }
    );
  } catch (error) {
    console.error("Delete account error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't delete your account. Please try again."
    );
  }
}