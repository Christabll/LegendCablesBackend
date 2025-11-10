"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const getPort = () => parseInt(process.env.PORT || '5000', 10);
exports.config = {
    // Server configuration
    server: {
        port: getPort(),
        nodeEnv: process.env.NODE_ENV || 'development',
        apiPrefix: process.env.API_PREFIX || '/api/v1',
        baseUrl: process.env.BASE_URL || `http://localhost:${getPort()}`,
    },
    // Database configuration (SQLite)
    database: {
        path: process.env.DB_PATH || 'data', // Directory where database file is stored
    },
    // JWT configuration
    jwt: {
        secret: process.env.JWT_SECRET || '',
        refreshSecret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || '',
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
    },
    // CORS configuration
    cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
        credentials: true,
    },
    // Rate limiting configuration
    rateLimit: {
        apiWindowMs: parseInt(process.env.RATE_LIMIT_API_WINDOW_MS || '900000', 10), // 15 minutes default
        apiMax: parseInt(process.env.RATE_LIMIT_API_MAX || '100', 10),
        authWindowMs: parseInt(process.env.RATE_LIMIT_AUTH_WINDOW_MS || '900000', 10), // 15 minutes default
        authMax: parseInt(process.env.RATE_LIMIT_AUTH_MAX || '5', 10),
    },
    // Pagination defaults
    pagination: {
        defaultLimit: parseInt(process.env.PAGINATION_DEFAULT_LIMIT || '50', 10),
        maxLimit: parseInt(process.env.PAGINATION_MAX_LIMIT || '1000', 10),
        defaultOffset: parseInt(process.env.PAGINATION_DEFAULT_OFFSET || '0', 10),
    },
    // Report configuration
    reports: {
        topItemsLimit: parseInt(process.env.REPORTS_TOP_ITEMS_LIMIT || '10', 10),
        defaultRecentScansLimit: parseInt(process.env.REPORTS_DEFAULT_RECENT_SCANS || '10', 10),
        defaultUserScansLimit: parseInt(process.env.REPORTS_DEFAULT_USER_SCANS || '100', 10),
    },
    // Logger configuration
    logger: {
        level: process.env.LOG_LEVEL || 'info',
        serviceName: process.env.LOG_SERVICE_NAME || 'api',
    },
};
// Validate required environment variables
if (!exports.config.jwt.secret) {
    throw new Error('JWT_SECRET environment variable is required');
}
//# sourceMappingURL=env.js.map