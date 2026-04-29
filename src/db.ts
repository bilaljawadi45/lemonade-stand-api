// DRIFT (intentional): docs say PostgreSQL via `pg`, but we use SQLite.
import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';

let _db: Database | null = null;

export async function getDb(): Promise<Database> {
  if (_db) return _db;
  _db = await open({
    filename: './lemonade.db',
    driver: sqlite3.Database,
  });
  await _db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      items TEXT NOT NULL,
      total REAL NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
  return _db;
}
