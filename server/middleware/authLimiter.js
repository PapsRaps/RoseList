import rateLimit from 'express-rate-limit';

export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        success: false,
        error: {
            code: 'TOO_MANY_REQUESTS',
            message: 'Too many login attempts. Please try again later.',
        },
    },
    standardHeaders: 'draft-8',
    legacyHeaders: false,
});

export const failedLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    requestWasSuccessful: (req, res) => res.statusCode !== 401,
    message: {
        success: false,
        error: {
            code: 'TOO_MANY_FAILED_LOGINS',
            message: 'Too many failed login attempts. Please try again later.',
        },
    },
    standardHeaders: 'draft-8',
    legacyHeaders: false,
});

export const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: {
        success: false,
        error: {
            code: 'TOO_MANY_REQUESTS',
            message: 'Too many registration attempts. Please try again later.',
        },
    },
    standardHeaders: 'draft-8',
    legacyHeaders: false,
});