/**
 * realtime/parties.js: "Watch Together" rooms over WebSocket (/ws?t=<jwt>&p=<profileId>).
 *
 * Rooms live in memory (a server restart ends them).
 *  - vis 'private' → only profiles of the SAME account can see/join; 'public' → any profile on the server.
 *  - The creator is the host: can kick, change visibility and set per-member permissions {play, seek}.
 *    New members start with NO permissions (view only) until the host grants them.
 *  - The HOST's clock is the source of truth. A guest's play/pause never moves the host's position; guests that drift
 *    get an indicator + Sync button on their side and can send the host a "match me" request (syncreq).
 *  - Client → server messages: create, join, ctl, tick, react, kick, perm, vis, pos (guest position report), syncreq
 *  - Server → client messages: room, state, ctl, tick, react, denied, kicked, closed, peer (to host), syncreq (to host)
 */
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { WebSocketServer } from 'ws';
import { db } from '../db/store.js';
import { networkAllowed } from '../middleware/network.js';
import { findMedia } from '../lib/mediaView.js';
import { ipOf } from '../lib/util.js';
import { log } from '../lib/activity.js';

const rooms = new Map();
const DEFAULT_PERM = { play: false, seek: false }; // joiners can only watch until the host allows more

const members = (room) => [...room.sockets].map((w) => ({
  id: w.me.profile.id, name: w.me.profile.name, style: w.me.profile.style, seed: w.me.profile.seed,
  ...(room.perm.get(w.me.profile.id) || DEFAULT_PERM),
}));
const visibleTo = (room, user) => room.vis === 'public' || room.accountId === user.id;
const send = (w, o) => w.readyState === 1 && w.send(JSON.stringify(o));

/** Rooms the given account may see (used by GET /api/parties). */
export const listParties = (user) => [...rooms.values()].filter((r) => visibleTo(r, user)).map((r) => ({
  id: r.id, media: r.media, vis: r.vis, host: r.host.me.profile.name, members: members(r),
}));

