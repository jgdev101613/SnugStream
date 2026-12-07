/** routes/admin/library.js: media folders and scanning. */
import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { db, save } from '../../db/store.js';
import { bad } from '../../lib/util.js';
import { L } from '../../lib/activity.js';
import { scanLibraries } from '../../lib/library.js';

const r = Router();

r.get('/libs', (req, res) => res.json(db.libs));

r.post('/libs', (req, res) => {
  const p = path.resolve(String(req.body.path || ''));
  if (!fs.existsSync(p) || !fs.statSync(p).isDirectory()) return bad(res, 'Folder not found');
  db.libs.push({ id: crypto.randomUUID(), path: p, type: req.body.type === 'audio' ? 'audio' : 'video' });
  save();
  res.json({ ok: 1 });
});

r.delete('/libs/:id', (req, res) => { db.libs = db.libs.filter((l) => l.id !== req.params.id); save(); res.sendStatus(204); });

r.post('/scan', async (req, res) => {
  const result = await scanLibraries();
  L(req, 'scan', `added ${result.added}${result.fulfilled ? `, ${result.fulfilled} requests fulfilled` : ''}`);
  save();
  res.json(result);
});

export default r;
