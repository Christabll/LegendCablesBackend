"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_model_1 = require("../models/User.model");
const error_middleware_1 = require("../middleware/error.middleware");
const env_1 = require("../config/env");
class AuthService {
    // Generate JWT token
    static generateToken(user) {
        // @ts-expect-error - TypeScript false positive with jwt.sign overloads
        return jsonwebtoken_1.default.sign({
            id: user.id,
            phoneNumber: user.phone_number,
        }, env_1.config.jwt.secret, {
            expiresIn: env_1.config.jwt.expiresIn,
        });
    }
    // Generate refresh token
    static generateRefreshToken(user) {
        // @ts-expect-error - TypeScript false positive with jwt.sign overloads
        return jsonwebtoken_1.default.sign({ id: user.id }, env_1.config.jwt.refreshSecret, {
            expiresIn: env_1.config.jwt.refreshExpiresIn,
        });
    }
    // Login or create user
    static async loginOrCreate(phoneNumber) {
        // Find or create user
        let user = await User_model_1.UserModel.findByPhoneNumber(phoneNumber);
        if (!user) {
            user = await User_model_1.UserModel.create({ phoneNumber });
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
    static verifyToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, env_1.config.jwt.secret);
        }
        catch (error) {
            throw new error_middleware_1.AppError('Invalid or expired token', 401);
        }
    }
    // Refresh access token
    static async refreshAccessToken(refreshToken) {
        try {
            const decoded = jsonwebtoken_1.default.verify(refreshToken, env_1.config.jwt.refreshSecret);
            const user = await User_model_1.UserModel.findById(decoded.id);
            if (!user) {
                throw new error_middleware_1.AppError('User not found', 404);
            }
            return this.generateToken(user);
        }
        catch (error) {
            throw new error_middleware_1.AppError('Invalid refresh token', 401);
        }
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=auth.service.js.map