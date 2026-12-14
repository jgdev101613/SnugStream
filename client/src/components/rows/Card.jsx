import { useState, useRef } from 'react';
import { Play, Volume2, X } from 'lucide-react';
import { Teaser } from '../media/Teaser';
import { Img } from '../ui/Img';
import { A } from '../../lib/api';
import { useC } from '../../lib/context';

/** Landscape title card: hover teaser (random timestamp), progress bar, optional remove (✕) button. */
export function Card({m,onRemove}){const{pref,st,play}=useC(),[h,setH]=useState(false),t=useRef(),p=st.pos[m.id],pc=p&&p.d?p.t/p.d*100:0,img=A(m.thumb||m.backdrop||m.pthumb||m.poster);
 return<a href={m.type==='audio'?undefined:'#/title/'+(m.ep?m.ep.sid:m.id)} draggable={false} onClick={m.type==='audio'?()=>play(m.id):undefined} className="group relative aspect-video w-[72vw] flex-none overflow-hidden rounded-xl bg-card shadow-lg transition-transform duration-300 hover:z-20 hover:scale-110 hover:shadow-2xl sm:w-[42vw] md:w-[27vw] lg:w-[21vw] xl:w-[16vw]"
  onMouseEnter={()=>{if(pref.teaser&&m.type==='video'&&matchMedia('(hover:hover)').matches)t.current=setTimeout(()=>setH(true),600)}} onMouseLeave={()=>{clearTimeout(t.current);setH(false)}}>
  {img?<Img src={img} alt={m.title} cls="h-full w-full"/>:<div className="grid h-full w-full place-content-center justify-items-center gap-1 bg-gradient-to-br from-brand to-zinc-900 p-2 text-center text-white">{m.type==='audio'?<Volume2/>:<Play/>}<span className="text-xs font-semibold">{m.title}</span></div>}
  {m.type==='series'&&<span className="absolute left-2 top-2 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white">SERIES</span>}{h&&<Teaser m={m}/>}{onRemove&&<button aria-label="Remove" title="Remove" onClick={e=>{e.preventDefault();e.stopPropagation();onRemove(m.id)}} className="absolute right-1.5 top-1.5 z-10 grid h-7 w-7 place-items-center rounded-full bg-black/75 text-white transition hover:bg-brand group-hover:opacity-100 md:opacity-0"><X size={15}/></button>}
  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2.5 pt-8 text-xs text-white transition-opacity group-hover:opacity-100 md:opacity-0"><b className="block truncate text-base md:text-sm">{m.ep?m.sname:m.title}</b><span className="hidden opacity-80 md:inline">{m.ep?`S${m.ep.s} E${m.ep.n} · ${m.title}`:m.type==='series'?`${m.sc||0} season${m.sc===1?'':'s'} · ${m.ec||0} episodes`:<>{m.rating?`★ ${m.rating.toFixed(1)} · `:''}{m.year} {m.genres.slice(0,2).join(' • ')}</>}</span></div>
  {pc>0&&<i className="absolute bottom-0 left-0 h-1 bg-brand" style={{width:pc+'%'}}/>}</a>}
