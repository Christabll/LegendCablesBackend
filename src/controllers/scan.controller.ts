import { Response } from 'express';
import * as QRCode from 'qrcode';
import { ScanService } from '../services/scan.service';
import { ResponseUtil } from '../utils/response';
import { asyncHandler } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';
import { config } from '../config/env';

export class ScanController {
  // Record a new scan
  static recordScan = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const { scannedPhone } = req.body;
      const loggedInPhone = req.user!.phoneNumber;

      const scan = await ScanService.recordScan({
        loggedInPhone,
        scannedPhone,
      });

      ResponseUtil.created(
        res,
        {
          id: scan.id,
          loggedInPhone: scan.logged_in_phone,
          scannedPhone: scan.scanned_phone,
          scannedAt: scan.scanned_at,
        },
        'Scan recorded successfully'
      );
    }
  );

  // Get user's scan history
  static getUserScans = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const loggedInPhone = req.user!.phoneNumber;
      const limit = parseInt(req.query.limit as string) || config.pagination.defaultLimit;
      const offset = parseInt(req.query.offset as string) || config.pagination.defaultOffset;

      const result = await ScanService.getUserScans(loggedInPhone, limit, offset);

      ResponseUtil.success(res, result, 'Scans retrieved successfully');
    }
  );

  // Get specific scan by ID
  static getScanById = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const scanId = parseInt(req.params.id);
      const userPhone = req.user!.phoneNumber;

      const scan = await ScanService.getScanById(scanId, userPhone);

      ResponseUtil.success(res, scan, 'Scan retrieved successfully');
    }
  );

  // Generate QR code for user's phone number
  static generateQRCode = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const userPhone = req.user!.phoneNumber;

      try {
        // Generate QR code as data URL (base64 image)
        const qrCodeDataUrl = await QRCode.toDataURL(userPhone, {
          errorCorrectionLevel: config.qrCode.errorCorrectionLevel,
          type: 'image/png',
          width: config.qrCode.width,
          margin: config.qrCode.margin,
        });

        // Return QR code image data
        ResponseUtil.success(
          res,
          {
            qrCode: qrCodeDataUrl,
            phoneNumber: userPhone,
            message: 'Scan this QR code with a phone camera to record a scan',
          },
          'QR code generated successfully'
        );
      } catch (error) {
        ResponseUtil.error(res, 'Failed to generate QR code', 500);
      }
    }
  );

  // Get user statistics
  static getUserStats = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const loggedInPhone = req.user!.phoneNumber;

      const stats = await ScanService.getUserStats(loggedInPhone);

      ResponseUtil.success(res, stats, 'Statistics retrieved successfully');
    }
  );

  // Get scans with filters (for reports)
  static getScansWithFilters = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const loggedInPhone = req.user!.phoneNumber;
      
      const filters = {
        loggedInPhone,
        scannedPhone: req.query.scannedPhone as string,
        startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
        endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
        limit: parseInt(req.query.limit as string) || config.pagination.defaultLimit,
        offset: parseInt(req.query.offset as string) || config.pagination.defaultOffset,
      };

      const scans = await ScanService.getScansWithFilters(filters);

      ResponseUtil.success(res, scans, 'Filtered scans retrieved successfully');
    }
  );

  // Delete scan
  static deleteScan = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const scanId = parseInt(req.params.id);
      const userPhone = req.user!.phoneNumber;

      await ScanService.deleteScan(scanId, userPhone);

      ResponseUtil.success(res, null, 'Scan deleted successfully');
    }
  );
}