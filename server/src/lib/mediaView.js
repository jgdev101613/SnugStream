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
  const { path: _path, ...rest } = m;
  return {
    ...rest,
    poster: artUrl(m, m.poster), pthumb: artUrl(m, m.pthumb), backdrop: artUrl(m, m.backdrop), thumb: artUrl(m, m.thumb),
    gallery: (m.gallery || []).map((f) => artUrl(m, f)),
    cast: (m.cast || []).map((c) => ({ ...c, p: artUrl(m, c.p) })),
    subs: m.subs.map((x, i) => ({ i, label: x.label })),
  };
}

function mediaListItem(m) {
  const { watch, gallery, cast, ...rest } = mediaDetail(m);
  return { ...rest, cn: cast.map((c) => c.n) }; // cn = cast names, for search
}

export const mediaList = () => (cache ??= db.media.map(mediaListItem));