export function attachParties(server) {
  const wss = new WebSocketServer({ noServer: true });

  // Authenticate the upgrade request (token + profile), honour the network switch.
  server.on('upgrade', (req, socket, head) => {
    try {
      const url = new URL(req.url, 'http://x');
      if (url.pathname !== '/ws' || !networkAllowed(req.socket.remoteAddress)) return socket.destroy();
      const { id } = jwt.verify(url.searchParams.get('t'), db.secret);
      const user = db.users.find((u) => u.id === id);
      const profile = user?.profiles.find((p) => p.id === url.searchParams.get('p'));
      if (!profile) return socket.destroy();
      socket.setNoDelay(true); // small sync messages must not wait for Nagle's algorithm
      wss.handleUpgrade(req, socket, head, (ws) => { ws.me = { user, profile, ip: ipOf(req), ua: req.headers['user-agent'] }; wss.emit('connection', ws); });
    } catch { socket.destroy(); }
  });

  wss.on('connection', (ws) => {
    let room = null;
    const info = (r) => ({ type: 'room', id: r.id, media: r.media, vis: r.vis, hostId: r.host.me.profile.id, members: members(r) });
    const push = (r) => r.sockets.forEach((w) => send(w, info(r)));
    const broadcast = (o, except) => room && room.sockets.forEach((w) => w !== except && send(w, o));
    const note = (type, detail) => log(type, detail, ws.me.user.username, ws.me.ip, ws.me.ua, ws.me.profile.name);
    const isHost = () => room && room.host === ws;
    const now = () => room.state.t + (room.state.playing ? (Date.now() - room.state.at) / 1000 : 0);
    const allowed = (action) => isHost() || (room.perm.get(ws.me.profile.id) || DEFAULT_PERM)[action === 'seek' ? 'seek' : 'play'];

    const leave = () => {
      if (!room) return;
      const r = room; room = null;
      const was = r.sockets.delete(ws);
      if (!r.sockets.size) return void rooms.delete(r.id);
      if (was && r.host === ws) r.host = [...r.sockets][0]; // host left: next member takes over
      push(r);
    };

    ws.on('message', (raw) => {
      let d; try { d = JSON.parse(raw); } catch { return; }
      if (room && !room.sockets.has(ws)) room = null; // was kicked

      if (d.type === 'create' && !room && findMedia(d.media)) {
        const r = {
          id: crypto.randomBytes(3).toString('hex'), media: d.media, host: ws, accountId: ws.me.user.id,
          vis: d.vis === 'public' ? 'public' : 'private', sockets: new Set([ws]), perm: new Map(), banned: new Set(),
          state: { playing: !!d.playing, t: +d.t || 0, at: Date.now() },
        };
        rooms.set(r.id, r); room = r;
        send(ws, info(r));
        note('party_start', `${findMedia(d.media).title} (${r.vis})`);
      } else if (d.type === 'join' && !room) {
        const r = rooms.get(d.room);
        if (!r || !visibleTo(r, ws.me.user) || r.banned.has(ws.me.profile.id)) return send(ws, { type: 'closed' });
        r.sockets.add(ws); room = r;
        send(ws, { type: 'state', t: now(), playing: r.state.playing });
        push(r);
        note('party_join', findMedia(r.media)?.title);
      } else if (!room) {
        return;
      } else if (d.type === 'ctl') {
        if (!allowed(d.action)) { send(ws, { type: 'denied', action: d.action }); return void send(ws, { type: 'state', t: now(), playing: room.state.playing, revert: true }); }
        // Host-authoritative: a guest's play/pause keeps the room on the host's timeline (their own position is ignored).
        // Only an explicit seek moves the timeline, and only if the host allowed seeking.
        const t = isHost() || d.action === 'seek' ? +d.t || 0 : now();
        room.state = { playing: d.action === 'play' ? true : d.action === 'pause' ? false : room.state.playing, t, at: Date.now() };
        broadcast({ type: 'ctl', action: d.action, t, by: ws.me.profile.name, from: isHost() ? 'host' : 'guest' }, ws);
      } else if (d.type === 'tick' && isHost()) {
        room.state = { playing: !!d.playing, t: +d.t || 0, at: Date.now() };
        broadcast({ type: 'tick', t: +d.t || 0, playing: !!d.playing }, ws);
      } else if (d.type === 'pos' && !isHost()) {
        // A guest reports where they are (and whether they're buffering) so the host can see who is behind.
        send(room.host, { type: 'peer', id: ws.me.profile.id, t: +d.t || 0, buf: !!d.buf, pl: !!d.pl });
      } else if (d.type === 'syncreq' && !isHost()) {
        // "Please match my time": delivered to the host only, at most once every 5 s per guest.
        if (Date.now() - (ws.lastReq || 0) < 5000) return;
        ws.lastReq = Date.now();
        send(room.host, { type: 'syncreq', id: ws.me.profile.id, name: ws.me.profile.name, t: +d.t || 0 });
      } else if (d.type === 'react' && ['❤️', '😂', '😮', '👏', '🔥', '😢'].includes(d.emoji)) {
        room.sockets.forEach((w) => send(w, { type: 'react', emoji: d.emoji, by: ws.me.profile.name }));
      } else if (d.type === 'kick' && isHost()) {
        const target = [...room.sockets].find((x) => x.me.profile.id === d.id);
        if (target && target !== ws) { room.banned.add(d.id); room.sockets.delete(target); send(target, { type: 'kicked' }); push(room); note('party_kick', target.me.profile.name); }
      } else if (d.type === 'perm' && isHost() && [...room.sockets].some((x) => x.me.profile.id === d.id)) {
        room.perm.set(d.id, { play: !!d.play, seek: !!d.seek });
        push(room);
      } else if (d.type === 'vis' && isHost()) {
        room.vis = d.vis === 'public' ? 'public' : 'private';
        push(room);
      }
    });
    ws.on('close', leave);
  });
}
