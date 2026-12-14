/**
 * routes/media.js: library list/detail, artwork, streaming (range + transcode), subtitles. Mounted at /api.
 * Note: <img>/<video> can't send headers, so these routes accept ?t=<jwt> (see middleware/auth.js).
 */
import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream';
import { db, save } from '../db/store.js';
import { DATA_DIR, env } from '../config.js';
import { auth } from '../middleware/auth.js';
import { bad } from '../lib/util.js';
import { L } from '../lib/activity.js';
import { findMedia, mediaDetail, mediaList, invalidateMedia } from '../lib/mediaView.js';
import { subsFor } from '../lib/library.js';
import { extractEmbedded } from '../lib/embeddedSubs.js';
import { keyframeBefore, streamTranscode } from '../lib/transcode.js';

const r = Router();

const MIME = {
  mp4: 'video/mp4', m4v: 'video/mp4', mkv: 'video/x-matroska', webm: 'video/webm', mov: 'video/quicktime',
  mp3: 'audio/mpeg', flac: 'audio/flac', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav', opus: 'audio/ogg',
};

r.get('/media', auth, (req, res) => { res.set('Cache-Control', 'private, no-cache'); res.json(mediaList()); });
r.get('/media/:id', auth, (req, res) => { const m = findMedia(req.params.id); m ? res.json(mediaDetail(m)) : res.sendStatus(404); });

/** Artwork stored in the movie's .snugstream folder (or server/data/art fallback). */
r.get('/art/:id/:file', auth, (req, res) => {
  const m = findMedia(req.params.id);
  if (!m) return res.sendStatus(404);
  const file = path.basename(req.params.file);
  for (const dir of [m.adir, path.join(m.type === 'series' ? m.path : path.dirname(m.path), '.snugstream'), path.join(DATA_DIR, 'art')].filter(Boolean)) {
    const p = path.join(dir, file);
    if (fs.existsSync(p)) return res.set('Cache-Control', 'private, max-age=2592000, immutable').sendFile(p, { dotfiles: 'allow' });
  }
  res.sendStatus(404);
});

/** Direct play with HTTP range support, or live transcode when ?h= is present. */
/** Where would a "fixed audio" stream starting at ?t= really begin? (the keyframe at or before t). The player uses it so the clock is exact. */
r.get('/kf/:id', auth, async (req, res) => {
  const m = findMedia(req.params.id);
  if (!m || m.type !== 'video' || !req.user.perms.play) return res.sendStatus(404);
  const t = Math.max(0, +req.query.t || 0);
  res.json({ t: t > 0 ? await keyframeBefore(m.path, t) : 0 });
});

