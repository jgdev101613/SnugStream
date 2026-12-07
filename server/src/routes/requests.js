/**
 * routes/requests.js: movie requests with per-PROFILE voting, "Uploaded" tab, and the TMDB image proxy/cache.
 * Admin-side listing/status changes live in routes/admin/requests.js. Mounted at /api.
 */
import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { db, save } from '../db/store.js';
import { DATA_DIR } from '../config.js';
import { auth, prof } from '../middleware/auth.js';
import { bad, paged } from '../lib/util.js';
import { L } from '../lib/activity.js';
import { IMG, searchRequestArt } from '../lib/tmdb.js';
import { markUploaded } from '../lib/library.js';

const r = Router();

/** Shape of a request for the browser. `pid` = viewing profile (to tell if it already voted). */
export const requestView = (item, pid) => ({
  id: item.id, user: item.user, title: item.title, note: item.note, status: item.status, at: item.at, doneAt: item.doneAt, mediaId: item.mediaId,
  year: item.year, poster: item.poster, backdrop: item.backdrop, votes: (item.votes || []).length, voted: !!pid && (item.votes || []).includes(pid),
});
export const byVotes = (a, b) => (b.votes?.length || 0) - (a.votes?.length || 0) || b.at - a.at;

/** ?tab=open (pending/approved/declined) or done (uploaded); paginated. */
r.get('/requests', auth, prof, (req, res) => {
  const done = req.query.tab === 'done';
  const list = db.reqs.filter((x) => (x.status === 'done') === done)
    .sort(done ? (a, b) => (b.doneAt || b.at) - (a.doneAt || a.at) : byVotes);
  res.json(paged(req, list, (x) => requestView(x, req.pid)));
});

r.post('/requests', auth, prof, async (req, res) => {
  const title = String(req.body.title || '').trim().slice(0, 120);
  if (!title) return bad(res, 'Title required');
  const item = {
    id: crypto.randomUUID(), user: req.user.username, title, note: String(req.body.note || '').slice(0, 300),
    status: 'pending', at: Date.now(), votes: [req.pid], ...(await searchRequestArt(title)),
  };
  db.reqs.unshift(item);
  markUploaded(); // maybe it is already in the library
  L(req, 'request', title);
  save();
  res.json(requestView(item, req.pid));
});

/** Toggle this PROFILE's vote (each profile can vote once, even within one account). */
r.post('/requests/:id/vote', auth, prof, (req, res) => {
  const item = db.reqs.find((x) => x.id === req.params.id);
  if (!item) return res.sendStatus(404);
  item.votes ??= [];
  const i = item.votes.indexOf(req.pid);
  if (i < 0) item.votes.push(req.pid); else item.votes.splice(i, 1);
  save();
  res.json(requestView(item, req.pid));
});

/** Owner or admin may delete. */
r.delete('/requests/:id', auth, (req, res) => {
  db.reqs = db.reqs.filter((x) => x.id !== req.params.id || (req.user.role !== 'admin' && x.user !== req.user.username));
  save();
  res.sendStatus(204);
});

/** Cached TMDB image proxy: /api/timg/w154/abc.jpg (sizes whitelisted → small downloads, cached on disk). */
const SIZES = ['w92', 'w154', 'w185', 'w342', 'w500', 'w780', 'w1280'];
r.get('/timg/:size/:file', auth, async (req, res) => {
  const size = req.params.size;
  const file = path.basename(req.params.file);
  if (!SIZES.includes(size) || !/^[\w-]+\.jpg$/.test(file)) return res.sendStatus(400);
  const dir = path.join(DATA_DIR, 'timg', size);
  const p = path.join(dir, file);
  fs.mkdirSync(dir, { recursive: true });
  try {
    if (!fs.existsSync(p)) {
      const up = await fetch(`${IMG}${size}/${file}`);
      if (!up.ok) return res.sendStatus(404);
      fs.writeFileSync(p, Buffer.from(await up.arrayBuffer()));
    }
  } catch { return res.sendStatus(502); }
  res.set('Cache-Control', 'private, max-age=2592000, immutable').sendFile(p, { dotfiles: 'allow' });
});

export default r;
