import express from 'express';
import { register, login, logout, getCurrentUser } from '../controllers/authController.js';
import { loginLimiter, failedLoginLimiter, registerLimiter } from '../middleware/authLimiter.js';

const router = express.Router();

router.post('/register', registerLimiter, register);
router.post('/login', loginLimiter, failedLoginLimiter, login);
router.post('/logout', logout);
router.get('/me', getCurrentUser);

export default router;