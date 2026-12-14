import { EpisodeCard } from './EpisodeCard';
import { Scroller } from './Scroller';
import { seasonName } from '../../lib/series';

/** One season of a series: title + horizontally scrolling episode cards (same scroller as the home screen rows). */
export function SeasonRow({s,eps}){return<section className="mt-2"><div className="flex items-baseline gap-3 px-4 md:px-12"><h3 className="text-lg font-semibold md:text-xl">{seasonName(s)}</h3><span className="text-xs text-mut">{eps.length} episode{eps.length===1?'':'s'}</span></div><Scroller>{eps.map(e=><EpisodeCard key={e.id} m={e}/>)}</Scroller></section>}
