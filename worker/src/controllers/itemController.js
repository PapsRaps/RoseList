import {
  validateItemName,
  validateItemDescription,
  validateDueDate,
} from "../utils/validation.js";

import {
  successResponse,
  errorResponse,
} from "../utils/response.js";

export async function createItem(context) {
  const { body, prisma, user, params } = context;

  try {
    const { listId } = params;

    if (
      body === null ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "We couldn't process your request. Please refresh the page and try again."
      );
    }

    const {
      name,
      description,
      dueDate,
      priority,
    } = body;

    const nameError = validateItemName(name);

    if (nameError) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        nameError,
        "name"
      );
    }

    const descriptionError =
      validateItemDescription(description);

    if (descriptionError) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        descriptionError,
        "description"
      );
    }

    const list = await prisma.list.findFirst({
      where: {
        id: listId,
        userId: user.id,
        deleted: false,
      },
    });

    if (!list) {
      return errorResponse(
        404,
        "LIST_NOT_FOUND",
        "This list is no longer available. Try refreshing the page."
      );
    }

    if (list.type === "TODO") {
      const dueDateError = validateDueDate(dueDate);

      if (dueDateError) {
        return errorResponse(
          400,
          "VALIDATION_ERROR",
          dueDateError,
          "dueDate"
        );
      }

      if (
        priority !== undefined &&
        priority !== null &&
        !["LOW", "MEDIUM", "HIGH"].includes(priority)
      ) {
        return errorResponse(
          400,
          "VALIDATION_ERROR",
          "Please choose a valid priority.",
          "priority"
        );
      }
    }

    const lastItem = await prisma.item.findFirst({
      where: {
        listId,
        deleted: false,
      },
      orderBy: {
        position: "desc",
      },
      select: {
        position: true,
      },
    });

    const nextPosition = lastItem
      ? lastItem.position + 1
      : 0;

    const item = await prisma.item.create({
      data: {
        listId,
        name: name.trim(),
        description: description?.trim() || null,
        dueDate: list.type === "TODO" && dueDate
          ? new Date(dueDate)
          : null,
        priority: list.type === "TODO"
          ? priority ?? null
          : null,
        position: nextPosition,
      },
    });

    return successResponse(
      {
        message: "Item created successfully.",
        item,
      },
      201
    );
  } catch (error) {
    console.error("Create item error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't add your item. Please try again."
    );
  }
}

export async function getItems(context) {
  const { prisma, user, params } = context;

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
      },
    });

    if (!list) {
      return errorResponse(
        404,
        "LIST_NOT_FOUND",
        "This list is no longer available. Try refreshing the page."
      );
    }

    const items = await prisma.item.findMany({
      where: {
        listId,
        deleted: false,
      },
      orderBy: {
        position: "asc",
      },
      select: {
        id: true,
        name: true,
        description: true,
        isCompleted: true,
        dueDate: true,
        priority: true,
        position: true,
        createdAt: true,
      },
    });

    return successResponse({
      items,
    });
  } catch (error) {
    console.error("Get items error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't load your items. Please try again."
    );
  }
}

export async function updateItem(context) {
  const { body, prisma, user, params } = context;

  try {
    const { itemId } = params;

    if (
      body === null ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "We couldn't process your request. Please refresh the page and try again."
      );
    }

    const {
      name,
      description,
      dueDate,
      priority,
    } = body;

    const allowedFields = [
      "name",
      "description",
      "dueDate",
      "priority",
    ];

    const hasUnsupportedField = Object.keys(body).some(
      field => !allowedFields.includes(field)
    );

    if (
      hasUnsupportedField ||
      Object.keys(body).length === 0
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "We couldn't save your changes. Please check your details and try again."
      );
    }

    const existingItem = await prisma.item.findFirst({
      where: {
        id: itemId,
        deleted: false,
        list: {
          is: {
            userId: user.id,
            deleted: false,
          },
        },
      },
      include: {
        list: {
          select: {
            type: true,
          },
        },
      },
    });

    if (!existingItem) {
      return errorResponse(
        404,
        "ITEM_NOT_FOUND",
        "This item is no longer available. Try refreshing the page."
      );
    }

    const updateData = {};

    if (name !== undefined) {
      const nameError = validateItemName(name);

      if (nameError) {
        return errorResponse(
          400,
          "VALIDATION_ERROR",
          nameError,
          "name"
        );
      }

      updateData.name = name.trim();
    }

    if (description !== undefined) {
      const descriptionError =
        validateItemDescription(description);

      if (descriptionError) {
        return errorResponse(
          400,
          "VALIDATION_ERROR",
          descriptionError,
          "description"
        );
      }

      updateData.description =
        description?.trim() || null;
    }

    if (existingItem.list.type === "TODO") {
      if (dueDate !== undefined) {
        const dueDateError = validateDueDate(dueDate);

        if (dueDateError) {
          return errorResponse(
            400,
            "VALIDATION_ERROR",
            dueDateError,
            "dueDate"
          );
        }

        updateData.dueDate = dueDate
          ? new Date(dueDate)
          : null;
      }

      if (priority !== undefined) {
        if (
          priority !== null &&
          !["LOW", "MEDIUM", "HIGH"].includes(priority)
        ) {
          return errorResponse(
            400,
            "VALIDATION_ERROR",
            "Please choose a valid priority.",
            "priority"
          );
        }

        updateData.priority = priority;
      }
    } else if (
      dueDate !== undefined ||
      priority !== undefined
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Only To-do lists support due dates and priorities."
      );
    }

    const updatedItem = await prisma.item.update({
      where: {
        id: itemId,
      },
      data: updateData,
      select: {
        id: true,
        name: true,
        description: true,
        isCompleted: true,
        dueDate: true,
        priority: true,
        position: true,
        createdAt: true,
      },
    });

    return successResponse({
      message: "Item updated successfully.",
      item: updatedItem,
    });
  } catch (error) {
    console.error("Update item error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't save your item changes. Please try again."
    );
  }
}

