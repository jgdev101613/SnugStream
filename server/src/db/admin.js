/**
 * db/admin.js: what the Admin → Database page can do (read / write / delete rows, backup, export, optimize).
 *
 * Rows of the cached tables are read from and written to the in-memory `db` (the source of truth) and then
 * persisted by save(). The `logs` table is accessed with SQL. Secrets are masked when read and preserved when
 * the masked placeholder is written back.
 */
import fs from 'fs';
import path from 'path';
import { sqlite, DOC_TABLES } from './sqlite.js';
import { db, save, flush } from './store.js';
import { DB_PATH, BACKUP_DIR } from '../config.js';
import { invalidateMedia } from '../lib/mediaView.js';

export const TABLES = [...DOC_TABLES, 'logs'];
const MASK = '••••••••';

const upsertList = (arr, id, o) => { o.id = id; const i = arr.findIndex((x) => x.id === id); if (i < 0) arr.push(o); else arr[i] = o; };

const adapters = {
  users: {
    ids: () => db.users.map((u) => u.id),
    get: (id) => db.users.find((u) => u.id === id),
    set: (id, o) => upsertList(db.users, id, o),
    del: (id) => { db.users = db.users.filter((u) => u.id !== id); },
  },
  profile_data: {
    ids: () => Object.keys(db.prof),
    get: (id) => db.prof[id],
    set: (id, o) => { db.prof[id] = o; },
    del: (id) => { delete db.prof[id]; },
  },
  requests: {
    ids: () => db.reqs.map((r) => r.id),
    get: (id) => db.reqs.find((r) => r.id === id),
    set: (id, o) => upsertList(db.reqs, id, o),
    del: (id) => { db.reqs = db.reqs.filter((r) => r.id !== id); },
  },
  media: {
    ids: () => db.media.map((m) => m.id),
    get: (id) => db.media.find((m) => m.id === id),
    set: (id, o) => { upsertList(db.media, id, o); invalidateMedia(); },
    del: (id) => { db.media = db.media.filter((m) => m.id !== id); invalidateMedia(); },
  },
  settings: {
    ids: () => ['admin', 'public'],
    get: (id) => (id === 'admin' ? { secret: db.secret, cfg: db.cfg, libs: db.libs } : id === 'public' ? db.pub : undefined),
    set: (id, o) => {
      if (id === 'admin') {
        if (o.secret && o.secret !== MASK) db.secret = o.secret;
        db.cfg = { ...db.cfg, ...o.cfg };
        db.libs = o.libs ?? db.libs;
      } else if (id === 'public') db.pub = o;
      else throw new Error('Unknown settings document');
    },
    del: () => { throw new Error('Settings documents cannot be deleted'); },
  },
};

/** Hide secrets in anything sent to the browser. */
function mask(table, obj) {
  const o = JSON.parse(JSON.stringify(obj));
  if (table === 'users' && o.hash) o.hash = MASK;
  if (table === 'settings' && o.secret) o.secret = MASK;
  return o;
}

const preview = (o) => JSON.stringify(o).slice(0, 160);

export function listRows(table, { offset = 0, limit = 10, q = '' }) {
  if (table === 'logs') {
    const like = `%${q}%`;
    const where = q ? 'WHERE who LIKE ? OR type LIKE ? OR detail LIKE ? OR ip LIKE ?' : '';
    const args = q ? [like, like, like, like] : [];
    const total = sqlite.prepare(`SELECT COUNT(*) c FROM logs ${where}`).get(...args).c;
    const items = sqlite.prepare(`SELECT * FROM logs ${where} ORDER BY t DESC LIMIT ? OFFSET ?`).all(...args, limit, offset)
      .map((r) => ({ id: String(r.id), preview: preview(r) }));
    return { items, total, hasMore: offset + limit < total };
  }
  const a = adapters[table];
  const needle = q.toLowerCase();
  const all = a.ids().filter((id) => !needle || id.toLowerCase().includes(needle) || JSON.stringify(mask(table, a.get(id))).toLowerCase().includes(needle));
  return {
    items: all.slice(offset, offset + limit).map((id) => ({ id, preview: preview(mask(table, a.get(id))) })),
    total: all.length,
    hasMore: offset + limit < all.length,
  };
}

export function getRow(table, id) {
  if (table === 'logs') return sqlite.prepare('SELECT * FROM logs WHERE id = ?').get(id) || null;
  const o = adapters[table].get(id);
  return o === undefined ? null : mask(table, o);
}

