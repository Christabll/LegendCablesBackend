import Database, { type Database as DatabaseType } from 'better-sqlite3';
import { logger } from '../utils/logger';
import { config } from './env';
import * as fs from 'fs';
import * as path from 'path';

// Database file path
const dbPath = path.join(process.cwd(), config.database.path || 'data', 'legend_cables.db');
const dbDir = path.dirname(dbPath);

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Create SQLite database connection
const db: DatabaseType = new Database(dbPath, {
  verbose: process.env.NODE_ENV === 'development' ? logger.debug.bind(logger) : undefined,
});

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Test database connection
export const connectDatabase = async (): Promise<void> => {
  try {
    // Test query (SQLite uses single quotes for strings, or no quotes for functions)
    const result = db.prepare("SELECT datetime('now') as now").get() as { now: string };
    logger.info(`✅ SQLite database connected at ${result.now}`);
    logger.info(`📁 Database file: ${dbPath}`);
    
    // Run migrations
    await runMigrations();
  } catch (error) {
    logger.error('Database connection failed:', error);
    throw error;
  }
};

// Run database migrations
const runMigrations = async (): Promise<void> => {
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
      logger.warn('Migrations directory not found');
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
        logger.debug(`Migration ${migrationName} already executed, skipping`);
        continue;
      }

      // Read and execute migration
      const migrationPath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(migrationPath, 'utf-8');
      
      logger.info(`Running migration: ${migrationName}`);
      db.exec(sql);
      
      // Record migration
      db.prepare('INSERT INTO migrations (name) VALUES (?)').run(migrationName);
      logger.info(`✅ Migration ${migrationName} completed`);
    }

    logger.info('✅ All migrations completed');
  } catch (error) {
    logger.error('Migration error:', error);
    throw error;
  }
};

// Query helper function (synchronous for SQLite)
export const query = <T = unknown>(sql: string, params?: unknown[]): T[] => {
  const start = Date.now();
  try {
    const stmt = db.prepare(sql);
    const results = params ? stmt.all(...params) : stmt.all();
    const duration = Date.now() - start;
    logger.debug('Executed query', { sql, duration });
    return results as T[];
  } catch (error) {
    logger.error('Query error:', { sql, error });
    throw error;
  }
};

// Execute helper (for INSERT, UPDATE, DELETE)
export const execute = (sql: string, params?: unknown[]): { lastInsertRowid: number; changes: number } => {
  const start = Date.now();
  try {
    const stmt = db.prepare(sql);
    const result = params ? stmt.run(...params) : stmt.run();
    const duration = Date.now() - start;
    logger.debug('Executed query', { sql, duration });
    return {
      lastInsertRowid: Number(result.lastInsertRowid),
      changes: result.changes,
    };
  } catch (error) {
    logger.error('Execute error:', { sql, error });
    throw error;
  }
};

// Get a single row
export const get = <T = unknown>(sql: string, params?: unknown[]): T | undefined => {
  const start = Date.now();
  try {
    const stmt = db.prepare(sql);
    const result = params ? stmt.get(...params) : stmt.get();
    const duration = Date.now() - start;
    logger.debug('Executed query', { sql, duration });
    return result as T | undefined;
  } catch (error) {
    logger.error('Query error:', { sql, error });
    throw error;
  }
};

// Close database connection
export const closeDatabase = (): void => {
  try {
    db.close();
    logger.info('Database connection closed');
  } catch (error) {
    logger.error('Error closing database:', error);
  }
};
