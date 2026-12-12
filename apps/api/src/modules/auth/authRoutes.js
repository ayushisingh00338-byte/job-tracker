import { Router } from 'express';
import { getMe, login, logout, register } from './authController.js';
import { requireAuth } from './auth.js';
import { authRateLimiter } from './rateLimiter.js';
import { loginSchema, registerSchema } from './validators.js';
import { validateRequest } from '../../shared/middleware/validateRequest.js';

const router = Router();

router.post('/register', authRateLimiter, validateRequest(registerSchema), register);
router.post('/login', authRateLimiter, validateRequest(loginSchema), login);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);

export default router;
