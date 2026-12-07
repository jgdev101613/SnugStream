/**
 * config.js: the ONLY place that reads environment variables and defines paths.
 * Change defaults here; document new variables in server/.env.example.
 */
import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';

/** server/ directory (this file lives in server/src). */
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data');
export const DB_PATH = process.env.DB_PATH ? path.resolve(process.env.DB_PATH) : path.join(DATA_DIR, 'snugstream.db');
export const BACKUP_DIR = path.join(DATA_DIR, 'backups');
/** Built client (client/dist); served by Express in production. */
export const CLIENT_DIST = path.resolve(ROOT, '../client/dist');

export const env = {
  TMDB_KEY: process.env.TMDB_KEY || '',
  OS_KEY: process.env.OS_KEY || '',
  ADMIN_USER: process.env.ADMIN_USER || '',
  ADMIN_PASS: process.env.ADMIN_PASS || '',
  PORT: Number(process.env.PORT) || 4000,
  HOST: process.env.HOST || '0.0.0.0',
  VAAPI_DEVICE: process.env.VAAPI_DEVICE || '/dev/dri/renderD128',
};
