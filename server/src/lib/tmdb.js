/**
 * lib/tmdb.js: TMDB metadata + artwork.
 * Artwork and a `<name>.meta2.json` are stored INSIDE each movie's folder (.snugstream/) so metadata travels
 * with the files. If that folder is read-only we fall back to server/data/art.
 */
import fs from 'fs';
import path from 'path';
import { env, DATA_DIR } from '../config.js';
import { sim } from './util.js';

const API = 'https://api.themoviedb.org/3';
export const IMG = 'https://image.tmdb.org/t/p/';

/** GET a TMDB endpoint (always English). */
export const tmdb = (url) => fetch(`${API}${url}${url.includes('?') ? '&' : '?'}api_key=${env.TMDB_KEY}&language=en-US`).then((r) => r.json());

/** Folder where this movie's metadata/artwork lives. */
export function artDir(moviePath) {
  const dir = path.join(path.dirname(moviePath), '.snugstream');
  try { fs.mkdirSync(dir, { recursive: true }); fs.accessSync(dir, fs.constants.W_OK); return dir; }
  catch { const fallback = path.join(DATA_DIR, 'art'); fs.mkdirSync(fallback, { recursive: true }); return fallback; }
}

/** Download an image once; returns the file name or null. */
async function saveImage(url, dir, name) {
  const file = path.join(dir, name);
  try {
    if (!fs.existsSync(file)) fs.writeFileSync(file, Buffer.from(await (await fetch(url)).arrayBuffer()));
    return name;
  } catch { return null; }
}

/**
 * Find the best TMDB match for a title (+year) and download metadata and artwork.
 * Best match = title similarity + year bonus + a little popularity. Returns {} when nothing matches.
 */
export async function fetchMetadata(title, year, key, moviePath) {
  if (!env.TMDB_KEY) return {};
  const dir = artDir(moviePath);
  const cacheFile = path.join(dir, `${key}.meta2.json`);
  if (fs.existsSync(cacheFile)) { try { return JSON.parse(fs.readFileSync(cacheFile, 'utf8')); } catch { /* refetch */ } }
  try {
    const found = await tmdb(`/search/movie?include_adult=false&query=${encodeURIComponent(title)}${year ? `&year=${year}` : ''}`);
    const best = (found.results || [])
      .map((r) => ({ r, s: sim(title, r.title) + (year && r.release_date?.startsWith(year) ? 0.2 : 0) + Math.min(r.popularity || 0, 100) / 1e4 }))
      .sort((a, b) => b.s - a.s)[0];
    if (!best || best.s < 0.5) return {};

    const x = await tmdb(`/movie/${best.r.id}?append_to_response=videos,credits,images,release_dates&include_image_language=en,null&include_video_language=en`);
    const trailer = x.videos?.results?.find((v) => v.site === 'YouTube' && v.type === 'Trailer');
    const cert = x.release_dates?.results?.find((r) => r.iso_3166_1 === 'US')?.release_dates?.find((z) => z.certification)?.certification;

    const cast = [];
    for (const c of (x.credits?.cast || []).slice(0, 12)) {
      cast.push({ n: c.name, c: c.character, p: c.profile_path ? await saveImage(IMG + 'w185' + c.profile_path, dir, `${key}.cast-${c.id}.jpg`) : null });
    }
    const gallery = [];
    for (const [i, b] of (x.images?.backdrops || []).slice(0, 8).entries()) {
      const g = await saveImage(IMG + 'w780' + b.file_path, dir, `${key}.gallery-${i}.jpg`);
      if (g) gallery.push(g);
    }
    const result = {
      tmdb: x.id, title: x.title, year: (x.release_date || '').slice(0, 4), tagline: x.tagline, overview: x.overview,
      rating: x.vote_average, votes: x.vote_count, pop: x.popularity, runtime: x.runtime, lang: x.original_language, cert,
      genres: (x.genres || []).map((g) => g.name), trailer: trailer?.key,
      director: x.credits?.crew?.find((c) => c.job === 'Director')?.name,
      cast, gallery,
      // Right-sized variants: poster w500 (movie page) + w342 (grids); backdrop w1280 (hero) + w780 (cards)
      poster: x.poster_path ? await saveImage(IMG + 'w500' + x.poster_path, dir, key + '.poster.jpg') : null,
      pthumb: x.poster_path ? await saveImage(IMG + 'w342' + x.poster_path, dir, key + '.pthumb.jpg') : null,
      backdrop: x.backdrop_path ? await saveImage(IMG + 'w1280' + x.backdrop_path, dir, key + '.backdrop.jpg') : null,
      thumb: x.backdrop_path ? await saveImage(IMG + 'w780' + x.backdrop_path, dir, key + '.thumb.jpg') : null,
    };
    fs.writeFileSync(cacheFile, JSON.stringify(result));
    return result;
  } catch { return {}; }
}

/**
 * TV show metadata + artwork. Same layout as movies; files live in <series folder>/.snugstream/ (key = slug of the folder name).
 * `dir` is the art folder (see artDir). Returns {} when TMDB has no good match or no key is configured.
 */
