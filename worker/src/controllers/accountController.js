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
      "Something went wrong while updating your display name."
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
        "Please provide valid preference values."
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
      "Something went wrong while updating your preferences."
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
      "Something went wrong while retrieving your app data."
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
        "Please provide a valid last selected list ID."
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
          "The selected list could not be found."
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
      "Something went wrong while updating your app data."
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
        "Please provide your current password and a new password."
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
        "User account could not be found."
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

    await env.DB.batch([
      env.DB.prepare(`
        UPDATE users
        SET password_hash = ?
        WHERE id = ?
      `).bind(newPasswordHash, user.id),

      env.DB.prepare(`
        DELETE FROM session
        WHERE json_extract(sess, '$.userId') = ?
      `).bind(user.id),
    ]);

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
      "Something went wrong while changing your password."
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
        "Please provide your current password."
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
        "User account could not be found."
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
      "Something went wrong while deleting your account."
    );
  }
}