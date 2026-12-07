import prisma from '../config/database.js';

const requireAuth = async (req, res, next) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHENTICATED',
                    message: 'You must be logged in to access this resource.',
                },
            });
        }

        const user = await prisma.user.findFirst({
            where: {
                id: req.session.userId,
                deleted: false,
            },
            select: {
                id: true,
            },
        });

        if (!user) {
            return req.session.destroy((error) => {
                if (error) {
                    console.error('Session invalidation error:', error);
                }

                res.clearCookie('connect.sid');

                return res.status(401).json({
                    success: false,
                    error: {
                        code: 'UNAUTHENTICATED',
                        message: 'Your session is no longer valid. Please sign in again.',
                    },
                });
            });
        }

        req.user = user;
        next();

    } catch (error) {
        console.error('Authentication middleware error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while authenticating your request.',
            },
        });
    }
};

export default requireAuth; 