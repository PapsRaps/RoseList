import bcrypt from 'bcrypt';
import prisma from '../config/database.js';
import { validateDisplayName, validatePassword } from '../utils/validation.js';

export const updateDisplayName = async (req, res) => {
    try {
        const { displayName } = req.body;

        const displayNameError = validateDisplayName(displayName);

        if (displayNameError) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: displayNameError,
                    field: 'displayName',
                },
            });
        }

        const user = await prisma.user.update({
            where: {
                id: req.user.id,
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

        return res.status(200).json({
            success: true,
            data: {
                message: 'Display name updated successfully.',
                user,
            },
        });

    } catch (error) {
        console.error('Update display name error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while updating your display name.',
            },
        });
    }
};

export const updatePreferences = async (req, res) => {
    try {
        const { showCreationDates, theme } = req.body;

        const validThemes = [
            'original-light',
            'original-dark',
            'greenRose-light',
            'greenRose-dark',
            'blueRose-light',
            'blueRose-dark',
            'monochrome-light',
            'monochrome-dark',
        ];

        if (
            typeof showCreationDates !== 'boolean' ||
            typeof theme !== 'string' ||
            !validThemes.includes(theme)
        ) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Please provide valid preference values.',
                },
            });
        }

        const settings = await prisma.userSettings.update({
            where: { userId: req.user.id },
            data: {
                showCreationDates,
                theme,
            },
            select: {
                showCreationDates: true,
                theme: true,
            },
        });

        return res.status(200).json({
            success: true,
            data: {
                message: 'Preferences updated successfully.',
                settings,
            },
        });
    } catch (error) {
        console.error('Update preferences error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while updating your preferences.',
            },
        });
    }
};


const saveSession = (session) => {
    return new Promise((resolve, reject) => {
        session.save((error) => {
            if (error) {
                reject(error);
            } else {
                resolve();
            }
        });
    });
};

export const getAppData = async (req, res) => {
    try {
        req.session.appData ??= {};

        req.session.appData.lastSelectedListId ??= null;

        await saveSession(req.session);

        return res.status(200).json({
            success: true,
            data: {
                appData: req.session.appData,
            },
        });

    } catch (error) {
        console.error('Get app data error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while retrieving your app data.',
            },
        });
    }
};

export const updateAppData = async (req, res) => {
    try {
        const { lastSelectedListId } = req.body;

        if (
            !Object.hasOwn(req.body, 'lastSelectedListId') ||
            (
                lastSelectedListId !== null &&
                (
                    typeof lastSelectedListId !== 'string' ||
                    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(lastSelectedListId)
                )
            )
        ) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Please provide a valid last selected list ID.',
                },
            });
        }

        if (lastSelectedListId !== null) {
            const list = await prisma.list.findFirst({
                where: {
                    id: lastSelectedListId,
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
                        message: 'The selected list could not be found.',
                    },
                });
            }
        }

        req.session.appData ??= {};

        req.session.appData.lastSelectedListId = lastSelectedListId;

        await saveSession(req.session);

        return res.status(200).json({
            success: true,
            data: {
                message: 'App data updated successfully.',
                appData: req.session.appData,
            },
        });

    } catch (error) {
        console.error('Update app data error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while updating your app data.',
            },
        });
    }
};

export const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (
            typeof currentPassword !== 'string' ||
            currentPassword === '' ||
            typeof newPassword !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Please provide your current password and a new password.',
                },
            });
        }

        const newPasswordError = validatePassword(newPassword);

        if (newPasswordError) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: newPasswordError,
                    field: 'newPassword',
                },
            });
        }

        const user = await prisma.user.findUnique({
            where: {
                id: req.user.id,
            },
            select: {
                passwordHash: true,
            },
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'USER_NOT_FOUND',
                    message: 'User account could not be found.',
                },
            });
        }

        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            user.passwordHash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'INVALID_PASSWORD',
                    message: 'Your current password is incorrect.',
                },
            });
        }

        const isSamePassword = await bcrypt.compare(
            newPassword,
            user.passwordHash
        );

        if (isSamePassword) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Your new password must be different from your current password.',
                },
            });
        }

        const newPasswordHash = await bcrypt.hash(newPassword, 12);

        await prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: {
                    id: req.user.id,
                },
                data: {
                    passwordHash: newPasswordHash,
                },
            });

            await tx.$executeRaw`
                DELETE FROM "session"
                WHERE sess->>'userId' = ${req.user.id}
            `;
        });

        res.clearCookie('connect.sid');

        return res.status(200).json({
            success: true,
            data: {
                message: 'Password changed successfully. Please sign in again.',
            },
        });

    } catch (error) {
        console.error('Change password error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while changing your password.',
            },
        });
    }
};

export const deleteAccount = async (req, res) => {
    try {
        const { currentPassword } = req.body;

        if (typeof currentPassword !== 'string' || !currentPassword) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Please provide your current password.',
                },
            });
        }

        const user = await prisma.user.findUnique({
            where: {
                id: req.user.id,
            },
            select: {
                passwordHash: true,
            },
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'USER_NOT_FOUND',
                    message: 'User account could not be found.',
                },
            });
        }

        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            user.passwordHash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'INVALID_PASSWORD',
                    message: 'Your current password is incorrect.',
                },
            });
        }

        await prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: {
                    id: req.user.id,
                },
                data: {
                    deleted: true,
                    deletedAt: new Date(),
                },
            });

            await tx.$executeRaw`
                DELETE FROM "session"
                WHERE sess->>'userId' = ${req.user.id}
            `;
        });

        res.clearCookie('connect.sid');

        return res.status(200).json({
            success: true,
            data: {
                message: 'Account deleted successfully.',
            },
        });

    } catch (error) {
        console.error('Delete account error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while deleting your account.',
            },
        });
    }
};