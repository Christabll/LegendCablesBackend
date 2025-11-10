import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/v1/users/profile - Get current user profile
router.get('/profile', UserController.getProfile);

// PUT /api/v1/users/profile - Update user profile
router.put('/profile', UserController.updateProfile);

// DELETE /api/v1/users/profile - Delete user account
router.delete('/profile', UserController.deleteAccount);

export default router;

