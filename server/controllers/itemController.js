import prisma from '../config/database.js';
import { validateItemName, validateItemDescription, validateDueDate } from '../utils/validation.js';

export const createItem = async (req, res) => {
    try {
        const { listId } = req.params;

        if (
            req.body === null ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid request body.',
                },
            });
        }

        const {
            name,
            description,
            dueDate,
            priority,
        } = req.body;

        const nameError = validateItemName(name);

        if (nameError) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: nameError,
                    field: 'name',
                },
            });
        }

        const descriptionError = validateItemDescription(description);

        if (descriptionError) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: descriptionError,
                    field: 'description',
                },
            });
        }

        const list = await prisma.list.findFirst({
            where: {
                id: listId,
                userId: req.user.id,
                deleted: false,
            },
        });

        if (!list) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'LIST_NOT_FOUND',
                    message: 'The requested list could not be found.',
                },
            });
        }

        if (list.type === 'TODO') {
            const dueDateError = validateDueDate(dueDate);

            if (dueDateError) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: dueDateError,
                        field: 'dueDate',
                    },
                });
            }

            if (
                priority !== undefined &&
                priority !== null &&
                !['LOW', 'MEDIUM', 'HIGH'].includes(priority)
            ) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Please provide a valid priority.',
                        field: 'priority',
                    },
                });
            }
        }

        const lastItem = await prisma.item.findFirst({
            where: {
                listId,
                deleted: false,
            },
            orderBy: {
                position: 'desc',
            },
            select: {
                position: true,
            },
        });

        const nextPosition = lastItem ? lastItem.position + 1 : 0;

        const item = await prisma.item.create({
            data: {
                listId,
                name: name.trim(),
                description: description?.trim() || null,
                dueDate: list.type === 'TODO' && dueDate
                    ? new Date(dueDate)
                    : null,
                priority: list.type === 'TODO'
                    ? priority ?? null
                    : null,
                position: nextPosition,
            },
        });

        return res.status(201).json({
            success: true,
            data: {
                message: 'Item created successfully.',
                item,
            },
        });

    } catch (error) {
        console.error('Create item error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while creating your item.',
            },
        });
    }
};

export const getItems = async (req, res) => {
    try {
        const { listId } = req.params;

        const list = await prisma.list.findFirst({
            where: {
                id: listId,
                userId: req.user.id,
                deleted: false,
            },
            select: {
                id: true,
            },
        });

        if (!list) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'LIST_NOT_FOUND',
                    message: 'The requested list could not be found.',
                },
            });
        }

        const items = await prisma.item.findMany({
            where: {
                listId,
                deleted: false,
            },
            orderBy: {
                position: 'asc',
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

        return res.status(200).json({
            success: true,
            data: {
                items,
            },
        });

    } catch (error) {
        console.error('Get items error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while retrieving your items.',
            },
        });
    }
};

export const updateItem = async (req, res) => {
    try {
        const { itemId } = req.params;

        if (
            req.body === null ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid request body.',
                },
            });
        }

        const {
            name,
            description,
            dueDate,
            priority,
        } = req.body;

        const allowedFields = ['name', 'description', 'dueDate', 'priority'];

        const hasUnsupportedField = Object.keys(req.body).some(
            field => !allowedFields.includes(field)
        );

        if (hasUnsupportedField || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Please provide valid fields to update.',
                },
            });
        }

        const existingItem = await prisma.item.findFirst({
            where: {
                id: itemId,
                deleted: false,
                list: {
                    is: {
                        userId: req.user.id,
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
            return res.status(404).json({
                success: false,
                error: {
                    code: 'ITEM_NOT_FOUND',
                    message: 'The requested item could not be found.',
                },
            });
        }

        const updateData = {};

        if (name !== undefined) {
            const nameError = validateItemName(name);

            if (nameError) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: nameError,
                        field: 'name',
                    },
                });
            }

            updateData.name = name.trim();
        }

        if (description !== undefined) {
            const descriptionError = validateItemDescription(description);

            if (descriptionError) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: descriptionError,
                        field: 'description',
                    },
                });
            }

            updateData.description = description?.trim() || null;
        }

        if (existingItem.list.type === 'TODO') {
            if (dueDate !== undefined) {
                const dueDateError = validateDueDate(dueDate);

                if (dueDateError) {
                    return res.status(400).json({
                        success: false,
                        error: {
                            code: 'VALIDATION_ERROR',
                            message: dueDateError,
                            field: 'dueDate',
                        },
                    });
                }

                updateData.dueDate = dueDate
                    ? new Date(dueDate)
                    : null;
            }

            if (priority !== undefined) {
                if (
                    priority !== null &&
                    !['LOW', 'MEDIUM', 'HIGH'].includes(priority)
                ) {
                    return res.status(400).json({
                        success: false,
                        error: {
                            code: 'VALIDATION_ERROR',
                            message: 'Please provide a valid priority.',
                            field: 'priority',
                        },
                    });
                }

                updateData.priority = priority;
            }
        } else if (dueDate !== undefined || priority !== undefined) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Due date and priority are only available for To-do lists.',
                },
            });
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

        return res.status(200).json({
            success: true,
            data: {
                message: 'Item updated successfully.',
                item: updatedItem,
            },
        });

    } catch (error) {
        console.error('Update item error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while updating your item.',
            },
        });
    }
};

