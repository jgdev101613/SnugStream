/**
 * lib/library.js: scanning media folders + subtitle discovery + matching requests to uploaded movies.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { db } from '../db/store.js';
import { fetchMetadata } from './tmdb.js';
import { invalidateMedia } from './mediaView.js';
import { norm, sim, slug } from './util.js';

export const VIDEO = /\.(mp4|mkv|webm|mov|m4v)$/i;
export const AUDIO = /\.(mp3|flac|m4a|ogg|wav|opus)$/i;
export const SUBTITLE = /\.(srt|vtt)$/i;

/** Recursively yield files, skipping dot-folders (including our own .snugstream). */
function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p); else yield p;
  }
}

/** Subtitle files next to a movie: all of them if it's the only media file, else those starting with its name. */
export function subtitlesOf(moviePath) {
  const dir = path.dirname(moviePath);
  const base = path.basename(moviePath, path.extname(moviePath));
  const files = fs.readdirSync(dir);
  const alone = files.filter((x) => VIDEO.test(x) || AUDIO.test(x)).length === 1;
  return files.filter((x) => SUBTITLE.test(x) && (alone || x.startsWith(base)))
    .map((x) => ({ file: path.join(dir, x), label: path.basename(x, path.extname(x)).split('.').pop() }));
}

/** Mark open requests as done when the movie now exists in the library. Returns how many changed. */
export function markUploaded() {
  let n = 0;
  for (const r of db.reqs) {
    if (r.status === 'done' || r.status === 'declined') continue;
    const name = norm((r.title || '').replace(/\(?\b(?:19|20)\d\d\b\)?/, ''));
    const m = db.media.find((x) => x.type === 'video' && ((r.tmdb && x.tmdb === r.tmdb) || (name && sim(name, x.title) > 0.92)));
    if (m) { r.status = 'done'; r.doneAt = Date.now(); r.mediaId = m.id; n++; }
  }
  return n;
}

/**
 * Walk every library folder: add new files (with TMDB metadata), refresh subtitles, upgrade old metadata,
 * drop entries whose files are gone. Folder name + year ("Inception (2010)") is used for matching.
 */
export async function scanLibraries() {
  let added = 0;
  const byPath = new Map(db.media.map((m) => [m.path, m]));
  const alive = new Set();
  for (const lib of db.libs) {
    if (!fs.existsSync(lib.path)) continue;
    for (const p of walk(lib.path)) {
      const isAudio = AUDIO.test(p);
      if (!isAudio && !VIDEO.test(p)) continue;
      alive.add(p);
      const base = path.basename(p, path.extname(p));
      const key = slug(base);
      const known = byPath.get(p);
      if (known) {
        if (!isAudio) {
          known.subs = subtitlesOf(p);
          if (known.v !== 2) { known.key = key; known.v = 2; Object.assign(known, { cast: [], gallery: [], watch: {} }, await fetchMetadata(known.title, known.year, key, p)); }
        }
        continue;
      }
      const raw = (path.dirname(p) === lib.path ? base : path.basename(path.dirname(p))).replace(/[._]/g, ' ');
      const ym = /^(.*?)[\s(\[]*((?:19|20)\d\d)\b/.exec(raw);
      const title = (ym ? ym[1] : raw).trim() || base;
      const year = ym?.[2];
      const meta = isAudio ? {} : await fetchMetadata(title, year, key, p);
      db.media.push({
        id: crypto.createHash('sha1').update(p).digest('hex').slice(0, 12), key, v: 2, path: p,
        type: isAudio ? 'audio' : 'video', title: isAudio ? base : title, year, added: Date.now(),
        pop: 0, rating: 0, genres: [], cast: [], gallery: [], watch: {}, ...meta, subs: isAudio ? [] : subtitlesOf(p),
      });
      added++;
    }
  }
  db.media = db.media.filter((m) => alive.has(m.path));
  invalidateMedia();
  const fulfilled = markUploaded();
  return { added, total: db.media.length, fulfilled };
}
