/**
 * lib/library.js: scanning media folders + subtitle discovery + matching requests to uploaded movies.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { db } from '../db/store.js';
import { env } from '../config.js';
import { artDir, fetchMetadata, fetchSeason, fetchSeriesMetadata } from './tmdb.js';
import { probeFile } from './embeddedSubs.js';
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

/** External subtitle files + embedded text tracks (found with ffprobe at scan time). */
export const subsFor = (m) => [...subtitlesOf(m.path), ...(m.embedded || [])];

/* ------------------------------------ TV series ------------------------------------ */

/**
 * Library layout for TV shows:   <library>/<Series name>/<Season 1>/<episode files>
 * A file is an episode when it sits in a season folder (Season 1, S01, Specials, 1 …) inside a series folder, or when its
 * name has S01E02 / 1x02 in it. Everything else is a movie, as before. Episode numbers come from the file name
 * (S01E02, 1x02, E02, "Episode 2", "02 - Title"); if there is none they are numbered in file order.
 */
const SEASON_DIR = /^(?:(?:season|series|saison|temporada|staffel|s)[\s._-]*(\d{1,3})|(\d{1,2})|(specials?))\b/i;
const SXE = /[Ss](\d{1,3})[\s._-]*[Ee](\d{1,4})|\b(\d{1,2})x(\d{2,3})\b/;
const EPNUM = /(?:^|[\s._-])(?:e|ep|episode)[\s._-]*(\d{1,4})(?![\d])|^(\d{1,3})(?:[\s._-]|$)/i;

/** `rel` = path parts relative to the library folder. Returns { series, season, n, rest } or null for movies. */
export function episodeInfo(rel) {
  if (rel.length < 2) return null;
  const base = path.basename(rel.at(-1), path.extname(rel.at(-1)));
  const sxe = SXE.exec(base);
  const sf = rel.length >= 3 ? SEASON_DIR.exec(rel[1]) : null;
  if (!sxe && !sf) return null;
  const folderSeason = sf ? (sf[3] ? 0 : +(sf[1] ?? sf[2])) : null;
  const season = sxe ? +(sxe[1] ?? sxe[3]) : folderSeason;
  const n = sxe ? +(sxe[2] ?? sxe[4]) : ((m) => (m ? +(m[1] ?? m[2]) : null))(EPNUM.exec(base));
  // text after the S01E02 token, cleaned of release tags, is a decent title when TMDB has none
  const after = sxe ? base.slice(sxe.index + sxe[0].length) : base.replace(EPNUM, '');
  const rest = after.replace(/[._]/g, ' ').replace(/\b(2160p|1080p|720p|480p|web[- ]?dl|webrip|bluray|brrip|hdtv|x26[45]|h[ .]?26[45]|hevc|aac|ddp?\d?[ .]?\d?|10bit|remux|amzn|nf)\b.*$/i, '').replace(/^[\s-]+|[\s-]+$/g, '');
  return { series: rel[0], season, n, rest };
}

