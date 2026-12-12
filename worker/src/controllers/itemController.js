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
        "Invalid request body."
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
        "The requested list could not be found."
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
          "Please provide a valid priority.",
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
      "Something went wrong while creating your item."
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
        "The requested list could not be found."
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
      "Something went wrong while retrieving your items."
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
        "Invalid request body."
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
        "Please provide valid fields to update."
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
        "The requested item could not be found."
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
            "Please provide a valid priority.",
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
        "Due date and priority are only available for To-do lists."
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
      "Something went wrong while updating your item."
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
        "Invalid request body."
      );
    }

    const { isCompleted } = body;

    if (typeof isCompleted !== "boolean") {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Completion status must be true or false.",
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
        "The requested item could not be found."
      );
    }

    if (existingItem.list.type === "GENERAL") {
      return errorResponse(
        400,
        "UNSUPPORTED_OPERATION",
        "Completion tracking is not available for this list type."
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
      "Something went wrong while updating item completion."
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
        "The requested item could not be found."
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
      "Something went wrong while deleting your item."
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
        "Invalid request body."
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
        "Please provide a valid ordered list of item IDs.",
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
        "The requested list could not be found."
      );
    }

    if (list.type === "TODO") {
      return errorResponse(
        400,
        "UNSUPPORTED_OPERATION",
        "Manual reordering is not available for To-do lists."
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
        "The ordered item IDs must include every active item in this list exactly once.",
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
      "Something went wrong while reordering your items."
    );
  }
}