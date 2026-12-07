import bcrypt from 'bcrypt';
import prisma from '../config/database.js';
import { validateDisplayName, validateEmail, validatePassword, } from '../utils/validation.js';

const regenerateSession = (req) => {
    return new Promise((resolve, reject) => {
        req.session.regenerate((error) => {
            if (error) {
                reject(error);
            } else {
                resolve();
            }
        });
    });
};

const isValidRequestBody = (body) => {
    return body !== null &&
        typeof body === 'object' &&
        !Array.isArray(body);
};

export const register = async (req, res) => {
    try {
        if (!isValidRequestBody(req.body)) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid request body.',
                },
            });
        }

        const { displayName, email, password, confirmPassword } = req.body;

        if (![displayName, email, password, confirmPassword].every(
            (field) => typeof field === 'string'
        )) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'All registration fields must be text values.',
                },
            });
        }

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

        const emailError = validateEmail(email);

        if (emailError) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: emailError,
                    field: 'email',
                },
            });
        }

        const passwordError = validatePassword(password);

        if (passwordError) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: passwordError,
                    field: 'password',
                },
            });
        }

        if (confirmPassword === '') {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Please confirm your password.',
                    field: 'confirmPassword',
                },
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Passwords do not match.',
                    field: 'confirmPassword',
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

        await regenerateSession(req);

        req.session.userId = user.id;
        req.session.cookie.maxAge = null;

        return res.status(201).json({
            success: true,
            data: {
                message: 'Account created successfully.',
                user,
            },
        });

    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(409).json({
                success: false,
                error: {
                    code: 'EMAIL_ALREADY_EXISTS',
                    message: 'An account with this email already exists.',
                },
            });
        }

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
        if (!isValidRequestBody(req.body)) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid request body.',
                },
            });
        }

        const { email, password, rememberMe = true } = req.body;

        if (typeof email !== 'string' || typeof password !== 'string') {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Email and password must be text values.',
                },
            });
        }

        if (email.trim() === '' || password === '') {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Email and password are required.',
                },
            });
        }

        const emailError = validateEmail(email);

        if (emailError) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: emailError,
                    field: 'email',
                },
            });
        }

        if (typeof rememberMe !== 'boolean') {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Remember Me must be a boolean value.',
                    field: 'rememberMe',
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

        await regenerateSession(req);

        req.session.userId = user.id;
        req.session.cookie.maxAge = rememberMe ? 7 * 24 * 60 * 60 * 1000 : null;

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
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.id,
            },
            select: {
                id: true,
                displayName: true,
                email: true,
                settings: true,
            },
        });

        return res.status(200).json({
            success: true,
            data: { user },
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