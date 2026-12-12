import allowedOrigins from '../config/allowedOrigins.js';

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

function verifyOrigin(req, res, next) {
    if (SAFE_METHODS.includes(req.method)) {
        return next();
    }

    const origin = req.get('Origin');

    if (!origin || !allowedOrigins.includes(origin)) {
        return res.status(403).json({
            message: 'Request origin not allowed.',
        });
    }

    next();
}

export default verifyOrigin;