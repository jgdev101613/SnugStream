/**
 * routes/admin/database.js: Admin → Database (SQLite).
 *   GET    /db                          file info, table row counts, backups, log retention
 *   GET    /db/tables/:table            browse rows (?q= &offset= &limit=)           READ
 *   GET    /db/tables/:table/:id        one row (secrets masked)                     READ
 *   PUT    /db/tables/:table/:id        replace a row with {data}                    WRITE
 *   DELETE /db/tables/:table/:id        delete a row                                 DELETE
 *   POST   /db/backup · GET/DELETE /db/backups/:name · POST /db/optimize · GET /db/export
 *   PATCH  /db/config {logDays} · POST /db/prune
 * All routes are admin-only (see routes/admin/index.js). Every change is written to the activity log.
 */
import { Router } from 'express';
import fs from 'fs';
import { db, save } from '../../db/store.js';
import { bad } from '../../lib/util.js';
import { L } from '../../lib/activity.js';
import { TABLES, dbInfo, listRows, getRow, putRow, deleteRow, backupNow, backupPath, listBackups, optimize, exportAll, pruneLogsNow } from '../../db/admin.js';

const r = Router();
const tableOk = (req, res, next) => (TABLES.includes(req.params.table) ? next() : bad(res, 'Unknown table', 404));

r.get('/db', (req, res) => res.json(dbInfo()));

r.get('/db/tables/:table', tableOk, (req, res) => {
  res.json(listRows(req.params.table, {
    offset: Math.max(0, +req.query.offset || 0), limit: Math.min(50, Math.max(1, +req.query.limit || 10)), q: String(req.query.q || '').slice(0, 100),
  }));
});

r.get('/db/tables/:table/:id', tableOk, (req, res) => {
  const data = getRow(req.params.table, req.params.id);
  data === null ? res.sendStatus(404) : res.json({ id: req.params.id, data });
});

r.put('/db/tables/:table/:id', tableOk, (req, res) => {
  try { putRow(req.params.table, req.params.id, req.body.data); } catch (e) { return bad(res, e.message); }
  L(req, 'db_write', `${req.params.table}/${req.params.id}`);
  res.json({ ok: 1 });
});

r.delete('/db/tables/:table/:id', tableOk, (req, res) => {
  try { deleteRow(req.params.table, req.params.id, req.user.id); } catch (e) { return bad(res, e.message); }
  L(req, 'db_delete', `${req.params.table}/${req.params.id}`);
  res.sendStatus(204);
});

r.post('/db/backup', async (req, res) => {
  const b = await backupNow();
  L(req, 'db_backup', b.name);
  res.json({ ...b, backups: listBackups() });
});
r.get('/db/backups/:name', (req, res) => {
  const file = backupPath(req.params.name);
  fs.existsSync(file) ? res.download(file) : res.sendStatus(404);
});
r.delete('/db/backups/:name', (req, res) => {
  const file = backupPath(req.params.name);
  if (fs.existsSync(file)) fs.unlinkSync(file);
  res.json({ backups: listBackups() });
});

r.post('/db/optimize', (req, res) => { optimize(); L(req, 'db_optimize', ''); res.json(dbInfo()); });

r.get('/db/export', (req, res) => {
  res.set('Content-Disposition', 'attachment; filename="snugstream-export.json"').json(exportAll());
});

r.patch('/db/config', (req, res) => {
  const days = Math.round(+req.body.logDays);
  if (!(days >= 1 && days <= 3650)) return bad(res, 'logDays must be 1–3650');
  db.cfg.logDays = days;
  save();
  res.json({ logDays: days });
});

r.post('/db/prune', (req, res) => {
  const removed = pruneLogsNow(db.cfg.logDays || 90);
  L(req, 'db_prune', `${removed} log rows`);
  res.json({ removed });
});

export default r;
