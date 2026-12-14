/**
 * lib/mediaView.js: how media documents are exposed to the browser + the list cache.
 *  - mediaList()   light items for the library grid (no cast/gallery/watch data)
 *  - mediaDetail() full item for the movie page
 * Local file paths never leave the server. Artwork becomes /api/art/:id/:file URLs.
 */
import { db, markMediaDirty } from '../db/store.js';

let cache = null;
/** Call after ANY change to db.media (scan, subtitles, admin edits). */
export const invalidateMedia = () => { cache = null; markMediaDirty(); };

export const findMedia = (id) => db.media.find((m) => m.id === id);

const artUrl = (m, f) => (!f ? f : f.startsWith('/') ? f : `/api/art/${m.id}/${encodeURIComponent(f)}`);

export function mediaDetail(m) {
  const { path: _path, watch: _watch, adir: _adir, ...rest } = m;
  return {
    ...rest,
    poster: artUrl(m, m.poster), pthumb: artUrl(m, m.pthumb), backdrop: artUrl(m, m.backdrop), thumb: artUrl(m, m.thumb),
    gallery: (m.gallery || []).map((f) => artUrl(m, f)),
    cast: (m.cast || []).map((c) => ({ ...c, p: artUrl(m, c.p) })),
    subs: m.subs.map((x, i) => ({ i, label: x.label, embedded: !!x.embedded })),
  };
}

function mediaListItem(m) {
  const { watch, gallery, cast, ...rest } = mediaDetail(m);
  return { ...rest, cn: cast.map((c) => c.n) }; // cn = cast names, for search
}

export const mediaList = () => {
  if (cache) return cache;
  // seasons / episodes per series, so the home screen can say "3 seasons · 24 episodes" without loading every episode
  const stats = new Map();
  for (const m of db.media) if (m.ep) { const x = stats.get(m.ep.sid) || { s: new Set(), n: 0 }; x.s.add(m.ep.s); x.n++; stats.set(m.ep.sid, x); }
  return (cache = db.media.map((m) => {
    const it = mediaListItem(m), x = m.type === 'series' && stats.get(m.id);
    return x ? { ...it, sc: x.s.size, ec: x.n } : it;
  }));
};
