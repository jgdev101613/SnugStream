/** middleware/network.js: "Allow access outside the local network" switch (Admin → Web configuration). */
import { db } from '../db/store.js';
import { isLocalAddress } from '../lib/util.js';

/** True if a connection from `ip` is currently allowed. Used for HTTP and WebSocket upgrades. */
export const networkAllowed = (ip) => db.cfg.remote || isLocalAddress(ip);

export const networkGuard = (req, res, next) => (networkAllowed(req.socket.remoteAddress) ? next() : res.sendStatus(403));