export async function updateItemCompletion(context) {
  const { body, prisma, user, params } = context;

  try {
    const { itemId } = params;

    if (
      body === null ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "We couldn't process your request. Please refresh the page and try again."
      );
    }

    const { isCompleted } = body;

    if (typeof isCompleted !== "boolean") {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "We couldn't update this item's completion status. Please try again.",
        "isCompleted"
      );
    }

    const existingItem = await prisma.item.findFirst({
      where: {
        id: itemId,
        deleted: false,
        list: {
          is: {
            userId: user.id,
            deleted: false,
          },
        },
      },
      include: {
        list: {
          select: {
            type: true,
          },
        },
      },
    });

    if (!existingItem) {
      return errorResponse(
        404,
        "ITEM_NOT_FOUND",
        "This item is no longer available. Try refreshing the page."
      );
    }

    if (existingItem.list.type === "GENERAL") {
      return errorResponse(
        400,
        "UNSUPPORTED_OPERATION",
        "Items in General lists can't be marked as complete."
      );
    }

    const updatedItem = await prisma.item.update({
      where: {
        id: itemId,
      },
      data: {
        isCompleted,
      },
      select: {
        id: true,
        isCompleted: true,
      },
    });

    return successResponse({
      message: "Item completion status updated successfully.",
      item: updatedItem,
    });
  } catch (error) {
    console.error("Update item completion error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't update your item's completion status. Please try again."
    );
  }
}

export async function deleteItem(context) {
  const { prisma, user, params } = context;

  try {
    const { itemId } = params;

    const existingItem = await prisma.item.findFirst({
      where: {
        id: itemId,
        deleted: false,
        list: {
          is: {
            userId: user.id,
            deleted: false,
          },
        },
      },
      select: {
        id: true,
      },
    });

    if (!existingItem) {
      return errorResponse(
        404,
        "ITEM_NOT_FOUND",
        "This item is no longer available. Try refreshing the page."
      );
    }

    await prisma.item.update({
      where: {
        id: itemId,
      },
      data: {
        deleted: true,
        deletedAt: new Date(),
      },
    });

    return successResponse({
      message: "Item deleted successfully.",
    });
  } catch (error) {
    console.error("Delete item error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't delete your item. Please try again."
    );
  }
}

export async function reorderItems(context) {
  const { body, prisma, user, params, env } = context;

  try {
    const { listId } = params;

    if (
      body === null ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "We couldn't process your request. Please refresh the page and try again."
      );
    }

    const { itemIds } = body;

    if (
      !Array.isArray(itemIds) ||
      !itemIds.every(id => typeof id === "string") ||
      new Set(itemIds).size !== itemIds.length
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "We couldn't save the new item order. Try refreshing the page.",
        "itemIds"
      );
    }

    const list = await prisma.list.findFirst({
      where: {
        id: listId,
        userId: user.id,
        deleted: false,
      },
      select: {
        id: true,
        type: true,
      },
    });

    if (!list) {
      return errorResponse(
        404,
        "LIST_NOT_FOUND",
        "This list is no longer available. Try refreshing the page."
      );
    }

    if (list.type === "TODO") {
      return errorResponse(
        400,
        "UNSUPPORTED_OPERATION",
        "To-do lists are sorted automatically and can't be rearranged manually."
      );
    }

    const existingItems = await prisma.item.findMany({
      where: {
        listId,
        deleted: false,
      },
      select: {
        id: true,
        position: true,
      },
    });

    const existingItemIds = new Set(
      existingItems.map(item => item.id)
    );

    const containsInvalidItems = itemIds.some(
      id => !existingItemIds.has(id)
    );

    if (
      itemIds.length !== existingItems.length ||
      containsInvalidItems
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Your list may have changed. Refresh the page before rearranging your items again.",
        "itemIds"
      );
    }

    const existingPositions = new Map(
      existingItems.map(item => [item.id, item.position])
    );

    const changedItems = itemIds
      .map((id, position) => ({ id, position }))
      .filter(item =>
        existingPositions.get(item.id) !== item.position
      );

    if (changedItems.length > 0) {
      await env.DB.prepare(`
        WITH new_positions AS (
          SELECT
            json_extract(value, '$.id') AS id,
            json_extract(value, '$.position') AS position
          FROM json_each(?)
        )
        UPDATE items
        SET position = new_positions.position
        FROM new_positions
        WHERE items.id = new_positions.id
          AND items.list_id = ?
          AND items.deleted = false
          AND items.position <> new_positions.position
      `).bind(
        JSON.stringify(changedItems),
        listId
      ).run();
    }

    return successResponse({
      message: "Items reordered successfully.",
    });

  } catch (error) {
    console.error("Reorder items error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't save your new item order. Please try again."
    );
  }
}