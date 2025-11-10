import { Router } from 'express';
import { ScanController } from '../controllers/scan.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { validate, schemas } from '../middleware/validate.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// POST /api/v1/scans - Record a new scan
router.post('/', validate(schemas.scan), ScanController.recordScan);

// GET /api/v1/scans - Get user's scan history
router.get('/', ScanController.getUserScans);

// GET /api/v1/scans/qr-code - Generate QR code for user's phone number
router.get('/qr-code', ScanController.generateQRCode);

// GET /api/v1/scans/stats - Get user statistics
router.get('/stats', ScanController.getUserStats);

// GET /api/v1/scans/filter - Get scans with filters
router.get('/filter', ScanController.getScansWithFilters);

// GET /api/v1/scans/:id - Get specific scan by ID
router.get('/:id', ScanController.getScanById);

// DELETE /api/v1/scans/:id - Delete a scan
router.delete('/:id', ScanController.deleteScan);

export default router;