/** "Breaking Bad (2008)" → { title: "Breaking Bad", year: "2008" } */
const splitName = (raw) => {
  const clean = raw.replace(/[._]/g, ' ');
  const ym = /^(.*?)[\s(\[]*((?:19|20)\d\d)\b/.exec(clean);
  return { title: ((ym ? ym[1] : clean).trim() || clean), year: ym?.[2] };
};

const sha = (p) => crypto.createHash('sha1').update(p).digest('hex').slice(0, 12);

/** Episodes of one series, in watching order. */
export const episodesOf = (sid) => db.media.filter((m) => m.ep?.sid === sid).sort((a, b) => a.ep.s - b.ep.s || a.ep.n - b.ep.n);

/** Mark open requests as done when the movie now exists in the library. Returns how many changed. */
export function markUploaded() {
  let n = 0;
  for (const r of db.reqs) {
    if (r.status === 'done' || r.status === 'declined') continue;
    const name = norm((r.title || '').replace(/\(?\b(?:19|20)\d\d\b\)?/, ''));
    const m = db.media.find((x) => x.type === 'video' && !x.ep && ((r.tmdb && x.tmdb === r.tmdb) || (name && sim(name, x.title) > 0.92)));
    if (m) { r.status = 'done'; r.doneAt = Date.now(); r.mediaId = m.id; n++; }
  }
  return n;
}

/**
 * Walk every library folder: add new files (with TMDB metadata), refresh subtitles, upgrade old metadata,
 * drop entries whose files are gone. Folder name + year ("Inception (2010)") is used for matching.
 * TV shows (Series/Season/Episode, see episodeInfo) become ONE `type:'series'` entry plus one `type:'video'` entry per
 * episode (flagged with `ep`); the home screen only lists the series, the series page lists seasons and episodes.
 */
export async function scanLibraries() {
  let added = 0;
  const byPath = new Map(db.media.map((m) => [m.path, m]));
  const alive = new Set();
  const seasons = new Map(); // "seriesId:season" → TMDB season data (one request per season per scan)

  /** Find or create the series entry for a folder directly inside a library. */
  const ensureSeries = async (lib, folderName) => {
    const folder = path.join(lib.path, folderName);
    let ser = byPath.get(folder);
    const { title, year } = splitName(folderName);
    const key = slug(folderName);
    if (!ser) {
      ser = { id: sha(folder), key, v: 2, path: folder, type: 'series', title, year, added: Date.now(), pop: 0, rating: 0, genres: [], cast: [], gallery: [], watch: {}, subs: [] };
      db.media.push(ser); byPath.set(folder, ser); added++;
    }
    ser.adir = artDir(path.join(folder, '_'));
    if (!ser.tmdb && env.TMDB_KEY) Object.assign(ser, await fetchSeriesMetadata(title, year, key, ser.adir));
    return ser;
  };

  /** Copy TMDB episode details (name, description, still image, runtime) onto an episode entry. */
  const fillEpisode = async (ep, ser) => {
    if (!ser.tmdb || ep.ep.n == null) return;
    const sk = `${ser.id}:${ep.ep.s}`;
    if (!seasons.has(sk)) seasons.set(sk, await fetchSeason(ser.tmdb, ep.ep.s, ser.key, ser.adir));
    const d = seasons.get(sk)[ep.ep.n];
    if (!d) return;
    Object.assign(ep, {
      title: d.title || ep.title, overview: d.overview || ep.overview, runtime: d.runtime || ep.runtime || ser.runtime, rating: d.rating || 0,
      year: (d.air || '').slice(0, 4) || ep.year, air: d.air, thumb: d.still || ser.thumb, backdrop: d.still || ser.backdrop, adir: ser.adir,
    });
  };

  for (const lib of db.libs) {
    if (!fs.existsSync(lib.path)) continue;
    for (const p of walk(lib.path)) {
      const isAudio = AUDIO.test(p);
      if (!isAudio && !VIDEO.test(p)) continue;
      alive.add(p);
      const base = path.basename(p, path.extname(p));
      const key = slug(base);
      const epi = isAudio ? null : episodeInfo(path.relative(lib.path, p).split(path.sep));
      let known = byPath.get(p);
      if (known && !!known.ep !== !!epi) { db.media = db.media.filter((x) => x !== known); byPath.delete(p); known = undefined; } // movie ↔ episode: rebuild

      if (epi) {
        const ser = await ensureSeries(lib, epi.series);
        alive.add(ser.path);
        if (known) {
          if (known.probed !== 3) { Object.assign(known, await probeFile(p), { probed: 3 }); } // v3 = also knows audio codec + duration
          known.subs = subsFor(known);
          if (!known.overview) await fillEpisode(known, ser);
          continue;
        }
        const sid = ser.id;
        const n = epi.n ?? 1 + Math.max(0, ...db.media.filter((x) => x.ep?.sid === sid && x.ep.s === epi.season).map((x) => x.ep.n || 0));
        const { embedded, ax, dur } = await probeFile(p);
        const ep = {
          id: sha(p), key, v: 2, path: p, type: 'video', title: epi.rest.length > 2 ? epi.rest : `Episode ${n}`, year: ser.year, added: Date.now(),
          pop: 0, rating: 0, genres: ser.genres || [], cert: ser.cert, cast: [], gallery: [], watch: {}, runtime: ser.runtime,
          ep: { sid, s: epi.season ?? 1, n }, sname: ser.title, adir: ser.adir, thumb: ser.thumb, backdrop: ser.backdrop, embedded, ax, dur, probed: 3, subs: [...subtitlesOf(p), ...embedded],
        };
        await fillEpisode(ep, ser);
        ser.added = Math.max(ser.added || 0, ep.added);
        db.media.push(ep); byPath.set(p, ep); added++;
        continue;
      }

      if (known) {
        if (!isAudio) {
          if (known.probed !== 3) { Object.assign(known, await probeFile(p), { probed: 3 }); } // v3 = also knows audio codec + duration
          known.subs = subsFor(known);
          if (known.v !== 2) { known.key = key; known.v = 2; Object.assign(known, { cast: [], gallery: [], watch: {} }, await fetchMetadata(known.title, known.year, key, p)); }
        }
        continue;
      }
      const raw = (path.dirname(p) === lib.path ? base : path.basename(path.dirname(p))).replace(/[._]/g, ' ');
      const ym = /^(.*?)[\s(\[]*((?:19|20)\d\d)\b/.exec(raw);
      const title = (ym ? ym[1] : raw).trim() || base;
      const year = ym?.[2];
      const meta = isAudio ? {} : await fetchMetadata(title, year, key, p);
      const { embedded, ax, dur } = isAudio ? { embedded: [], ax: false, dur: 0 } : await probeFile(p);
      db.media.push({
        id: sha(p), key, v: 2, path: p,
        type: isAudio ? 'audio' : 'video', title: isAudio ? base : title, year, added: Date.now(),
        pop: 0, rating: 0, genres: [], cast: [], gallery: [], watch: {}, ...meta, embedded, ax, dur, probed: 3, subs: isAudio ? [] : [...subtitlesOf(p), ...embedded],
      });
      added++;
    }
  }
  db.media = db.media.filter((m) => alive.has(m.path));
  invalidateMedia();
  const fulfilled = markUploaded();
  return { added, total: db.media.length, fulfilled };
}
