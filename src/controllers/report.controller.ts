import { Request, Response } from 'express';
import { ReportService } from '../services/report.service';
import { ResponseUtil } from '../utils/response';
import { asyncHandler } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';
import { config } from '../config/env';

export class ReportController {
  /**
   * Get system-wide statistics (admin-level)
   */
  static getSystemStats = asyncHandler(
    async (_req: Request, res: Response) => {
      const stats = await ReportService.getSystemStats();
      ResponseUtil.success(res, stats, 'System statistics retrieved successfully');
    }
  );

  /**
   * Get date range report
   */
  static getDateRangeReport = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const { startDate, endDate } = req.query;
      const userPhone = req.user?.phoneNumber;

      if (!startDate || !endDate) {
        ResponseUtil.error(
          res,
          'Start date and end date are required',
          400
        );
        return;
      }

      const start = new Date(startDate as string);
      const end = new Date(endDate as string);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        ResponseUtil.error(res, 'Invalid date format', 400);
        return;
      }

      if (start > end) {
        ResponseUtil.error(
          res,
          'Start date must be before end date',
          400
        );
        return;
      }

      const report = await ReportService.getDateRangeReport(
        start,
        end,
        userPhone
      );

      ResponseUtil.success(res, report, 'Date range report retrieved successfully');
    }
  );

  /**
   * Get user-specific report
   */
  static getUserReport = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const userPhone = req.user!.phoneNumber;
      const report = await ReportService.getUserReport(userPhone);
      ResponseUtil.success(res, report, 'User report retrieved successfully');
    }
  );

  /**
   * Export scans to CSV
   */
  static exportScansToCsv = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const userPhone = req.user!.phoneNumber;

      const filters = {
        loggedInPhone: userPhone,
        scannedPhone: req.query.scannedPhone as string | undefined,
        startDate: req.query.startDate
          ? new Date(req.query.startDate as string)
          : undefined,
        endDate: req.query.endDate
          ? new Date(req.query.endDate as string)
          : undefined,
        limit: parseInt(req.query.limit as string) || config.pagination.maxLimit,
        offset: parseInt(req.query.offset as string) || config.pagination.defaultOffset,
      };

      const csv = await ReportService.exportScansToCsv(filters);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="scans-export-${Date.now()}.csv"`
      );
      res.send(csv);
    }
  );
}

