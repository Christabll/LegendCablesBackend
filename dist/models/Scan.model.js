"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScanModel = void 0;
const database_1 = require("../config/database");
const env_1 = require("../config/env");
class ScanModel {
    static async create(data) {
        const sql = `
      INSERT INTO scans (logged_in_phone, scanned_phone) 
      VALUES (?, ?)
    `;
        const result = (0, database_1.execute)(sql, [data.loggedInPhone, data.scannedPhone]);
        // Fetch the created scan
        const scan = await this.findById(result.lastInsertRowid);
        if (!scan) {
            throw new Error('Failed to create scan');
        }
        return scan;
    }
    static async findById(id) {
        const sql = 'SELECT * FROM scans WHERE id = ?';
        const result = (0, database_1.get)(sql, [id]);
        return result || null;
    }
    static async findByUser(phoneNumber, limit = env_1.config.pagination.defaultLimit, offset = env_1.config.pagination.defaultOffset) {
        const sql = `
      SELECT * FROM scans 
      WHERE logged_in_phone = ? 
      ORDER BY scanned_at DESC 
      LIMIT ? OFFSET ?
    `;
        const results = (0, database_1.query)(sql, [phoneNumber, limit, offset]);
        return results;
    }
    static async findWithFilters(filters) {
        let sql = 'SELECT * FROM scans WHERE 1=1';
        const params = [];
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
        const results = (0, database_1.query)(sql, params);
        return results;
    }
    static async countByUser(phoneNumber) {
        const sql = 'SELECT COUNT(*) as count FROM scans WHERE logged_in_phone = ?';
        const result = (0, database_1.get)(sql, [phoneNumber]);
        return result.count;
    }
    static async getStatsByUser(phoneNumber) {
        const sql = `
      SELECT 
        COUNT(*) as total_scans,
        COUNT(DISTINCT scanned_phone) as unique_phones,
        MIN(scanned_at) as first_scan,
        MAX(scanned_at) as last_scan
      FROM scans 
      WHERE logged_in_phone = ?
    `;
        const result = (0, database_1.get)(sql, [phoneNumber]);
        return result;
    }
    static async delete(id) {
        const sql = 'DELETE FROM scans WHERE id = ?';
        const result = (0, database_1.execute)(sql, [id]);
        return result.changes > 0;
    }
}
exports.ScanModel = ScanModel;
//# sourceMappingURL=Scan.model.js.map