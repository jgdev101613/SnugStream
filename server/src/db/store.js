/**
 * db/store.js: the application data layer.
 *
 * How it works
 *  - All users/profiles/lists/requests/settings/media are loaded into the in-memory object `db` at startup.
 *  - Routes read and mutate `db` directly (fast, simple) and call `save()`.
 *  - `save()` is debounced (250 ms) and writes ONLY the documents that changed to SQLite, in one transaction.
 *  - Activity logs bypass the cache and are written straight to SQL (see lib/activity.js).
 *
 * To persist a new kind of data: put it on `db`, add it in `documents()` below, and call save().
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { sqlite, DOC_TABLES } from './sqlite.js';
import { env, DATA_DIR } from '../config.js';
import { makeUser, ensureAvatar } from '../lib/avatars.js';

export const db = { secret: '', users: [], libs: [], media: [], cfg: {}, reqs: [], prof: {}, pub: {} };

const upsert = Object.fromEntries(
  DOC_TABLES.map((t) => [t, sqlite.prepare(`INSERT INTO ${t} (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data`)])
);
const remove = Object.fromEntries(DOC_TABLES.map((t) => [t, sqlite.prepare(`DELETE FROM ${t} WHERE id = ?`)]));

const snapshot = new Map(); // "table:id" → last written JSON (used to detect changes)
let mediaDirty = false;
let timer = null;

export const markMediaDirty = () => { mediaDirty = true; };

/** Every persisted document as [table, id, object]. */
function documents(withMedia) {
  const out = [];
  db.users.forEach((u) => out.push(['users', u.id, u]));
  Object.entries(db.prof).forEach(([id, d]) => out.push(['profile_data', id, d]));
  db.reqs.forEach((r) => out.push(['requests', r.id, r]));
  out.push(['settings', 'admin', { secret: db.secret, cfg: db.cfg, libs: db.libs }]);
  out.push(['settings', 'public', db.pub]);
  if (withMedia) db.media.forEach((m) => out.push(['media', m.id, m]));
  return out;
}

/** Write changed documents (and delete removed ones) in a single transaction. */
export function flush() {
  const withMedia = mediaDirty;
  mediaDirty = false;
  const seen = new Set();
  const writes = [];
  const deletes = [];
  for (const [table, id, doc] of documents(withMedia)) {
    const key = `${table}:${id}`;
    const json = JSON.stringify(doc);
    seen.add(key);
    if (snapshot.get(key) !== json) { writes.push([table, id, json]); snapshot.set(key, json); }
  }
  for (const key of [...snapshot.keys()]) {
    const table = key.split(':')[0];
    if (table === 'media' && !withMedia) continue; // media is only diffed when marked dirty
    if (!seen.has(key)) { deletes.push([table, key.slice(table.length + 1)]); snapshot.delete(key); }
  }
  if (!writes.length && !deletes.length) return;
  sqlite.transaction(() => {
    for (const [t, id, json] of writes) upsert[t].run(id, json);
    for (const [t, id] of deletes) remove[t].run(id);
  })();
}

/** Debounced flush: call after every mutation. */
export const save = () => { clearTimeout(timer); timer = setTimeout(flush, 250); };

const readTable = (t) => sqlite.prepare(`SELECT id, data FROM ${t}`).all().map((r) => [r.id, JSON.parse(r.data)]);

/** Import a pre-SQLite server/data/db.json once (very old installs). */
function importLegacyJson(file) {
  const o = JSON.parse(fs.readFileSync(file, 'utf8'));
  Object.assign(db, { secret: o.secret, users: o.users || [], libs: o.libs || [], media: o.media || [], cfg: o.cfg || {}, reqs: o.reqs || [], prof: o.prof || {} });
  const ins = sqlite.prepare('INSERT INTO logs (t, type, who, profile, detail, ip, ua) VALUES (?,?,?,?,?,?,?)');
  sqlite.transaction(() => (o.logs || []).forEach((l) => ins.run(l.t, l.type, l.who || '', l.profile || '', l.detail || '', l.ip || '', l.ua || '')))();
  fs.renameSync(file, file + '.migrated');
  console.log('Imported legacy data/db.json into SQLite.');
}

/** Load everything into memory, apply defaults/migrations, create the first admin from .env if needed. */
export function load() {
  const settings = Object.fromEntries(readTable('settings'));
  const legacy = path.join(DATA_DIR, 'db.json');
  if (!settings.admin && fs.existsSync(legacy)) importLegacyJson(legacy);
  else {
    db.secret = settings.admin?.secret || crypto.randomBytes(48).toString('hex');
    db.cfg = settings.admin?.cfg || {};
    db.libs = settings.admin?.libs || [];
    db.pub = settings.public || {};
    db.users = readTable('users').map(([, d]) => d);
    db.media = readTable('media').map(([, d]) => d);
    db.reqs = readTable('requests').map(([, d]) => d);
    for (const [id, d] of readTable('profile_data')) db.prof[id] = d;
  }

  // Defaults (stored in the admin/public settings documents).
  db.cfg = { remote: true, region: 'US', hw: 'auto', logDays: 90, ...db.cfg };
  db.pub.theme = { mode: 'auto', xmas: 'auto', ...db.pub.theme };

  if (!db.users.length && env.ADMIN_USER && env.ADMIN_PASS) db.users.push(makeUser(env.ADMIN_USER, env.ADMIN_PASS, 'admin'));

  // Migrations (idempotent).
  db.users.forEach((u) => {
    u.profiles ??= [{ id: crypto.randomUUID(), name: u.username }];
    u.profiles.forEach(ensureAvatar);
  });
  Object.values(db.prof).forEach((p) => {
    p.lists ??= {};
    if (p.likes) { p.likes.forEach((id) => (p.lists[id] ??= { cat: 'favorites', at: Date.now() })); delete p.likes; }
  });
  db.reqs.forEach((r) => {
    // votes used to be per user account; they are per profile now
    r.votes = [...new Set((r.votes || []).map((v) => db.users.find((u) => u.id === v)?.profiles[0]?.id || v))];
  });

  mediaDirty = true;
  flush();
}
