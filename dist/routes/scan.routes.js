"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const scan_controller_1 = require("../controllers/scan.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(auth_middleware_1.authMiddleware);
// POST /api/v1/scans - Record a new scan
router.post('/', (0, validate_middleware_1.validate)(validate_middleware_1.schemas.scan), scan_controller_1.ScanController.recordScan);
// GET /api/v1/scans - Get user's scan history
router.get('/', scan_controller_1.ScanController.getUserScans);
// GET /api/v1/scans/qr-code - Generate QR code for user's phone number
router.get('/qr-code', scan_controller_1.ScanController.generateQRCode);
// GET /api/v1/scans/stats - Get user statistics
router.get('/stats', scan_controller_1.ScanController.getUserStats);
// GET /api/v1/scans/filter - Get scans with filters
router.get('/filter', scan_controller_1.ScanController.getScansWithFilters);
// GET /api/v1/scans/:id - Get specific scan by ID
router.get('/:id', scan_controller_1.ScanController.getScanById);
// DELETE /api/v1/scans/:id - Delete a scan
router.delete('/:id', scan_controller_1.ScanController.deleteScan);
exports.default = router;
//# sourceMappingURL=scan.routes.js.map