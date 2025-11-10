"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = void 0;
const database_1 = require("../config/database");
const env_1 = require("../config/env");
class UserModel {
    static async create(data) {
        // Check if user exists
        const existing = await this.findByPhoneNumber(data.phoneNumber);
        if (existing) {
            // Update timestamp
            (0, database_1.execute)('UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE phone_number = ?', [data.phoneNumber]);
            return existing;
        }
        // Insert new user
        const sql = 'INSERT INTO users (phone_number) VALUES (?)';
        (0, database_1.execute)(sql, [data.phoneNumber]);
        // Fetch the created user
        const newUser = await this.findByPhoneNumber(data.phoneNumber);
        if (!newUser) {
            throw new Error('Failed to create user');
        }
        return newUser;
    }
    static async findByPhoneNumber(phoneNumber) {
        const sql = 'SELECT * FROM users WHERE phone_number = ?';
        const result = (0, database_1.get)(sql, [phoneNumber]);
        return result || null;
    }
    static async findById(id) {
        const sql = 'SELECT * FROM users WHERE id = ?';
        const result = (0, database_1.get)(sql, [id]);
        return result || null;
    }
    static async getAll(limit = env_1.config.pagination.defaultLimit, offset = env_1.config.pagination.defaultOffset) {
        const sql = 'SELECT * FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?';
        const results = (0, database_1.query)(sql, [limit, offset]);
        return results;
    }
    static async delete(id) {
        const sql = 'DELETE FROM users WHERE id = ?';
        const result = (0, database_1.execute)(sql, [id]);
        return result.changes > 0;
    }
}
exports.UserModel = UserModel;
//# sourceMappingURL=User.model.js.map