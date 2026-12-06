import bcrypt from 'bcrypt';
import prisma from '../config/database.js';

export const register = async (req, res) => {
    try {
        const { displayName, email, password, confirmPassword } = req.body;

        if (!displayName || !email || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Please fill in all required fields.',
                },
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Passwords do not match.',
                },
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await prisma.user.findFirst({
            where: {
                email: normalizedEmail,
                deleted: false,
            },
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                error: {
                    code: 'EMAIL_ALREADY_EXISTS',
                    message: 'An account with this email already exists.',
                },
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                displayName: displayName.trim(),
                email: normalizedEmail,
                passwordHash,
                settings: {
                    create: {},
                },
            },
            select: {
                id: true,
                displayName: true,
                email: true,
                settings: true,
            },
        });

        req.session.userId = user.id;
        req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;

        return res.status(201).json({
            success: true,
            data: {
                message: 'Account created successfully.',
                user,
            },
        });

    } catch (error) {
        console.error('Registration error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while creating your account.',
            },
        });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password, rememberMe = true } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Email and password are required.',
                },
            });
        }

        const user = await prisma.user.findFirst({
            where: {
                email: email.trim().toLowerCase(),
                deleted: false,
            },
            include: {
                settings: true,
            },
        });

        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'INVALID_CREDENTIALS',
                    message: 'Invalid email or password.',
                },
            });
        }

        req.session.userId = user.id;
        req.session.cookie.maxAge = rememberMe
            ? 30 * 24 * 60 * 60 * 1000
            : null;

        const { passwordHash, ...safeUser } = user;

        return res.status(200).json({
            success: true,
            data: {
                message: 'Logged in successfully.',
                user: safeUser,
            },
        });

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while logging in.',
            },
        });
    }
};

export const logout = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error('Logout error:', error);

            return res.status(500).json({
                success: false,
                error: {
                    code: 'SERVER_ERROR',
                    message: 'Something went wrong while logging out.',
                },
            });
        }

        res.clearCookie('connect.sid');

        return res.status(200).json({
            success: true,
            data: {
                message: 'Logged out successfully.',
            },
        });
    });
};

export const getCurrentUser = async (req, res) => {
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
                displayName: true,
                email: true,
                settings: true,
            },
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHENTICATED',
                    message: 'Your account could not be found.',
                },
            });
        }

        return res.status(200).json({
            success: true,
            data: {
                user,
            },
        });

    } catch (error) {
        console.error('Get current user error:', error);

        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: 'Something went wrong while retrieving your account.',
            },
        });
    }
};