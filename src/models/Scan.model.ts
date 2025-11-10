import { query, execute, get } from '../config/database';
import { config } from '../config/env';

export interface Scan {
  id: number;
  logged_in_phone: string;
  scanned_phone: string;
  scanned_at: Date;
}

export interface CreateScanDto {
  loggedInPhone: string;
  scannedPhone: string;
}

export interface ScanFilters {
  loggedInPhone?: string;
  scannedPhone?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}

export class ScanModel {
  static async create(data: CreateScanDto): Promise<Scan> {
    const sql = `
      INSERT INTO scans (logged_in_phone, scanned_phone) 
      VALUES (?, ?)
    `;
    
    const result = execute(sql, [data.loggedInPhone, data.scannedPhone]);
    
    // Fetch the created scan
    const scan = await this.findById(result.lastInsertRowid);
    if (!scan) {
      throw new Error('Failed to create scan');
    }
    return scan;
  }

  static async findById(id: number): Promise<Scan | null> {
    const sql = 'SELECT * FROM scans WHERE id = ?';
    const result = get<Scan>(sql, [id]);
    return result || null;
  }

  static async findByUser(
    phoneNumber: string,
    limit = config.pagination.defaultLimit,
    offset = config.pagination.defaultOffset
  ): Promise<Scan[]> {
    const sql = `
      SELECT * FROM scans 
      WHERE logged_in_phone = ? 
      ORDER BY scanned_at DESC 
      LIMIT ? OFFSET ?
    `;
    const results = query<Scan>(sql, [phoneNumber, limit, offset]);
    return results;
  }

  static async findWithFilters(filters: ScanFilters): Promise<Scan[]> {
    let sql = 'SELECT * FROM scans WHERE 1=1';
    const params: (string | Date | number)[] = [];

    if (filters.loggedInPhone) {
      sql += ' AND logged_in_phone = ?';
      params.push(filters.loggedInPhone);
    }

    if (filters.scannedPhone) {
      sql += ' AND scanned_phone = ?';
      params.push(filters.scannedPhone);
    }

    if (filters.startDate) {
      sql += ' AND scanned_at >= ?';
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      sql += ' AND scanned_at <= ?';
      params.push(filters.endDate);
    }

    sql += ' ORDER BY scanned_at DESC';

    if (filters.limit) {
      sql += ' LIMIT ?';
      params.push(filters.limit);
    }

    if (filters.offset) {
      sql += ' OFFSET ?';
      params.push(filters.offset);
    }

    const results = query<Scan>(sql, params);
    return results;
  }

  static async countByUser(phoneNumber: string): Promise<number> {
    const sql = 'SELECT COUNT(*) as count FROM scans WHERE logged_in_phone = ?';
    const result = get<{ count: number }>(sql, [phoneNumber]);
    return result?.count || 0;
  }

  static async getStatsByUser(phoneNumber: string): Promise<{
    total_scans: number;
    unique_phones: number;
    first_scan: string | null;
    last_scan: string | null;
  }> {
    const sql = `
      SELECT 
        COUNT(*) as total_scans,
        COUNT(DISTINCT scanned_phone) as unique_phones,
        MIN(scanned_at) as first_scan,
        MAX(scanned_at) as last_scan
      FROM scans 
      WHERE logged_in_phone = ?
    `;
    const result = get<{
      total_scans: number;
      unique_phones: number;
      first_scan: string | null;
      last_scan: string | null;
    }>(sql, [phoneNumber]);
    if (!result) {
      return {
        total_scans: 0,
        unique_phones: 0,
        first_scan: null,
        last_scan: null,
      };
    }
    return result;
  }

  static async delete(id: number): Promise<boolean> {
    const sql = 'DELETE FROM scans WHERE id = ?';
    const result = execute(sql, [id]);
    return result.changes > 0;
  }
}