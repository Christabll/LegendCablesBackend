import { query, execute, get } from '../config/database';
import { config } from '../config/env';

export interface User {
  id: number;
  phone_number: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserDto {
  phoneNumber: string;
}

export class UserModel {
  static async create(data: CreateUserDto): Promise<User> {
    // Check if user exists
    const existing = await this.findByPhoneNumber(data.phoneNumber);
    
    if (existing) {
      // Update timestamp
      execute(
        'UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE phone_number = ?',
        [data.phoneNumber]
      );
      return existing;
    }
    
    // Insert new user
    const sql = 'INSERT INTO users (phone_number) VALUES (?)';
    execute(sql, [data.phoneNumber]);
    
    // Fetch the created user
    const newUser = await this.findByPhoneNumber(data.phoneNumber);
    if (!newUser) {
      throw new Error('Failed to create user');
    }
    return newUser;
  }

  static async findByPhoneNumber(phoneNumber: string): Promise<User | null> {
    const sql = 'SELECT * FROM users WHERE phone_number = ?';
    const result = get<User>(sql, [phoneNumber]);
    return result || null;
  }

  static async findById(id: number): Promise<User | null> {
    const sql = 'SELECT * FROM users WHERE id = ?';
    const result = get<User>(sql, [id]);
    return result || null;
  }

  static async getAll(limit = config.pagination.defaultLimit, offset = config.pagination.defaultOffset): Promise<User[]> {
    const sql = 'SELECT * FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?';
    const results = query<User>(sql, [limit, offset]);
    return results;
  }

  static async delete(id: number): Promise<boolean> {
    const sql = 'DELETE FROM users WHERE id = ?';
    const result = execute(sql, [id]);
    return result.changes > 0;
  }
}