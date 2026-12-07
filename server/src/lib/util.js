/** lib/util.js: small helpers shared by routes and libraries. */

/** Send {error} JSON. */
export const bad = (res, message, code = 400) => res.status(code).json({ error: message });

/** Client IP without the IPv6 prefix. */
export const ipOf = (req) => String(req.socket?.remoteAddress || '').replace('::ffff:', '');

/** True for loopback + private LAN addresses (Tailscale 100.x is NOT local). */
export const isLocalAddress = (ip) =>
  /^(::1$|127\.|::ffff:127\.|(::ffff:)?(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.))/.test(ip || '');

/** Lower-case, strip punctuation: used for title matching. */
export const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

/** Dice-coefficient similarity (0..1) between two titles. */
export function sim(a, b) {
  a = norm(a); b = norm(b);
  if (a === b) return 1;
  const bigrams = (x) => { const r = new Set(); for (let i = 0; i < x.length - 1; i++) r.add(x.slice(i, i + 2)); return r; };
  const A = bigrams(a), B = bigrams(b);
  let n = 0;
  A.forEach((x) => B.has(x) && n++);
  return (2 * n) / (A.size + B.size || 1);
}

/** Safe file-name fragment. */
export const slug = (s) => s.replace(/[^\w.-]+/g, '_').slice(0, 80);

/** Paginate an array using ?offset= & ?limit= (max 50). Returns { items, total, hasMore }. */
export function paged(req, all, map = (x) => x) {
  const offset = Math.max(0, +req.query.offset || 0);
  const limit = Math.min(50, Math.max(1, +req.query.limit || 10));
  return { items: all.slice(offset, offset + limit).map(map), total: all.length, hasMore: offset + limit < all.length };
}