/** Replace a row with `data`. Throws Error(message) on validation problems. */
export function putRow(table, id, data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Row must be a JSON object');
  if (table === 'logs') {
    const r = sqlite.prepare('UPDATE logs SET t=?, type=?, who=?, profile=?, detail=?, ip=?, ua=? WHERE id=?')
      .run(+data.t || Date.now(), String(data.type || 'note'), data.who || '', data.profile || '', data.detail || '', data.ip || '', data.ua || '', id);
    if (!r.changes) throw new Error('No such log row');
    return;
  }
  const a = adapters[table];
  const old = a.get(id);
  if (table === 'users') {
    if (!data.username || typeof data.username !== 'string') throw new Error('username is required');
    if (!['admin', 'user'].includes(data.role)) throw new Error('role must be "admin" or "user"');
    if (!Array.isArray(data.profiles) || !data.profiles.length) throw new Error('At least one profile is required');
    if (data.hash === MASK || data.hash === undefined) {
      if (!old) throw new Error('New users need a bcrypt "hash"');
      data.hash = old.hash;
    }
    if (old?.role === 'admin' && data.role !== 'admin' && db.users.filter((u) => u.role === 'admin').length < 2) throw new Error('Cannot demote the last admin');
  }
  if (table === 'profile_data') { data.lists ??= {}; data.pos ??= {}; }
  a.set(id, data);
  save();
}

export function deleteRow(table, id, actorId) {
  if (table === 'logs') { sqlite.prepare('DELETE FROM logs WHERE id = ?').run(id); return; }
  if (table === 'users') {
    if (id === actorId) throw new Error('You cannot delete your own account');
    const u = db.users.find((x) => x.id === id);
    if (u?.role === 'admin' && db.users.filter((x) => x.role === 'admin').length < 2) throw new Error('Cannot delete the last admin');
    u?.profiles.forEach((p) => delete db.prof[p.id]); // also remove their profile data
  }
  adapters[table].del(id);
  save();
}

/* ------------------------------ file-level operations ------------------------------ */

const fileSize = (f) => { try { return fs.statSync(f).size; } catch { return 0; } };

export function listBackups() {
  if (!fs.existsSync(BACKUP_DIR)) return [];
  return fs.readdirSync(BACKUP_DIR).filter((f) => f.endsWith('.db')).map((name) => {
    const st = fs.statSync(path.join(BACKUP_DIR, name));
    return { name, size: st.size, at: st.mtimeMs };
  }).sort((a, b) => b.at - a.at);
}

export function dbInfo() {
  flush();
  return {
    path: DB_PATH,
    size: fileSize(DB_PATH),
    wal: fileSize(DB_PATH + '-wal'),
    journal: sqlite.pragma('journal_mode', { simple: true }),
    sqlite: sqlite.prepare('select sqlite_version() v').get().v,
    tables: TABLES.map((name) => ({ name, rows: name === 'logs' ? sqlite.prepare('SELECT COUNT(*) c FROM logs').get().c : adapters[name].ids().length })),
    backups: listBackups(),
    logDays: db.cfg.logDays,
  };
}

/** Consistent online backup (safe while the server is running). */
export async function backupNow() {
  flush();
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const name = `snugstream-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.db`;
  await sqlite.backup(path.join(BACKUP_DIR, name));
  return { name, size: fileSize(path.join(BACKUP_DIR, name)) };
}

export const backupPath = (name) => path.join(BACKUP_DIR, path.basename(name));

export function optimize() {
  flush();
  sqlite.pragma('wal_checkpoint(TRUNCATE)');
  sqlite.exec('VACUUM');
  sqlite.pragma('optimize');
}

/** JSON export of all tables with secrets removed (use backups for a full copy). */
export function exportAll() {
  flush();
  const out = { exportedAt: new Date().toISOString(), note: 'Password hashes and the JWT secret are omitted.', tables: {} };
  for (const t of DOC_TABLES) out.tables[t] = adapters[t].ids().map((id) => ({ id, ...mask(t, adapters[t].get(id)) }));
  out.tables.logs = sqlite.prepare('SELECT * FROM logs ORDER BY t DESC').all();
  for (const u of out.tables.users) delete u.hash;
  for (const s of out.tables.settings) delete s.secret;
  return out;
}

export function pruneLogsNow(days) {
  return sqlite.prepare('DELETE FROM logs WHERE t < ?').run(Date.now() - days * 86400e3).changes;
}
