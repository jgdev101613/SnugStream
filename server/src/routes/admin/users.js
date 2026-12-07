/** routes/admin/users.js: create / update permissions / delete accounts. */
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db, save } from '../../db/store.js';
import { makeUser, publicUser } from '../../lib/avatars.js';
import { bad } from '../../lib/util.js';
import { L } from '../../lib/activity.js';

const r = Router();

r.get('/users', (req, res) => res.json(db.users.map(publicUser)));

r.post('/users', (req, res) => {
  const { username, password, perms } = req.body;
  if (!username || !password || password.length < 8) return bad(res, 'Password needs 8+ characters');
  if (db.users.some((u) => u.username === username)) return bad(res, 'Username taken');
  db.users.push(makeUser(username, password, 'user', { play: !!perms?.play, subs: !!perms?.subs }));
  L(req, 'user_created', username);
  save();
  res.json({ ok: 1 });
});

r.patch('/users/:id', (req, res) => {
  const u = db.users.find((x) => x.id === req.params.id);
  if (!u) return res.sendStatus(404);
  if (req.body.perms) u.perms = { play: !!req.body.perms.play, subs: !!req.body.perms.subs };
  if (req.body.password?.length >= 8) u.hash = bcrypt.hashSync(req.body.password, 12);
  save();
  res.json(publicUser(u));
});

r.delete('/users/:id', (req, res) => {
  if (req.params.id === req.user.id) return bad(res, "Can't delete yourself");
  const u = db.users.find((x) => x.id === req.params.id);
  u?.profiles.forEach((p) => delete db.prof[p.id]); // remove their profile data too
  db.users = db.users.filter((x) => x.id !== req.params.id);
  if (u) L(req, 'user_deleted', u.username);
  save();
  res.sendStatus(204);
});

export default r;
