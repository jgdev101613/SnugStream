/**
 * TV series helpers. A series is a media entry with type 'series'; its episodes are normal video entries flagged with
 * `ep: {sid, s, n}` (series id, season, episode number). Episodes are hidden from the home/search lists (see `top`).
 */

/** Items that belong in lists, rows and search: movies, music and whole series, but not single episodes. */
export const top = (media) => media.filter((m) => !m.ep);

/** Episodes of a series in watching order. */
export const episodes = (media, sid) => media.filter((m) => m.ep?.sid === sid).sort((a, b) => a.ep.s - b.ep.s || a.ep.n - b.ep.n);

/** [{ s: 1, eps: [...] }, …] */
export const seasonsOf = (media, sid) => {
  const by = new Map();
  episodes(media, sid).forEach((e) => (by.get(e.ep.s) || by.set(e.ep.s, []).get(e.ep.s)).push(e));
  return [...by].map(([s, eps]) => ({ s, eps }));
};

export const seasonName = (s) => (s === 0 ? 'Specials' : 'Season ' + s);

/** Started but not finished? (same rule the home screen uses for "Continue watching") */
export const inProgress = (p) => !!p && p.d && p.t > 10 && p.t < p.d * 0.95;
const finished = (p) => !!p && p.d && p.t >= p.d * 0.95;

/**
 * Which episode should "Play" start? The episode you were in the middle of, else the one after the last you finished,
 * else the first one.
 */
export function nextEpisode(media, st, sid) {
  const eps = episodes(media, sid);
  if (!eps.length) return null;
  const seen = eps.filter((e) => st.pos[e.id]).sort((a, b) => st.pos[b.id].at - st.pos[a.id].at);
  const cur = seen.find((e) => inProgress(st.pos[e.id]));
  if (cur) return cur;
  const last = seen.find((e) => finished(st.pos[e.id]));
  if (last) return eps[eps.indexOf(last) + 1] || eps[0];
  return eps[0];
}
