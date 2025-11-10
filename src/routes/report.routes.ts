import { Router } from 'express';
import { ReportController } from '../controllers/report.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/v1/reports/stats - Get system statistics
router.get('/stats', ReportController.getSystemStats);

// GET /api/v1/reports/date-range - Get date range report
router.get('/date-range', ReportController.getDateRangeReport);

// GET /api/v1/reports/user - Get user-specific report
router.get('/user', ReportController.getUserReport);

// GET /api/v1/reports/export - Export scans to CSV
router.get('/export', ReportController.exportScansToCsv);

export default router;

