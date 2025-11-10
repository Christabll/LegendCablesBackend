"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScanController = void 0;
const QRCode = __importStar(require("qrcode"));
const scan_service_1 = require("../services/scan.service");
const response_1 = require("../utils/response");
const error_middleware_1 = require("../middleware/error.middleware");
const env_1 = require("../config/env");
class ScanController {
}
exports.ScanController = ScanController;
_a = ScanController;
// Record a new scan
ScanController.recordScan = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const { scannedPhone } = req.body;
    const loggedInPhone = req.user.phoneNumber;
    const scan = await scan_service_1.ScanService.recordScan({
        loggedInPhone,
        scannedPhone,
    });
    response_1.ResponseUtil.created(res, {
        id: scan.id,
        loggedInPhone: scan.logged_in_phone,
        scannedPhone: scan.scanned_phone,
        scannedAt: scan.scanned_at,
    }, 'Scan recorded successfully');
});
// Get user's scan history
ScanController.getUserScans = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const loggedInPhone = req.user.phoneNumber;
    const limit = parseInt(req.query.limit) || env_1.config.pagination.defaultLimit;
    const offset = parseInt(req.query.offset) || env_1.config.pagination.defaultOffset;
    const result = await scan_service_1.ScanService.getUserScans(loggedInPhone, limit, offset);
    response_1.ResponseUtil.success(res, result, 'Scans retrieved successfully');
});
// Get specific scan by ID
ScanController.getScanById = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const scanId = parseInt(req.params.id);
    const userPhone = req.user.phoneNumber;
    const scan = await scan_service_1.ScanService.getScanById(scanId, userPhone);
    response_1.ResponseUtil.success(res, scan, 'Scan retrieved successfully');
});
// Generate QR code for user's phone number
ScanController.generateQRCode = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const userPhone = req.user.phoneNumber;
    try {
        // Generate QR code as data URL (base64 image)
        const qrCodeDataUrl = await QRCode.toDataURL(userPhone, {
            errorCorrectionLevel: 'M',
            type: 'image/png',
            width: 300,
            margin: 1,
        });
        // Return QR code image data
        response_1.ResponseUtil.success(res, {
            qrCode: qrCodeDataUrl,
            phoneNumber: userPhone,
            message: 'Scan this QR code with a phone camera to record a scan',
        }, 'QR code generated successfully');
    }
    catch (error) {
        response_1.ResponseUtil.error(res, 'Failed to generate QR code', 500);
    }
});
// Get user statistics
ScanController.getUserStats = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const loggedInPhone = req.user.phoneNumber;
    const stats = await scan_service_1.ScanService.getUserStats(loggedInPhone);
    response_1.ResponseUtil.success(res, stats, 'Statistics retrieved successfully');
});
// Get scans with filters (for reports)
ScanController.getScansWithFilters = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const loggedInPhone = req.user.phoneNumber;
    const filters = {
        loggedInPhone,
        scannedPhone: req.query.scannedPhone,
        startDate: req.query.startDate ? new Date(req.query.startDate) : undefined,
        endDate: req.query.endDate ? new Date(req.query.endDate) : undefined,
        limit: parseInt(req.query.limit) || env_1.config.pagination.defaultLimit,
        offset: parseInt(req.query.offset) || env_1.config.pagination.defaultOffset,
    };
    const scans = await scan_service_1.ScanService.getScansWithFilters(filters);
    response_1.ResponseUtil.success(res, scans, 'Filtered scans retrieved successfully');
});
// Delete scan
ScanController.deleteScan = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const scanId = parseInt(req.params.id);
    const userPhone = req.user.phoneNumber;
    await scan_service_1.ScanService.deleteScan(scanId, userPhone);
    response_1.ResponseUtil.success(res, null, 'Scan deleted successfully');
});
//# sourceMappingURL=scan.controller.js.map