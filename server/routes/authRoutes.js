import express from 'express';
import { register, login, logout, getCurrentUser } from '../controllers/authController.js';
import { loginLimiter, failedLoginLimiter, registerLimiter } from '../middleware/authLimiter.js';
import requireAuth from '../middleware/requireAuth.js';

const router = express.Router();

router.post('/register', registerLimiter, register);
router.post('/login', loginLimiter, failedLoginLimiter, login);
router.post('/logout', logout);
router.get('/me', requireAuth, getCurrentUser);

export default router;