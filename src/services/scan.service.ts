import { ScanModel, CreateScanDto, ScanFilters, Scan } from '../models/Scan.model';
import { UserModel } from '../models/User.model';
import { AppError } from '../middleware/error.middleware';
import { config } from '../config/env';

export class ScanService {
  // Record a new scan
  static async recordScan(data: CreateScanDto): Promise<Scan> {
    // Verify logged-in user exists
    const user = await UserModel.findByPhoneNumber(data.loggedInPhone);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Create scan record
    const scan = await ScanModel.create(data);
    return scan;
  }

  // Get user's scan history
  static async getUserScans(
    phoneNumber: string,
    limit = config.pagination.defaultLimit,
    offset = config.pagination.defaultOffset
  ): Promise<{
    scans: Scan[];
    total: number;
    limit: number;
    offset: number;
  }> {
    const scans = await ScanModel.findByUser(phoneNumber, limit, offset);
    const total = await ScanModel.countByUser(phoneNumber);

    return {
      scans,
      total,
      limit,
      offset,
    };
  }

  // Get scan by ID
  static async getScanById(id: number, userPhone: string): Promise<Scan> {
    const scan = await ScanModel.findById(id);

    if (!scan) {
      throw new AppError('Scan not found', 404);
    }

    // Verify the scan belongs to the user
    if (scan.logged_in_phone !== userPhone) {
      throw new AppError('Access denied', 403);
    }

    return scan;
  }

  // Get scans with filters
  static async getScansWithFilters(filters: ScanFilters): Promise<Scan[]> {
    return await ScanModel.findWithFilters(filters);
  }

  // Get user statistics
  static async getUserStats(phoneNumber: string): Promise<{
    totalScans: number;
    uniquePhones: number;
    firstScan: string | null;
    lastScan: string | null;
  }> {
    const stats = await ScanModel.getStatsByUser(phoneNumber);
    
    return {
      totalScans: typeof stats.total_scans === 'string' ? parseInt(stats.total_scans, 10) : stats.total_scans,
      uniquePhones: typeof stats.unique_phones === 'string' ? parseInt(stats.unique_phones, 10) : stats.unique_phones,
      firstScan: stats.first_scan,
      lastScan: stats.last_scan,
    };
  }

  // Delete scan
  static async deleteScan(id: number, userPhone: string): Promise<void> {
    // Verify scan exists and belongs to user (throws error if not)
    await this.getScanById(id, userPhone);
    
    const deleted = await ScanModel.delete(id);
    
    if (!deleted) {
      throw new AppError('Failed to delete scan', 500);
    }
  }
}