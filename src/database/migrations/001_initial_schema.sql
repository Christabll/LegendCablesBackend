-- SQLite Migration: Initial Schema
-- Creates users and scans tables

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone_number TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create index on phone_number for faster lookups
CREATE INDEX IF NOT EXISTS idx_phone_number ON users(phone_number);

-- Create scans table
CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    logged_in_phone TEXT NOT NULL,
    scanned_phone TEXT NOT NULL,
    scanned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (logged_in_phone) REFERENCES users(phone_number) ON DELETE CASCADE
);

-- Create indexes for scans table
CREATE INDEX IF NOT EXISTS idx_logged_in_phone ON scans(logged_in_phone);
CREATE INDEX IF NOT EXISTS idx_scanned_phone ON scans(scanned_phone);
CREATE INDEX IF NOT EXISTS idx_scanned_at ON scans(scanned_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_date ON scans(logged_in_phone, scanned_at DESC);
