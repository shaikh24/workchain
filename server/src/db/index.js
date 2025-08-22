
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'workchain.db');
const exists = fs.existsSync(dbPath);

const db = new Database(dbPath);

if (!exists) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT
    );
    CREATE TABLE IF NOT EXISTS payments_u2a (
      id TEXT PRIMARY KEY,
      uid TEXT,
      amount REAL,
      memo TEXT,
      txid TEXT,
      status TEXT,
      created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS payouts_a2u (
      id TEXT PRIMARY KEY,
      uid TEXT,
      amount REAL,
      memo TEXT,
      txid TEXT,
      status TEXT,
      created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS escrows (
      id TEXT PRIMARY KEY,
      job_id TEXT,
      client_uid TEXT,
      freelancer_uid TEXT,
      amount REAL,
      status TEXT,
      created_at TEXT
    );
  `);
}

export default db;
