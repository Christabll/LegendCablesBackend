import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validate, schemas } from '../middleware/validate.middleware';
import { authLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();

// POST /api/v1/auth/login - Login or register
router.post(
  '/login',
  authLimiter,
  validate(schemas.login),
  AuthController.login
);

// POST /api/v1/auth/refresh - Refresh access token
router.post('/refresh', AuthController.refreshToken);

// GET /api/v1/auth/verify - Verify token
router.get('/verify', AuthController.verifyToken);

export default router;
