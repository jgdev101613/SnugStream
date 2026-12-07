/**
 * routes/profiles.js: profiles (max 4 per account), per-profile state (My List, resume points, preferences).
 * Everything except /profiles itself requires the x-profile header (middleware `prof`). Mounted at /api.
 */
import { Router } from 'express';
import { db, save } from '../db/store.js';
import { auth, prof } from '../middleware/auth.js';
import { avatarOf, publicUser } from '../lib/avatars.js';
import { bad } from '../lib/util.js';
import { findMedia } from '../lib/mediaView.js';
import crypto from 'crypto';

const r = Router();
export const LIST_CATEGORIES = ['favorites', 'later', 'watching', 'watched', 'liked'];

const stateOf = (pid) => { const p = db.prof[pid]; return { pos: p.pos, lists: p.lists, likes: Object.keys(p.lists), prefs: p.prefs || null }; };

/* --- profiles --- */
r.post('/profiles', auth, (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 20);
  if (!name) return bad(res, 'Name required');
  if (req.user.profiles.length >= 4) return bad(res, 'Max 4 profiles');
  req.user.profiles.push({ id: crypto.randomUUID(), name, ...avatarOf(req.body) });
  save();
  res.json(publicUser(req.user));
});

r.patch('/profiles/:id', auth, (req, res) => {
  const p = req.user.profiles.find((x) => x.id === req.params.id);
  if (!p) return res.sendStatus(404);
  const name = String(req.body.name || '').trim().slice(0, 20);
  if (name) p.name = name;
  Object.assign(p, avatarOf(req.body));
  save();
  res.json(publicUser(req.user));
});

r.delete('/profiles/:id', auth, (req, res) => {
  if (req.user.profiles.length < 2) return bad(res, 'Keep at least one profile');
  req.user.profiles = req.user.profiles.filter((p) => p.id !== req.params.id);
  delete db.prof[req.params.id];
  save();
  res.json(publicUser(req.user));
});

/* --- state --- */
r.get('/state', auth, prof, (req, res) => res.json(stateOf(req.pid)));

/** Preferences (theme, accent, subtitle style…) follow the profile across devices. */
r.put('/prefs', auth, prof, (req, res) => {
  const b = req.body || {};
  if (JSON.stringify(b).length > 12000) return bad(res, 'Too large');
  db.prof[req.pid].prefs = { pref: b.pref && typeof b.pref === 'object' ? b.pref : {}, sub: b.sub && typeof b.sub === 'object' ? b.sub : {} };
  save();
  res.sendStatus(204);
});

/** Heart button: toggle in/out of My List (as Favorites). */
r.post('/like/:mid', auth, prof, (req, res) => {
  const lists = db.prof[req.pid].lists;
  if (!findMedia(req.params.mid)) return res.sendStatus(404);
  if (lists[req.params.mid]) delete lists[req.params.mid]; else lists[req.params.mid] = { cat: 'favorites', at: Date.now() };
  save();
  res.json(stateOf(req.pid));
});

/** Set a My List category ({cat:'later'}) or remove ({cat:null}). */
r.post('/list/:mid', auth, prof, (req, res) => {
  const lists = db.prof[req.pid].lists;
  const id = req.params.mid;
  if (!findMedia(id)) return res.sendStatus(404);
  if (!req.body.cat) delete lists[id];
  else if (LIST_CATEGORIES.includes(req.body.cat)) lists[id] = { cat: req.body.cat, at: lists[id]?.at || Date.now() };
  save();
  res.json(stateOf(req.pid));
});

/* --- resume points --- */
r.post('/pos', auth, prof, (req, res) => {
  const { id, t, d } = req.body;
  if (!findMedia(id)) return res.sendStatus(404);
  db.prof[req.pid].pos[id] = { t: +t || 0, d: +d || 0, at: Date.now() };
  save();
  res.sendStatus(204);
});
r.delete('/pos/:id', auth, prof, (req, res) => { delete db.prof[req.pid].pos[req.params.id]; save(); res.sendStatus(204); });
r.delete('/pos', auth, prof, (req, res) => { db.prof[req.pid].pos = {}; save(); res.sendStatus(204); });

export default r;