export async function fetchSeriesMetadata(title, year, key, dir) {
  if (!env.TMDB_KEY) return {};
  const cacheFile = path.join(dir, `${key}.meta2.json`);
  if (fs.existsSync(cacheFile)) { try { return JSON.parse(fs.readFileSync(cacheFile, 'utf8')); } catch { /* refetch */ } }
  try {
    const found = await tmdb(`/search/tv?include_adult=false&query=${encodeURIComponent(title)}${year ? `&first_air_date_year=${year}` : ''}`);
    const best = (found.results || [])
      .map((r) => ({ r, s: sim(title, r.name) + (year && r.first_air_date?.startsWith(year) ? 0.2 : 0) + Math.min(r.popularity || 0, 100) / 1e4 }))
      .sort((a, b) => b.s - a.s)[0];
    if (!best || best.s < 0.5) return {};

    const x = await tmdb(`/tv/${best.r.id}?append_to_response=videos,credits,images,content_ratings&include_image_language=en,null&include_video_language=en`);
    const trailer = x.videos?.results?.find((v) => v.site === 'YouTube' && v.type === 'Trailer') || x.videos?.results?.find((v) => v.site === 'YouTube');
    const cast = [];
    for (const c of (x.credits?.cast || []).slice(0, 12)) {
      cast.push({ n: c.name, c: c.character, p: c.profile_path ? await saveImage(IMG + 'w185' + c.profile_path, dir, `${key}.cast-${c.id}.jpg`) : null });
    }
    const gallery = [];
    for (const [i, b] of (x.images?.backdrops || []).slice(0, 8).entries()) {
      const g = await saveImage(IMG + 'w780' + b.file_path, dir, `${key}.gallery-${i}.jpg`);
      if (g) gallery.push(g);
    }
    const result = {
      tmdb: x.id, title: x.name, year: (x.first_air_date || '').slice(0, 4), tagline: x.tagline, overview: x.overview,
      rating: x.vote_average, votes: x.vote_count, pop: x.popularity, runtime: x.episode_run_time?.[0] || 0, lang: x.original_language,
      cert: x.content_ratings?.results?.find((r) => r.iso_3166_1 === 'US')?.rating,
      genres: (x.genres || []).map((g) => g.name), trailer: trailer?.key, director: (x.created_by || []).map((c) => c.name).join(', ') || undefined,
      cast, gallery,
      poster: x.poster_path ? await saveImage(IMG + 'w500' + x.poster_path, dir, key + '.poster.jpg') : null,
      pthumb: x.poster_path ? await saveImage(IMG + 'w342' + x.poster_path, dir, key + '.pthumb.jpg') : null,
      backdrop: x.backdrop_path ? await saveImage(IMG + 'w1280' + x.backdrop_path, dir, key + '.backdrop.jpg') : null,
      thumb: x.backdrop_path ? await saveImage(IMG + 'w780' + x.backdrop_path, dir, key + '.thumb.jpg') : null,
    };
    fs.writeFileSync(cacheFile, JSON.stringify(result));
    return result;
  } catch { return {}; }
}

/**
 * One season of a TV show: { [episodeNumber]: { title, overview, runtime, air, rating, still } }. Stills are saved next to the
 * show's artwork as <key>.s<season>e<ep>.jpg. Cached in <key>.s<season>.json, so TMDB is only asked once per season.
 */
export async function fetchSeason(tvId, season, key, dir) {
  if (!env.TMDB_KEY || !tvId) return {};
  const cacheFile = path.join(dir, `${key}.s${season}.json`);
  if (fs.existsSync(cacheFile)) { try { return JSON.parse(fs.readFileSync(cacheFile, 'utf8')); } catch { /* refetch */ } }
  try {
    const j = await tmdb(`/tv/${tvId}/season/${season}`);
    if (!j.episodes) return {};
    const out = {};
    await Promise.all(j.episodes.map(async (e) => {
      out[e.episode_number] = {
        title: e.name, overview: e.overview, runtime: e.runtime || 0, air: e.air_date, rating: e.vote_average,
        still: e.still_path ? await saveImage(IMG + 'original' + e.still_path, dir, `${key}.s${season}e${e.episode_number}.jpg`) : null,
      };
    }));
    fs.writeFileSync(cacheFile, JSON.stringify(out));
    return out;
  } catch { return {}; }
}

/** Poster/backdrop PATHS for a movie request (stored as paths; images are proxied by /api/timg). */
export async function searchRequestArt(title) {
  if (!env.TMDB_KEY) return {};
  try {
    const ym = /\b((?:19|20)\d\d)\b/.exec(title);
    const name = title.replace(/\(?\b(?:19|20)\d\d\b\)?/, '').trim() || title;
    const found = await tmdb(`/search/movie?include_adult=false&query=${encodeURIComponent(name)}${ym ? `&year=${ym[1]}` : ''}`);
    const best = (found.results || []).map((x) => ({ x, s: sim(name, x.title) + Math.min(x.popularity || 0, 100) / 1e4 })).sort((a, b) => b.s - a.s)[0];
    if (!best || best.s <= 0.45) return {};
    return { tmdb: best.x.id, poster: (best.x.poster_path || '').slice(1) || undefined, backdrop: (best.x.backdrop_path || '').slice(1) || undefined, year: (best.x.release_date || '').slice(0, 4) };
  } catch { return {}; }
}
