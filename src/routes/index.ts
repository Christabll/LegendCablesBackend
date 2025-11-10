import { Router } from 'express';
import authRoutes from './auth.routes';
import scanRoutes from './scan.routes';
import reportRoutes from './report.routes';
import userRoutes from './user.routes';
import { apiLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();
router.use(apiLimiter);
router.use('/auth', authRoutes);
router.use('/scans', scanRoutes);
router.use('/reports', reportRoutes);
router.use('/users', userRoutes);

export default router;
