import prisma from '../config/database.js';
import { validateListName, validateListDescription } from '../utils/validation.js';

export const createList = async (req, res) => {
    try {
        const { name, description, type } = req.body;

        const nameError = validateListName(name);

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

        if (!['TODO', 'GENERAL', 'CHECK'].includes(type)) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Please provide a valid list type.',
                    field: 'type',
                },
            });
        }

        const descriptionError = validateListDescription(description);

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

        const list = await prisma.list.create({
            data: {
                userId: req.user.id,
                name: name.trim(),
                description: description?.trim() || null,
                type,
            },
        });

        return res.status(201).json({
            success: true,
            data: {
                message: 'List created successfully.',
                list,
            },
        });

    } catch (error) {
        console.error('Create list error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while creating your list.',
            },
        });
    }
};

export const getLists = async (req, res) => {
    try {
        const lists = await prisma.list.findMany({
            where: {
                userId: req.user.id,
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
            list => list.id === req.session.lastAccessedListId
        );

        if (!lastAccessedList) {
            req.session.lastAccessedListId = null;
        }

        return res.status(200).json({
            success: true,
            data: {
                lists,
                lastAccessedListId: lastAccessedList?.id || null,
            },
        });

    } catch (error) {
        console.error('Get lists error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while retrieving your lists.',
            },
        });
    }
};

export const getList = async (req, res) => {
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
                name: true,
                description: true,
                type: true,
                createdAt: true,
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

        req.session.lastAccessedListId = list.id;

        return res.status(200).json({
            success: true,
            data: {
                list,
            },
        });

    } catch (error) {
        console.error('Get list error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while retrieving your list.',
            },
        });
    }
};

export const updateList = async (req, res) => {
    try {
        const { listId } = req.params;
        const { name, description } = req.body;

        if (name === undefined && description === undefined) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Please provide at least one field to update.',
                },
            });
        }

        if (name !== undefined) {
            const nameError = validateListName(name);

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
        }

        if (description !== undefined) {
            const descriptionError = validateListDescription(description);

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
        }

        const existingList = await prisma.list.findFirst({
            where: {
                id: listId,
                userId: req.user.id,
                deleted: false,
            },
        });

        if (!existingList) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'LIST_NOT_FOUND',
                    message: 'The requested list could not be found.',
                },
            });
        }

        const updateData = {};

        if (name !== undefined) {
            updateData.name = name.trim();
        }

        if (description !== undefined) {
            updateData.description = description?.trim() || null;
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

        return res.status(200).json({
            success: true,
            data: {
                message: 'List updated successfully.',
                list: updatedList,
            },
        });

    } catch (error) {
        console.error('Update list error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while updating your list.',
            },
        });
    }
};

export const deleteList = async (req, res) => {
    try {
        const { listId } = req.params;

        const existingList = await prisma.list.findFirst({
            where: {
                id: listId,
                userId: req.user.id,
                deleted: false,
            },
        });

        if (!existingList) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'LIST_NOT_FOUND',
                    message: 'The requested list could not be found.',
                },
            });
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

        if (req.session.lastAccessedListId === listId) {
            req.session.lastAccessedListId = null;
        }

        return res.status(200).json({
            success: true,
            data: {
                message: 'List deleted successfully.',
            },
        });

    } catch (error) {
        console.error('Delete list error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while deleting your list.',
            },
        });
    }
};