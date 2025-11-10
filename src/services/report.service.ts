import { ScanModel, ScanFilters } from '../models/Scan.model';
import { UserModel } from '../models/User.model';
import { query, get } from '../config/database';
import { AppError } from '../middleware/error.middleware';
import { logger } from '../utils/logger';
import { config } from '../config/env';

export interface ReportStats {
  totalScans: number;
  totalUsers: number;
  uniquePhonesScanned: number;
  scansToday: number;
  scansThisWeek: number;
  scansThisMonth: number;
  topScannedPhones: Array<{ phone: string; count: number }>;
  topScanners: Array<{ phone: string; count: number }>;
}

export interface DateRangeReport {
  startDate: Date;
  endDate: Date;
  totalScans: number;
  scans: Array<{
    id: number;
    loggedInPhone: string;
    scannedPhone: string;
    scannedAt: string;
  }>;
  dailyBreakdown: Array<{ date: string; count: number }>;
}

export class ReportService {
  /**
   * Get overall statistics for the system
   */
  static async getSystemStats(): Promise<ReportStats> {
    try {
      // Get total scans
      const totalScansResult = get<{ count: number }>('SELECT COUNT(*) as count FROM scans');
      const totalScans = totalScansResult?.count || 0;

      // Get total users
      const totalUsersResult = get<{ count: number }>('SELECT COUNT(*) as count FROM users');
      const totalUsers = totalUsersResult?.count || 0;

      // Get unique phones scanned
      const uniquePhonesResult = get<{ count: number }>('SELECT COUNT(DISTINCT scanned_phone) as count FROM scans');
      const uniquePhonesScanned = uniquePhonesResult?.count || 0;

      // Get scans today (SQLite date comparison)
      const scansTodayResult = get<{ count: number }>(
        `SELECT COUNT(*) as count FROM scans 
         WHERE date(scanned_at) = date('now')`
      );
      const scansToday = scansTodayResult?.count || 0;

      // Get scans this week (SQLite date arithmetic)
      const scansThisWeekResult = get<{ count: number }>(
        `SELECT COUNT(*) as count FROM scans 
         WHERE scanned_at >= datetime('now', '-7 days')`
      );
      const scansThisWeek = scansThisWeekResult?.count || 0;

      // Get scans this month (SQLite date arithmetic)
      const scansThisMonthResult = get<{ count: number }>(
        `SELECT COUNT(*) as count FROM scans 
         WHERE scanned_at >= datetime('now', '-30 days')`
      );
      const scansThisMonth = scansThisMonthResult?.count || 0;

      // Get top scanned phones
      const topScannedPhonesResult = query<{ phone: string; count: number }>(
        `SELECT scanned_phone as phone, COUNT(*) as count 
         FROM scans 
         GROUP BY scanned_phone 
         ORDER BY count DESC 
         LIMIT ?`,
        [config.reports.topItemsLimit]
      );
      const topScannedPhones = topScannedPhonesResult.map((row) => ({
        phone: row.phone,
        count: row.count,
      }));

      // Get top scanners
      const topScannersResult = query<{ phone: string; count: number }>(
        `SELECT logged_in_phone as phone, COUNT(*) as count 
         FROM scans 
         GROUP BY logged_in_phone 
         ORDER BY count DESC 
         LIMIT ?`,
        [config.reports.topItemsLimit]
      );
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
    } catch (error) {
      logger.error('Failed to get system stats:', error);
      throw new AppError('Failed to generate system statistics', 500);
    }
  }

  /**
   * Get report for a specific date range
   */
  static async getDateRangeReport(
    startDate: Date,
    endDate: Date,
    userPhone?: string
  ): Promise<DateRangeReport> {
    try {
      let sql = `
        SELECT * FROM scans 
        WHERE scanned_at >= ? AND scanned_at <= ?
      `;
      const params: (string | Date)[] = [startDate.toISOString(), endDate.toISOString()];

      if (userPhone) {
        sql += ' AND logged_in_phone = ?';
        params.push(userPhone);
      }

      sql += ' ORDER BY scanned_at DESC';

      const scans = query<{
        id: number;
        logged_in_phone: string;
        scanned_phone: string;
        scanned_at: string;
      }>(sql, params);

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
      const dailyBreakdownResult = query<{ date: string; count: number }>(
        dailyBreakdownSql,
        dailyBreakdownParams
      );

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
    } catch (error) {
      logger.error('Failed to get date range report:', error);
      throw new AppError('Failed to generate date range report', 500);
    }
  }

  /**
   * Get user-specific report
   */
  static async getUserReport(userPhone: string): Promise<any> {
    try {
      const user = await UserModel.findByPhoneNumber(userPhone);
      if (!user) {
        throw new AppError('User not found', 404);
      }

      const stats = await ScanModel.getStatsByUser(userPhone);
      const scans = await ScanModel.findByUser(userPhone, config.reports.defaultUserScansLimit, config.pagination.defaultOffset);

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
      const dayOfWeekResult = query(dayOfWeekSql, [userPhone]) as Array<{ day: string; count: number }>;

      return {
        user: {
          id: user.id,
          phoneNumber: user.phone_number,
          createdAt: user.created_at,
        },
        stats: {
          totalScans: typeof stats.total_scans === 'string' ? parseInt(stats.total_scans, 10) : stats.total_scans,
          uniquePhones: typeof stats.unique_phones === 'string' ? parseInt(stats.unique_phones, 10) : stats.unique_phones,
          firstScan: stats.first_scan,
          lastScan: stats.last_scan,
        },
        recentScans: scans.slice(0, config.reports.defaultRecentScansLimit),
        scansByDayOfWeek: dayOfWeekResult.map((row) => ({
          day: row.day,
          count: row.count,
        })),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Failed to get user report:', error);
      throw new AppError('Failed to generate user report', 500);
    }
  }

  /**
   * Export scans to CSV format (returns as string)
   */
  static async exportScansToCsv(filters: ScanFilters): Promise<string> {
    try {
      const scans = await ScanModel.findWithFilters(filters);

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
    } catch (error) {
      logger.error('Failed to export scans to CSV:', error);
      throw new AppError('Failed to export scans', 500);
    }
  }
}

