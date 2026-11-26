import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serverRoot = path.resolve(__dirname, '..');
const dataDir = path.join(serverRoot, 'data');
const dbPath = path.join(dataDir, 'nextlevel.db');
const schemaPath = path.join(serverRoot, 'db', 'schema.sql');
const seedPath = path.join(serverRoot, 'db', 'seed.sql');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let dbInstance;

export function getDatabase() {
  if (!dbInstance) {
    dbInstance = new Database(dbPath);
    dbInstance.pragma('foreign_keys = ON');
    dbInstance.pragma('journal_mode = WAL');

    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
    dbInstance.exec(schemaSql);

    if (fs.existsSync(seedPath)) {
      const seedSql = fs.readFileSync(seedPath, 'utf-8');
      dbInstance.exec(seedSql);
    }
  }

  return dbInstance;
}