r.get('/stream/:id', auth, (req, res) => {
  const m = findMedia(req.params.id);
  if (!m || m.type === 'series' || !req.user.perms.play) return res.sendStatus(404); // a series has no file of its own, only its episodes do
  if (req.query.h && m.type === 'video') return streamTranscode(m, req.query, res);

  const stat = fs.statSync(m.path);
  const type = MIME[path.extname(m.path).slice(1).toLowerCase()] || 'application/octet-stream';
  const range = req.headers.range;
  // 1 MB read chunks (default is 64 KB) = far fewer reads per second on big files; pipeline() destroys the file stream when
  // the viewer seeks or disconnects. Before, every seek left an orphan reader streaming the rest of the file in the
  // background, which steals disk + bandwidth from the stream that is actually playing (a cause of buffering).
  const send = (opts) => { res.socket?.setNoDelay?.(true); pipeline(fs.createReadStream(m.path, { ...opts, highWaterMark: 1 << 20 }), res, () => {}); };
  if (!range) {
    res.writeHead(200, { 'Content-Length': stat.size, 'Content-Type': type, 'Accept-Ranges': 'bytes' });
    return send({});
  }
  const [a, b] = range.replace(/bytes=/, '').split('-');
  const start = +a || 0;
  const end = b ? Math.min(+b, stat.size - 1) : stat.size - 1;
  if (start >= stat.size || end < start) return res.sendStatus(416);
  res.writeHead(206, { 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Content-Type': type });
  send({ start, end });
});

/* ------------------------------------ subtitles ------------------------------------ */

/** Serve a subtitle file as WebVTT (SRT is converted on the fly). */
r.get('/sub/:id/:i', auth, async (req, res) => {
  const m = findMedia(req.params.id);
  const sub = m?.subs[+req.params.i];
  if (!sub || !req.user.perms.subs) return res.sendStatus(404);
  if (sub.embedded) { // track inside the video file: extract once to WebVTT (cached)
    try { return res.type('text/vtt').set('Cache-Control', 'private, max-age=3600').sendFile(await extractEmbedded(m, sub), { dotfiles: 'allow' }); }
    catch (e) { return bad(res, e.message, 500); }
  }
  let text = fs.readFileSync(sub.file, 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '');
  if (!text.startsWith('WEBVTT')) text = 'WEBVTT\n\n' + text.replace(/(\d+:\d+:\d+),(\d+)/g, '$1.$2');
  res.type('text/vtt').set('Cache-Control', 'private, max-age=3600').send(text);
});

const osHeaders = () => ({ 'Api-Key': env.OS_KEY, 'Content-Type': 'application/json', 'User-Agent': 'Snugstream v1' });

/** Search OpenSubtitles.com (needs OS_KEY). */
r.get('/media/:id/subs/search', auth, async (req, res) => {
  const m = findMedia(req.params.id);
  if (!m || !req.user.perms.subs) return res.sendStatus(403);
  if (!env.OS_KEY) return bad(res, 'Add OS_KEY (opensubtitles.com API key) to server/.env');
  try {
    const q = m.tmdb ? 'tmdb_id=' + m.tmdb : 'query=' + encodeURIComponent(m.title);
    const lang = encodeURIComponent(String(req.query.lang || 'en').slice(0, 6));
    const j = await (await fetch(`https://api.opensubtitles.com/api/v1/subtitles?${q}&languages=${lang}&order_by=download_count`, { headers: osHeaders() })).json();
    res.json((j.data || []).slice(0, 15).map((x) => ({
      id: x.attributes.files?.[0]?.file_id, name: x.attributes.release || x.attributes.files?.[0]?.file_name, lang: x.attributes.language, dl: x.attributes.download_count,
    })).filter((x) => x.id));
  } catch { bad(res, 'Offline or search failed', 502); }
});

/** Download a subtitle into the movie's folder as name.<lang>-<id>.srt. */
r.post('/media/:id/subs/download', auth, async (req, res) => {
  const m = findMedia(req.params.id);
  if (!m || !req.user.perms.subs) return res.sendStatus(403);
  if (!env.OS_KEY) return bad(res, 'Add OS_KEY to server/.env');
  const fileId = +req.body.file_id;
  const lang = String(req.body.lang || 'en').replace(/[^\w-]/g, '').slice(0, 8);
  if (!fileId) return bad(res, 'file_id required');
  try {
    const d = await (await fetch('https://api.opensubtitles.com/api/v1/download', { method: 'POST', headers: osHeaders(), body: JSON.stringify({ file_id: fileId }) })).json();
    if (!d.link) return bad(res, d.message || 'Quota reached', 429);
    fs.writeFileSync(m.path.replace(/\.[^.]+$/, `.${lang}-${fileId}.srt`), await (await fetch(d.link)).text());
    m.subs = subsFor(m);
    invalidateMedia(); save();
    res.json({ ok: 1 });
  } catch { bad(res, 'Offline or download failed', 502); }
});

/** Delete a subtitle file from disk. */
r.delete('/media/:id/subs/:i', auth, (req, res) => {
  const m = findMedia(req.params.id);
  const sub = m?.subs[+req.params.i];
  if (!sub || !req.user.perms.subs) return res.sendStatus(403);
  if (sub.embedded) return bad(res, "Embedded subtitles can't be deleted");
  try { fs.unlinkSync(sub.file); } catch { return bad(res, 'Could not delete (read-only?)', 500); }
  m.subs = subsFor(m);
  invalidateMedia(); L(req, 'sub_deleted', `${m.title} · ${sub.label}`); save();
  res.json({ ok: 1 });
});

export default r;
