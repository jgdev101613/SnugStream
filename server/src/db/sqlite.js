/**
 * db/sqlite.js: opens the SQLite file and creates the schema.
 *
 * Schema (see docs/ARCHITECTURE.md):
 *   users, profile_data, requests, settings, media → "document" tables: id + JSON text
 *   logs                                           → real columns (fast paging/filtering)
 * To add a new table: add it here, load/save it in store.js, expose it in admin.js.
 */
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { DATA_DIR, DB_PATH } from '../config.js';

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const sqlite = new Database(DB_PATH);
sqlite.pragma('journal_mode = WAL'); // readers don't block the writer; safe + fast
sqlite.pragma('synchronous = NORMAL');
sqlite.pragma('foreign_keys = ON');

export const DOC_TABLES = ['users', 'profile_data', 'requests', 'settings', 'media'];
for (const t of DOC_TABLES) sqlite.exec(`CREATE TABLE IF NOT EXISTS ${t} (id TEXT PRIMARY KEY, data TEXT NOT NULL)`);

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    t INTEGER NOT NULL, type TEXT NOT NULL,
    who TEXT, profile TEXT, detail TEXT, ip TEXT, ua TEXT
  );
  CREATE INDEX IF NOT EXISTS logs_t ON logs (t DESC);
  CREATE INDEX IF NOT EXISTS logs_type_t ON logs (type, t DESC);
`);
