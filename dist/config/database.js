"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.closeDatabase = exports.get = exports.execute = exports.query = exports.connectDatabase = void 0;
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const logger_1 = require("../utils/logger");
const env_1 = require("./env");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
// Database file path
const dbPath = path.join(process.cwd(), env_1.config.database.path || 'data', 'legend_cables.db');
const dbDir = path.dirname(dbPath);
// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}
// Create SQLite database connection
const db = new better_sqlite3_1.default(dbPath, {
    verbose: process.env.NODE_ENV === 'development' ? logger_1.logger.debug.bind(logger_1.logger) : undefined,
});
// Enable foreign keys
db.pragma('foreign_keys = ON');
// Test database connection
const connectDatabase = async () => {
    try {
        // Test query (SQLite uses single quotes for strings, or no quotes for functions)
        const result = db.prepare("SELECT datetime('now') as now").get();
        logger_1.logger.info(`✅ SQLite database connected at ${result.now}`);
        logger_1.logger.info(`📁 Database file: ${dbPath}`);
        // Run migrations
        await runMigrations();
    }
    catch (error) {
        logger_1.logger.error('Database connection failed:', error);
        throw error;
    }
};
exports.connectDatabase = connectDatabase;
// Run database migrations
const runMigrations = async () => {
    try {
        // Create migrations table to track which migrations have run
        db.exec(`
      CREATE TABLE IF NOT EXISTS migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        executed_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
        // Get list of migration files
        const migrationsDir = path.join(process.cwd(), 'src', 'database', 'migrations');
        if (!fs.existsSync(migrationsDir)) {
            logger_1.logger.warn('Migrations directory not found');
            return;
        }
        const migrationFiles = fs.readdirSync(migrationsDir)
            .filter(file => file.endsWith('.sql'))
            .sort();
        // Run each migration
        for (const file of migrationFiles) {
            const migrationName = file;
            // Check if migration already ran
            const executed = db.prepare('SELECT name FROM migrations WHERE name = ?').get(migrationName);
            if (executed) {
                logger_1.logger.debug(`Migration ${migrationName} already executed, skipping`);
                continue;
            }
            // Read and execute migration
            const migrationPath = path.join(migrationsDir, file);
            const sql = fs.readFileSync(migrationPath, 'utf-8');
            logger_1.logger.info(`Running migration: ${migrationName}`);
            db.exec(sql);
            // Record migration
            db.prepare('INSERT INTO migrations (name) VALUES (?)').run(migrationName);
            logger_1.logger.info(`✅ Migration ${migrationName} completed`);
        }
        logger_1.logger.info('✅ All migrations completed');
    }
    catch (error) {
        logger_1.logger.error('Migration error:', error);
        throw error;
    }
};
// Query helper function (synchronous for SQLite)
const query = (sql, params) => {
    const start = Date.now();
    try {
        const stmt = db.prepare(sql);
        const results = params ? stmt.all(...params) : stmt.all();
        const duration = Date.now() - start;
        logger_1.logger.debug('Executed query', { sql, duration });
        return results;
    }
    catch (error) {
        logger_1.logger.error('Query error:', { sql, error });
        throw error;
    }
};
exports.query = query;
// Execute helper (for INSERT, UPDATE, DELETE)
const execute = (sql, params) => {
    const start = Date.now();
    try {
        const stmt = db.prepare(sql);
        const result = params ? stmt.run(...params) : stmt.run();
        const duration = Date.now() - start;
        logger_1.logger.debug('Executed query', { sql, duration });
        return {
            lastInsertRowid: Number(result.lastInsertRowid),
            changes: result.changes,
        };
    }
    catch (error) {
        logger_1.logger.error('Execute error:', { sql, error });
        throw error;
    }
};
exports.execute = execute;
// Get a single row
const get = (sql, params) => {
    const start = Date.now();
    try {
        const stmt = db.prepare(sql);
        const result = params ? stmt.get(...params) : stmt.get();
        const duration = Date.now() - start;
        logger_1.logger.debug('Executed query', { sql, duration });
        return result;
    }
    catch (error) {
        logger_1.logger.error('Query error:', { sql, error });
        throw error;
    }
};
exports.get = get;
// Close database connection
const closeDatabase = () => {
    try {
        db.close();
        logger_1.logger.info('Database connection closed');
    }
    catch (error) {
        logger_1.logger.error('Error closing database:', error);
    }
};
exports.closeDatabase = closeDatabase;
//# sourceMappingURL=database.js.map