/** lib/activity.js: the admin activity log (SQL table `logs`). */
import { sqlite } from '../db/sqlite.js';
import { ipOf } from './util.js';

const insert = sqlite.prepare('INSERT INTO logs (t, type, who, profile, detail, ip, ua) VALUES (?,?,?,?,?,?,?)');

/** Low-level: log(type, detail, who, ip, userAgent, profileName) */
export const log = (type, detail = '', who = '', ip = '', ua = '', profile = '') => {
  try { insert.run(Date.now(), type, who, profile, detail, ip, String(ua).slice(0, 90)); } catch { /* never break a request because of logging */ }
};

/** Log on behalf of an authenticated request: L(req, 'scan', 'added 3'). */
export const L = (req, type, detail) => log(type, detail, req.user?.username, ipOf(req), req.headers['user-agent'], req.pname);

export const pruneLogs = (days) => sqlite.prepare('DELETE FROM logs WHERE t < ?').run(Date.now() - (days || 90) * 86400e3).changes;
