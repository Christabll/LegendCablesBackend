"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScanService = void 0;
const Scan_model_1 = require("../models/Scan.model");
const User_model_1 = require("../models/User.model");
const error_middleware_1 = require("../middleware/error.middleware");
const env_1 = require("../config/env");
class ScanService {
    // Record a new scan
    static async recordScan(data) {
        // Verify logged-in user exists
        const user = await User_model_1.UserModel.findByPhoneNumber(data.loggedInPhone);
        if (!user) {
            throw new error_middleware_1.AppError('User not found', 404);
        }
        // Create scan record
        const scan = await Scan_model_1.ScanModel.create(data);
        return scan;
    }
    // Get user's scan history
    static async getUserScans(phoneNumber, limit = env_1.config.pagination.defaultLimit, offset = env_1.config.pagination.defaultOffset) {
        const scans = await Scan_model_1.ScanModel.findByUser(phoneNumber, limit, offset);
        const total = await Scan_model_1.ScanModel.countByUser(phoneNumber);
        return {
            scans,
            total,
            limit,
            offset,
        };
    }
    // Get scan by ID
    static async getScanById(id, userPhone) {
        const scan = await Scan_model_1.ScanModel.findById(id);
        if (!scan) {
            throw new error_middleware_1.AppError('Scan not found', 404);
        }
        // Verify the scan belongs to the user
        if (scan.logged_in_phone !== userPhone) {
            throw new error_middleware_1.AppError('Access denied', 403);
        }
        return scan;
    }
    // Get scans with filters
    static async getScansWithFilters(filters) {
        return await Scan_model_1.ScanModel.findWithFilters(filters);
    }
    // Get user statistics
    static async getUserStats(phoneNumber) {
        const stats = await Scan_model_1.ScanModel.getStatsByUser(phoneNumber);
        return {
            totalScans: parseInt(stats.total_scans),
            uniquePhones: parseInt(stats.unique_phones),
            firstScan: stats.first_scan,
            lastScan: stats.last_scan,
        };
    }
    // Delete scan
    static async deleteScan(id, userPhone) {
        // Verify scan exists and belongs to user (throws error if not)
        await this.getScanById(id, userPhone);
        const deleted = await Scan_model_1.ScanModel.delete(id);
        if (!deleted) {
            throw new error_middleware_1.AppError('Failed to delete scan', 500);
        }
    }
}
exports.ScanService = ScanService;
//# sourceMappingURL=scan.service.js.map