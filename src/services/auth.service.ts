import jwt from 'jsonwebtoken';
import { UserModel, User } from '../models/User.model';
import { AppError } from '../middleware/error.middleware';
import { config } from '../config/env';

export interface LoginResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

export class AuthService {
  // Generate JWT token
  static generateToken(user: User): string {
    // @ts-expect-error - TypeScript false positive with jwt.sign overloads
    return jwt.sign(
      {
        id: user.id,
        phoneNumber: user.phone_number,
      },
      config.jwt.secret,
      {
        expiresIn: config.jwt.expiresIn,
      }
    );
  }

  // Generate refresh token
  static generateRefreshToken(user: User): string {
    // @ts-expect-error - TypeScript false positive with jwt.sign overloads
    return jwt.sign(
      { id: user.id },
      config.jwt.refreshSecret,
      {
        expiresIn: config.jwt.refreshExpiresIn,
      }
    );
  }

  // Login or create user
  static async loginOrCreate(phoneNumber: string): Promise<LoginResponse> {
    // Find or create user
    let user = await UserModel.findByPhoneNumber(phoneNumber);
    
    if (!user) {
      user = await UserModel.create({ phoneNumber });
    }

    // Generate tokens
    const token = this.generateToken(user);
    const refreshToken = this.generateRefreshToken(user);

    return {
      user,
      token,
      refreshToken,
    };
  }

  // Verify token
  static verifyToken(token: string): { id: number; phoneNumber: string } {
    try {
      return jwt.verify(token, config.jwt.secret) as {
        id: number;
        phoneNumber: string;
      };
    } catch (error) {
      throw new AppError('Invalid or expired token', 401);
    }
  }

  // Refresh access token
  static async refreshAccessToken(refreshToken: string): Promise<string> {
    try {
      const decoded = jwt.verify(
        refreshToken,
        config.jwt.refreshSecret
      ) as { id: number };

      const user = await UserModel.findById(decoded.id);
      
      if (!user) {
        throw new AppError('User not found', 404);
      }

      return this.generateToken(user);
    } catch (error) {
      throw new AppError('Invalid refresh token', 401);
    }
  }
}