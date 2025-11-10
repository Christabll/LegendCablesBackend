"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportController = void 0;
const report_service_1 = require("../services/report.service");
const response_1 = require("../utils/response");
const error_middleware_1 = require("../middleware/error.middleware");
const env_1 = require("../config/env");
class ReportController {
}
exports.ReportController = ReportController;
_a = ReportController;
/**
 * Get system-wide statistics (admin-level)
 */
ReportController.getSystemStats = (0, error_middleware_1.asyncHandler)(async (_req, res) => {
    const stats = await report_service_1.ReportService.getSystemStats();
    response_1.ResponseUtil.success(res, stats, 'System statistics retrieved successfully');
});
/**
 * Get date range report
 */
ReportController.getDateRangeReport = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const { startDate, endDate } = req.query;
    const userPhone = req.user?.phoneNumber;
    if (!startDate || !endDate) {
        response_1.ResponseUtil.error(res, 'Start date and end date are required', 400);
        return;
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        response_1.ResponseUtil.error(res, 'Invalid date format', 400);
        return;
    }
    if (start > end) {
        response_1.ResponseUtil.error(res, 'Start date must be before end date', 400);
        return;
    }
    const report = await report_service_1.ReportService.getDateRangeReport(start, end, userPhone);
    response_1.ResponseUtil.success(res, report, 'Date range report retrieved successfully');
});
/**
 * Get user-specific report
 */
ReportController.getUserReport = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const userPhone = req.user.phoneNumber;
    const report = await report_service_1.ReportService.getUserReport(userPhone);
    response_1.ResponseUtil.success(res, report, 'User report retrieved successfully');
});
/**
 * Export scans to CSV
 */
ReportController.exportScansToCsv = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const userPhone = req.user.phoneNumber;
    const filters = {
        loggedInPhone: userPhone,
        scannedPhone: req.query.scannedPhone,
        startDate: req.query.startDate
            ? new Date(req.query.startDate)
            : undefined,
        endDate: req.query.endDate
            ? new Date(req.query.endDate)
            : undefined,
        limit: parseInt(req.query.limit) || env_1.config.pagination.maxLimit,
        offset: parseInt(req.query.offset) || env_1.config.pagination.defaultOffset,
    };
    const csv = await report_service_1.ReportService.exportScansToCsv(filters);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="scans-export-${Date.now()}.csv"`);
    res.send(csv);
});
//# sourceMappingURL=report.controller.js.map