import {
  validateListName,
  validateListDescription,
} from "../utils/validation.js";

import {
  successResponse,
  errorResponse,
} from "../utils/response.js";

export async function createList(context) {
  const { body, prisma, user } = context;

  try {
    const { name, description, type } = body ?? {};

    const nameError = validateListName(name);

    if (nameError) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        nameError,
        "name"
      );
    }

    if (!["TODO", "GENERAL", "CHECK"].includes(type)) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Please choose a valid list type.",
        "type"
      );
    }

    const descriptionError =
      validateListDescription(description);

    if (descriptionError) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        descriptionError,
        "description"
      );
    }

    const list = await prisma.list.create({
      data: {
        userId: user.id,
        name: name.trim(),
        description: description?.trim() || null,
        type,
      },
    });

    return successResponse(
      {
        message: "List created successfully.",
        list,
      },
      201
    );
  } catch (error) {
    console.error("Create list error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Something went wrong while creating your list."
    );
  }
}

export async function getLists(context) {
  const { prisma, user, session } = context;

  try {
    const lists = await prisma.list.findMany({
      where: {
        userId: user.id,
        deleted: false,
      },
      select: {
        id: true,
        name: true,
        description: true,
        type: true,
        createdAt: true,
      },
    });

    const lastAccessedList = lists.find(
      (list) =>
        list.id === session.data.lastAccessedListId
    );

    if (!lastAccessedList) {
      session.data.lastAccessedListId = null;
    }

    return successResponse({
      lists,
      lastAccessedListId: lastAccessedList?.id || null,
    });
  } catch (error) {
    console.error("Get lists error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't load your lists. Please try again."
    );
  }
}

export async function getList(context) {
  const { prisma, user, session, params } = context;

  try {
    const { listId } = params;

    const list = await prisma.list.findFirst({
      where: {
        id: listId,
        userId: user.id,
        deleted: false,
      },
      select: {
        id: true,
        name: true,
        description: true,
        type: true,
        createdAt: true,
      },
    });

    if (!list) {
      return errorResponse(
        404,
        "LIST_NOT_FOUND",
        "This list is no longer available. Try refreshing the page."
      );
    }

    session.data.lastAccessedListId = list.id;

    return successResponse({
      list,
    });
  } catch (error) {
    console.error("Get list error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't load your list. Please try again."
    );
  }
}

export async function updateList(context) {
  const { body, prisma, user, params } = context;

  try {
    const { listId } = params;
    const { name, description } = body ?? {};

    if (name === undefined && description === undefined) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Make a change before saving."
      );
    }

    if (name !== undefined) {
      const nameError = validateListName(name);

      if (nameError) {
        return errorResponse(
          400,
          "VALIDATION_ERROR",
          nameError,
          "name"
        );
      }
    }

    if (description !== undefined) {
      const descriptionError =
        validateListDescription(description);

      if (descriptionError) {
        return errorResponse(
          400,
          "VALIDATION_ERROR",
          descriptionError,
          "description"
        );
      }
    }

    const existingList = await prisma.list.findFirst({
      where: {
        id: listId,
        userId: user.id,
        deleted: false,
      },
    });

    if (!existingList) {
      return errorResponse(
        404,
        "LIST_NOT_FOUND",
        "This list is no longer available. Try refreshing the page."
      );
    }

    const updateData = {};

    if (name !== undefined) {
      updateData.name = name.trim();
    }

    if (description !== undefined) {
      updateData.description =
        description?.trim() || null;
    }

    const updatedList = await prisma.list.update({
      where: {
        id: listId,
      },
      data: updateData,
      select: {
        id: true,
        name: true,
        description: true,
        type: true,
        createdAt: true,
      },
    });

    return successResponse({
      message: "List updated successfully.",
      list: updatedList,
    });
  } catch (error) {
    console.error("Update list error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't save your list changes. Please try again."
    );
  }
}

export async function deleteList(context) {
  const { prisma, user, session, params } = context;

  try {
    const { listId } = params;

    const existingList = await prisma.list.findFirst({
      where: {
        id: listId,
        userId: user.id,
        deleted: false,
      },
    });

    if (!existingList) {
      return errorResponse(
        404,
        "LIST_NOT_FOUND",
        "This list is no longer available. Try refreshing the page."
      );
    }

    await prisma.list.update({
      where: {
        id: listId,
      },
      data: {
        deleted: true,
        deletedAt: new Date(),
      },
    });

    if (session.data.lastAccessedListId === listId) {
      session.data.lastAccessedListId = null;
    }

    return successResponse({
      message: "List deleted successfully.",
    });
  } catch (error) {
    console.error("Delete list error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't delete your list. Please try again."
    );
  }
}