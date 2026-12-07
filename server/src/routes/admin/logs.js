/** routes/admin/logs.js: activity log, paginated straight from SQL (?offset &limit &type). */
import { Router } from 'express';
import { sqlite } from '../../db/sqlite.js';

const r = Router();

r.get('/logs', (req, res) => {
  const type = String(req.query.type || '');
  const offset = Math.max(0, +req.query.offset || 0);
  const limit = Math.min(50, Math.max(1, +req.query.limit || 10));
  const where = type ? 'WHERE type = ?' : '';
  const args = type ? [type] : [];
  const total = sqlite.prepare(`SELECT COUNT(*) c FROM logs ${where}`).get(...args).c;
  const items = sqlite.prepare(`SELECT t, type, who, profile, detail, ip, ua FROM logs ${where} ORDER BY t DESC LIMIT ? OFFSET ?`).all(...args, limit, offset);
  res.json({ items, total, hasMore: offset + limit < total });
});

export default r;