export const deleteItem = async (req, res) => {
    try {
        const { itemId } = req.params;

        const existingItem = await prisma.item.findFirst({
            where: {
                id: itemId,
                deleted: false,
                list: {
                    is: {
                        userId: req.user.id,
                        deleted: false,
                    },
                },
            },
            select: {
                id: true,
            },
        });

        if (!existingItem) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'ITEM_NOT_FOUND',
                    message: 'The requested item could not be found.',
                },
            });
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

        return res.status(200).json({
            success: true,
            data: {
                message: 'Item deleted successfully.',
            },
        });

    } catch (error) {
        console.error('Delete item error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while deleting your item.',
            },
        });
    }
};

export const updateItemCompletion = async (req, res) => {
    try {
        const { itemId } = req.params;

        if (
            req.body === null ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid request body.',
                },
            });
        }

        const { isCompleted } = req.body;

        if (typeof isCompleted !== 'boolean') {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Completion status must be true or false.',
                    field: 'isCompleted',
                },
            });
        }

        const existingItem = await prisma.item.findFirst({
            where: {
                id: itemId,
                deleted: false,
                list: {
                    is: {
                        userId: req.user.id,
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
            return res.status(404).json({
                success: false,
                error: {
                    code: 'ITEM_NOT_FOUND',
                    message: 'The requested item could not be found.',
                },
            });
        }

        if (existingItem.list.type === 'GENERAL') {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'UNSUPPORTED_OPERATION',
                    message: 'Completion tracking is not available for this list type.',
                },
            });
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

        return res.status(200).json({
            success: true,
            data: {
                message: 'Item completion status updated successfully.',
                item: updatedItem,
            },
        });

    } catch (error) {
        console.error('Update item completion error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while updating item completion.',
            },
        });
    }
};

export const reorderItems = async (req, res) => {
    try {
        const { listId } = req.params;

        if (
            req.body === null ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid request body.',
                },
            });
        }

        const { itemIds } = req.body;

        if (
            !Array.isArray(itemIds) ||
            !itemIds.every(id => typeof id === 'string') ||
            new Set(itemIds).size !== itemIds.length
        ) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Please provide a valid ordered list of item IDs.',
                    field: 'itemIds',
                },
            });
        }

        const list = await prisma.list.findFirst({
            where: {
                id: listId,
                userId: req.user.id,
                deleted: false,
            },
            select: {
                id: true,
                type: true,
            },
        });

        if (!list) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'LIST_NOT_FOUND',
                    message: 'The requested list could not be found.',
                },
            });
        }

        if (list.type === 'TODO') {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'UNSUPPORTED_OPERATION',
                    message: 'Manual reordering is not available for To-do lists.',
                },
            });
        }

        const existingItems = await prisma.item.findMany({
            where: {
                listId,
                deleted: false,
            },
            select: {
                id: true,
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
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'The ordered item IDs must include every active item in this list exactly once.',
                    field: 'itemIds',
                },
            });
        }

        await prisma.$transaction(async (tx) => {
            for (const [index, itemId] of itemIds.entries()) {
                await tx.item.update({
                    where: {
                        id: itemId,
                    },
                    data: {
                        position: index,
                    },
                });
            }
        });

        return res.status(200).json({
            success: true,
            data: {
                message: 'Items reordered successfully.',
            },
        });

    } catch (error) {
        console.error('Reorder items error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while reordering your items.',
            },
        });
    }
};