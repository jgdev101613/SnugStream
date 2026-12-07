import { useState, useEffect } from 'react';
import { Globe, Lock } from 'lucide-react';
import { Av } from './ui/Av';
import { Img } from './ui/Img';
import { A, api } from '../lib/api';
import { bP } from '../lib/classes';
import { useC } from '../lib/context';

/** "Watching together now": public parties + private ones from your own account (polls every 8 s). */
export function Parties(){const{play,media}=useC(),[l,setL]=useState([]);useEffect(()=>{const f=()=>api('/parties',{quiet:1}).then(setL).catch(()=>{});f();const i=setInterval(f,8000);return()=>clearInterval(i)},[]);
 if(!l.length)return null;return<section className="mt-6 px-4 md:px-12"><h3 className="flex items-center gap-2 text-lg font-semibold"><span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75"/><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500"/></span>Watching together now</h3>
  <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{l.map(r=>{const m=media.find(x=>x.id===r.media);return m&&<div key={r.id} className="flex min-w-0 flex-col gap-3 overflow-hidden rounded-2xl border border-line bg-card p-3 transition hover:border-brand sm:flex-row sm:items-center sm:gap-4"><div className="flex min-w-0 flex-1 items-center gap-3"><Img src={A(m.pthumb||m.poster||m.thumb)} cls="h-20 w-14 flex-none rounded-lg"/><div className="min-w-0 flex-1"><b className="block truncate">{m.title}</b><small className="block truncate text-mut">{r.vis==='private'?<Lock size={11} className="mr-1 inline"/>:<Globe size={11} className="mr-1 inline"/>}{r.host}'s party · {r.members.length} watching</small><div className="mt-1.5 flex items-center -space-x-2">{r.members.slice(0,5).map((x,i)=><Av key={i} p={x} cls="h-7 w-7 rounded-full ring-2 ring-card"/>)}{r.members.length>5&&<span className="grid h-7 w-7 place-items-center rounded-full bg-zinc-600 text-[10px] font-bold text-white ring-2 ring-card">+{r.members.length-5}</span>}</div></div></div><button onClick={()=>play(r.media,r.id)} className={bP+' w-full flex-none sm:w-auto'}>Join</button></div>})}</div></section>}
