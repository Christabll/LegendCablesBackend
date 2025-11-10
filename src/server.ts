import dotenv from 'dotenv';
import { app } from './app';
import { logger } from './utils/logger';
import { connectDatabase, closeDatabase } from './config/database';
import { config } from './config/env';

// Load environment variables
dotenv.config();

// Connect to database and start server
const startServer = async () => {
  try {
    // Connect to SQLite database
    await connectDatabase();
    logger.info('✅ Database connected successfully');

    // Start Express server
    app.listen(config.server.port, () => {
      logger.info(`🚀 Server running on port ${config.server.port}`);
      logger.info(`📍 Environment: ${config.server.nodeEnv}`);
      logger.info(`🔗 API: ${config.server.baseUrl}${config.server.apiPrefix}`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  logger.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  logger.error(error.name, error.message);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: Error) => {
  logger.error('UNHANDLED REJECTION! 💥 Shutting down...');
  logger.error(reason.name, reason.message);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('👋 SIGTERM received. Shutting down gracefully...');
  closeDatabase();
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('👋 SIGINT received. Shutting down gracefully...');
  closeDatabase();
  process.exit(0);
});

// Start the server
startServer();