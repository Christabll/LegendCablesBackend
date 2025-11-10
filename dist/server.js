"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const app_1 = require("./app");
const logger_1 = require("./utils/logger");
const database_1 = require("./config/database");
const env_1 = require("./config/env");
// Load environment variables
dotenv_1.default.config();
// Connect to database and start server
const startServer = async () => {
    try {
        // Connect to SQLite database
        await (0, database_1.connectDatabase)();
        logger_1.logger.info('✅ Database connected successfully');
        // Start Express server
        app_1.app.listen(env_1.config.server.port, () => {
            logger_1.logger.info(`🚀 Server running on port ${env_1.config.server.port}`);
            logger_1.logger.info(`📍 Environment: ${env_1.config.server.nodeEnv}`);
            logger_1.logger.info(`🔗 API: ${env_1.config.server.baseUrl}${env_1.config.server.apiPrefix}`);
        });
    }
    catch (error) {
        logger_1.logger.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};
// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    logger_1.logger.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
    logger_1.logger.error(error.name, error.message);
    process.exit(1);
});
// Handle unhandled promise rejections
process.on('unhandledRejection', (reason) => {
    logger_1.logger.error('UNHANDLED REJECTION! 💥 Shutting down...');
    logger_1.logger.error(reason.name, reason.message);
    process.exit(1);
});
// Graceful shutdown
process.on('SIGTERM', () => {
    logger_1.logger.info('👋 SIGTERM received. Shutting down gracefully...');
    (0, database_1.closeDatabase)();
    process.exit(0);
});
process.on('SIGINT', () => {
    logger_1.logger.info('👋 SIGINT received. Shutting down gracefully...');
    (0, database_1.closeDatabase)();
    process.exit(0);
});
// Start the server
startServer();
//# sourceMappingURL=server.js.map