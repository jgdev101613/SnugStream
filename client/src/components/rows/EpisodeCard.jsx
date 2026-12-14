import { Check, Play } from 'lucide-react';
import { Img } from '../ui/Img';
import { A } from '../../lib/api';
import { useC } from '../../lib/context';

/** Episode card for a series page: same size as the home-screen cards, with the description under the picture. */
export function EpisodeCard({m}){const{play,st}=useC(),p=st.pos[m.id],pc=p&&p.d?Math.min(100,p.t/p.d*100):0,done=pc>=95,img=A(m.thumb||m.backdrop);
 return<button onClick={()=>play(m.id)} className="group/ep flex w-[72vw] flex-none flex-col gap-2 text-left transition-transform duration-300 hover:-translate-y-1 sm:w-[42vw] md:w-[27vw] lg:w-[21vw] xl:w-[16vw]">
  <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-card shadow-lg group-hover/ep:shadow-2xl">
   {img?<Img src={img} alt={m.title} cls="h-full w-full"/>:<div className="grid h-full w-full place-items-center bg-gradient-to-br from-brand to-zinc-900 text-4xl font-black text-white/80">{m.ep.n}</div>}
   <span className="absolute left-2 top-2 rounded-md bg-black/70 px-2 py-0.5 text-xs font-bold text-white">E{m.ep.n}</span>
   {done&&<span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-brand text-white" title="Watched"><Check size={14}/></span>}
   <span className="absolute inset-0 grid place-items-center bg-black/40 text-white opacity-0 transition-opacity group-hover/ep:opacity-100"><Play size={34} fill="currentColor"/></span>
   {pc>0&&!done&&<i className="absolute bottom-0 left-0 h-1 bg-brand" style={{width:pc+'%'}}/>}</div>
  <div className="min-w-0 px-0.5"><b className="block truncate text-sm md:text-base">{m.ep.n}. {m.title}</b>
   <span className="block text-xs text-mut">{[m.runtime>0&&m.runtime+' min',m.air].filter(Boolean).join(' · ')}</span>
   <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-mut">{m.overview||'No description available.'}</p></div></button>}
