/**
 * middleware/auth.js: authentication & authorisation.
 *  auth   → valid JWT (Authorization: Bearer … or ?t=… for <img>/<video> URLs) → req.user
 *  admin  → req.user.role === 'admin'
 *  prof   → x-profile header (or ?p=) must belong to the account → req.pid / req.pname
 */
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { db } from '../db/store.js';
import { bad } from '../lib/util.js';

export const signToken = (user) => jwt.sign({ id: user.id }, db.secret, { expiresIn: '30d' });
export const verifyToken = (token) => jwt.verify(token, db.secret);

export const auth = (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').slice(7) || req.query.t;
    const { id } = verifyToken(token);
    req.user = db.users.find((u) => u.id === id);
    req.user ? next() : res.sendStatus(401);
  } catch { res.sendStatus(401); }
};

export const admin = (req, res, next) => (req.user.role === 'admin' ? next() : res.sendStatus(403));

export const prof = (req, res, next) => {
  const id = req.headers['x-profile'] || req.query.p;
  const profile = req.user.profiles.find((p) => p.id === id);
  if (!profile) return bad(res, 'Pick a profile');
  req.pid = id;
  req.pname = profile.name;
  db.prof[id] ??= { lists: {}, pos: {} };
  next();
};

/** Brute-force protection for /login and /setup. */
export const loginLimiter = rateLimit({ windowMs: 15 * 60e3, limit: 25, standardHeaders: true, legacyHeaders: false });
