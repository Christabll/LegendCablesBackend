"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authLimiter = exports.apiLimiter = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const logger_1 = require("../utils/logger");
const env_1 = require("../config/env");
// General API rate limiter
exports.apiLimiter = (0, express_rate_limit_1.default)({
    windowMs: env_1.config.rateLimit.apiWindowMs,
    max: env_1.config.rateLimit.apiMax,
    message: {
        success: false,
        message: 'Too many requests from this IP, please try again later.',
        timestamp: new Date().toISOString(),
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    handler: (req, res) => {
        logger_1.logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
        res.status(429).json({
            success: false,
            message: 'Too many requests from this IP, please try again later.',
            timestamp: new Date().toISOString(),
        });
    },
});
// Stricter rate limiter for authentication endpoints
exports.authLimiter = (0, express_rate_limit_1.default)({
    windowMs: env_1.config.rateLimit.authWindowMs,
    max: env_1.config.rateLimit.authMax,
    message: {
        success: false,
        message: 'Too many authentication attempts, please try again later.',
        timestamp: new Date().toISOString(),
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger_1.logger.warn(`Auth rate limit exceeded for IP: ${req.ip}`);
        res.status(429).json({
            success: false,
            message: 'Too many authentication attempts, please try again later.',
            timestamp: new Date().toISOString(),
        });
    },
    skipSuccessfulRequests: false, // Count all requests, not just failed ones
});
//# sourceMappingURL=rateLimiter.middleware.js.map