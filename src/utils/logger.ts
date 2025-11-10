import winston from 'winston';
import { config } from '../config/env';
import * as fs from 'fs';
import * as path from 'path';

// Ensure log directory exists
const logDir = config.logger.logDir;
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const logger = winston.createLogger({
  level: config.logger.level,
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: config.logger.serviceName },
  transports: [
    // Write all logs with level 'error' to error.log
    new winston.transports.File({ filename: path.join(logDir, 'error.log'), level: 'error' }),
    // Write all logs to combined.log
    new winston.transports.File({ filename: path.join(logDir, 'combined.log') }),
  ],
});

// If not in production, log to console with colors
if (config.server.nodeEnv !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    })
  );
}

export { logger };