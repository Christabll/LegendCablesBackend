"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const report_controller_1 = require("../controllers/report.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(auth_middleware_1.authMiddleware);
// GET /api/v1/reports/stats - Get system statistics
router.get('/stats', report_controller_1.ReportController.getSystemStats);
// GET /api/v1/reports/date-range - Get date range report
router.get('/date-range', report_controller_1.ReportController.getDateRangeReport);
// GET /api/v1/reports/user - Get user-specific report
router.get('/user', report_controller_1.ReportController.getUserReport);
// GET /api/v1/reports/export - Export scans to CSV
router.get('/export', report_controller_1.ReportController.exportScansToCsv);
exports.default = router;
//# sourceMappingURL=report.routes.js.map