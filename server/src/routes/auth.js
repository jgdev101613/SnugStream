/** routes/auth.js: first-run setup, login, current user, activity pings. Mounted at /api. */
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db, save } from '../db/store.js';
import { auth, prof, loginLimiter, signToken } from '../middleware/auth.js';
import { makeUser, publicUser } from '../lib/avatars.js';
import { bad, ipOf } from '../lib/util.js';
import { log, L } from '../lib/activity.js';
import { findMedia } from '../lib/mediaView.js';

const r = Router();

r.get('/setup', (req, res) => res.json({ needed: !db.users.length }));

r.post('/setup', loginLimiter, (req, res) => {
  if (db.users.length) return bad(res, 'Already set up', 403);
  const { username, password } = req.body;
  if (!username || !password || password.length < 8) return bad(res, 'Password needs 8+ characters');
  const user = makeUser(username, password, 'admin');
  db.users.push(user);
  save();
  log('setup', 'admin created', username, ipOf(req), req.headers['user-agent']);
  res.json({ token: signToken(user) });
});

r.post('/login', loginLimiter, (req, res) => {
  const user = db.users.find((u) => u.username === req.body.username);
  if (!user || !bcrypt.compareSync(String(req.body.password || ''), user.hash)) {
    log('login_failed', '', String(req.body.username || '').slice(0, 40), ipOf(req), req.headers['user-agent']);
    return bad(res, 'Invalid credentials', 401);
  }
  log('login', '', user.username, ipOf(req), req.headers['user-agent']);
  res.json({ token: signToken(user) });
});

r.get('/me', auth, (req, res) => res.json({ ...publicUser(req.user), region: db.cfg.region, theme: db.pub.theme }));

/** Client reports 'play' (playback started) or 'profile' (profile chosen) for the activity log. */
r.post('/activity', auth, prof, (req, res) => {
  if (req.body.type === 'play') { const m = findMedia(req.body.id); if (m) L(req, 'play', m.title); }
  else if (req.body.type === 'profile') L(req, 'profile', '');
  res.sendStatus(204);
});

export default r;
