"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportService = void 0;
const Scan_model_1 = require("../models/Scan.model");
const User_model_1 = require("../models/User.model");
const database_1 = require("../config/database");
const error_middleware_1 = require("../middleware/error.middleware");
const logger_1 = require("../utils/logger");
const env_1 = require("../config/env");
class ReportService {
    /**
     * Get overall statistics for the system
     */
    static async getSystemStats() {
        try {
            // Get total scans
            const totalScansResult = (0, database_1.get)('SELECT COUNT(*) as count FROM scans');
            const totalScans = totalScansResult?.count || 0;
            // Get total users
            const totalUsersResult = (0, database_1.get)('SELECT COUNT(*) as count FROM users');
            const totalUsers = totalUsersResult?.count || 0;
            // Get unique phones scanned
            const uniquePhonesResult = (0, database_1.get)('SELECT COUNT(DISTINCT scanned_phone) as count FROM scans');
            const uniquePhonesScanned = uniquePhonesResult?.count || 0;
            // Get scans today (SQLite date comparison)
            const scansTodayResult = (0, database_1.get)(`SELECT COUNT(*) as count FROM scans 
         WHERE date(scanned_at) = date('now')`);
            const scansToday = scansTodayResult?.count || 0;
            // Get scans this week (SQLite date arithmetic)
            const scansThisWeekResult = (0, database_1.get)(`SELECT COUNT(*) as count FROM scans 
         WHERE scanned_at >= datetime('now', '-7 days')`);
            const scansThisWeek = scansThisWeekResult?.count || 0;
            // Get scans this month (SQLite date arithmetic)
            const scansThisMonthResult = (0, database_1.get)(`SELECT COUNT(*) as count FROM scans 
         WHERE scanned_at >= datetime('now', '-30 days')`);
            const scansThisMonth = scansThisMonthResult?.count || 0;
            // Get top scanned phones
            const topScannedPhonesResult = (0, database_1.query)(`SELECT scanned_phone as phone, COUNT(*) as count 
         FROM scans 
         GROUP BY scanned_phone 
         ORDER BY count DESC 
         LIMIT ?`, [env_1.config.reports.topItemsLimit]);
            const topScannedPhones = topScannedPhonesResult.map((row) => ({
                phone: row.phone,
                count: row.count,
            }));
            // Get top scanners
            const topScannersResult = (0, database_1.query)(`SELECT logged_in_phone as phone, COUNT(*) as count 
         FROM scans 
         GROUP BY logged_in_phone 
         ORDER BY count DESC 
         LIMIT ?`, [env_1.config.reports.topItemsLimit]);
            const topScanners = topScannersResult.map((row) => ({
                phone: row.phone,
                count: row.count,
            }));
            return {
                totalScans,
                totalUsers,
                uniquePhonesScanned,
                scansToday,
                scansThisWeek,
                scansThisMonth,
                topScannedPhones,
                topScanners,
            };
        }
        catch (error) {
            logger_1.logger.error('Failed to get system stats:', error);
            throw new error_middleware_1.AppError('Failed to generate system statistics', 500);
        }
    }
    /**
     * Get report for a specific date range
     */
    static async getDateRangeReport(startDate, endDate, userPhone) {
        try {
            let sql = `
        SELECT * FROM scans 
        WHERE scanned_at >= ? AND scanned_at <= ?
      `;
            const params = [startDate.toISOString(), endDate.toISOString()];
            if (userPhone) {
                sql += ' AND logged_in_phone = ?';
                params.push(userPhone);
            }
            sql += ' ORDER BY scanned_at DESC';
            const scans = (0, database_1.query)(sql, params);
            // Get daily breakdown (SQLite date formatting)
            const dailyBreakdownSql = `
        SELECT date(scanned_at) as date, COUNT(*) as count 
        FROM scans 
        WHERE scanned_at >= ? AND scanned_at <= ?
        ${userPhone ? 'AND logged_in_phone = ?' : ''}
        GROUP BY date(scanned_at) 
        ORDER BY date ASC
      `;
            const dailyBreakdownParams = userPhone
                ? [startDate.toISOString(), endDate.toISOString(), userPhone]
                : [startDate.toISOString(), endDate.toISOString()];
            const dailyBreakdownResult = (0, database_1.query)(dailyBreakdownSql, dailyBreakdownParams);
            const dailyBreakdown = dailyBreakdownResult.map((row) => ({
                date: row.date,
                count: row.count,
            }));
            return {
                startDate,
                endDate,
                totalScans: scans.length,
                scans: scans.map((scan) => ({
                    id: scan.id,
                    loggedInPhone: scan.logged_in_phone,
                    scannedPhone: scan.scanned_phone,
                    scannedAt: scan.scanned_at,
                })),
                dailyBreakdown,
            };
        }
        catch (error) {
            logger_1.logger.error('Failed to get date range report:', error);
            throw new error_middleware_1.AppError('Failed to generate date range report', 500);
        }
    }
    /**
     * Get user-specific report
     */
    static async getUserReport(userPhone) {
        try {
            const user = await User_model_1.UserModel.findByPhoneNumber(userPhone);
            if (!user) {
                throw new error_middleware_1.AppError('User not found', 404);
            }
            const stats = await Scan_model_1.ScanModel.getStatsByUser(userPhone);
            const scans = await Scan_model_1.ScanModel.findByUser(userPhone, env_1.config.reports.defaultUserScansLimit, env_1.config.pagination.defaultOffset);
            // Get scans by day of week (SQLite uses strftime)
            const dayOfWeekSql = `
        SELECT 
          CASE strftime('%w', scanned_at)
            WHEN '0' THEN 'Sunday'
            WHEN '1' THEN 'Monday'
            WHEN '2' THEN 'Tuesday'
            WHEN '3' THEN 'Wednesday'
            WHEN '4' THEN 'Thursday'
            WHEN '5' THEN 'Friday'
            WHEN '6' THEN 'Saturday'
          END as day,
          COUNT(*) as count 
        FROM scans 
        WHERE logged_in_phone = ? 
        GROUP BY strftime('%w', scanned_at)
        ORDER BY strftime('%w', scanned_at)
      `;
            const dayOfWeekResult = (0, database_1.query)(dayOfWeekSql, [userPhone]);
            return {
                user: {
                    id: user.id,
                    phoneNumber: user.phone_number,
                    createdAt: user.created_at,
                },
                stats: {
                    totalScans: parseInt(stats.total_scans),
                    uniquePhones: parseInt(stats.unique_phones),
                    firstScan: stats.first_scan,
                    lastScan: stats.last_scan,
                },
                recentScans: scans.slice(0, env_1.config.reports.defaultRecentScansLimit),
                scansByDayOfWeek: dayOfWeekResult.map((row) => ({
                    day: row.day,
                    count: row.count,
                })),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            logger_1.logger.error('Failed to get user report:', error);
            throw new error_middleware_1.AppError('Failed to generate user report', 500);
        }
    }
    /**
     * Export scans to CSV format (returns as string)
     */
    static async exportScansToCsv(filters) {
        try {
            const scans = await Scan_model_1.ScanModel.findWithFilters(filters);
            // CSV header
            const headers = ['ID', 'Logged In Phone', 'Scanned Phone', 'Scanned At'];
            const csvRows = [headers.join(',')];
            // CSV rows
            scans.forEach((scan) => {
                const row = [
                    scan.id,
                    scan.logged_in_phone,
                    scan.scanned_phone,
                    scan.scanned_at.toISOString(),
                ];
                csvRows.push(row.join(','));
            });
            return csvRows.join('\n');
        }
        catch (error) {
            logger_1.logger.error('Failed to export scans to CSV:', error);
            throw new error_middleware_1.AppError('Failed to export scans', 500);
        }
    }
}
exports.ReportService = ReportService;
//# sourceMappingURL=report.service.js.map