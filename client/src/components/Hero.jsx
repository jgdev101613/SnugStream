import { useState, useEffect } from 'react';
import { Heart, Info, Play, Star, Volume2, VolumeX } from 'lucide-react';
import { Teaser } from './media/Teaser';
import { A, url } from '../lib/api';
import { bS, bW } from '../lib/classes';
import { useC } from '../lib/context';
import { episodes } from '../lib/series';

/** Full-screen featured carousel (poster thumbnails = slide picker; teaser video with optional sound). */
export function Hero({items}){const{play,like,st,pref,media}=useC(),[snd,setSnd]=useState(false),[i,setI]=useState(0),[tz,setTz]=useState(false),[ok,setOk]=useState(false),m=items[i],tm=m&&(m.type==='series'?episodes(media,m.id)[0]:m);
 useEffect(()=>{setTz(false);setOk(false);const a=setTimeout(()=>setTz(true),1600),b=setTimeout(()=>setI(x=>(x+1)%items.length),14000);return()=>{clearTimeout(a);clearTimeout(b)}},[i,items.length]);if(!m)return null;const lk=st.likes.includes(m.id),can=tz&&pref.hero&&ok;
 return<div className="relative h-[100svh] min-h-[480px] w-full lg:h-screen overflow-hidden bg-black text-white"><div key={m.id} className="absolute inset-0 animate-[fade_1s_ease]"><div className="absolute inset-0 bg-cover bg-center" style={{backgroundImage:`url(${A(m.backdrop||m.poster)})`}}/>
  {tz&&pref.hero&&tm&&<div className={`absolute inset-0 transition-opacity duration-1000 ${ok?'opacity-100':'opacity-0'}`}><Teaser m={tm} onPlay={()=>setOk(true)} muted={!snd}/></div>}</div>
  <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/25 to-transparent"/><div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg to-transparent"/>
  <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-6 px-4 pb-28 pt-24 md:flex-row md:items-end md:justify-between md:gap-8 md:px-12 md:pb-20"><div key={'i'+m.id} className="max-w-[92%] animate-[fadeUp_.7s_ease] md:max-w-xl"><span className="mb-3 inline-flex items-center gap-2 rounded-full bg-brand/90 px-3 py-1 text-xs font-bold tracking-wide"><Star size={12} fill="currentColor"/>FEATURED</span><h1 className="text-4xl font-extrabold leading-tight drop-shadow-lg md:text-6xl">{m.title}</h1>
   <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-zinc-200">{m.rating>0&&<span className="font-semibold text-green-400">{(m.rating*10).toFixed(0)}% Match</span>}{m.year&&<span>{m.year}</span>}{m.cert&&<span className="border border-white/60 px-1.5 text-xs">{m.cert}</span>}{m.runtime>0&&<span>{~~(m.runtime/60)}h {m.runtime%60}m</span>}</p>
   <p className="mt-3 line-clamp-3 text-zinc-100 md:text-lg">{m.overview}</p>
   <div className="mt-5 flex flex-wrap gap-3"><button className={bW} onClick={()=>play(m.id)}><Play size={20} fill="currentColor"/>Play</button><a href={'#/title/'+m.id} className={bS}><Info size={20}/>More info</a><button aria-label="My list" onClick={()=>like(m.id)} className={bS+' px-3'}><Heart size={20} fill={lk?'currentColor':'none'}/></button></div></div>
  <div className="flex flex-none items-center gap-4 self-end pt-3 md:pt-0"><button aria-label={snd?'Mute':'Unmute'} onClick={()=>setSnd(!snd)} className={`grid h-10 w-10 flex-none place-items-center rounded-full border border-white/70 bg-black/40 text-white hover:bg-white/20 ${can?'':'invisible'}`}>{snd?<Volume2 size={20}/>:<VolumeX size={20}/>}</button><div className="flex items-end gap-2">{items.map((it,k)=><button key={it.id} aria-label={it.title} title={it.title} onClick={()=>setI(k)} className={`relative flex-none overflow-hidden rounded-lg bg-zinc-800 transition-all duration-300 ${k===i?'h-14 w-10 ring-2 ring-white sm:h-16 sm:w-11':'h-11 w-8 opacity-60 hover:opacity-100 sm:h-12 sm:w-9'}`}>{(it.pthumb||it.poster||it.thumb)?<img src={A(it.pthumb||it.poster||it.thumb)} alt="" loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover"/>:<span className="grid h-full place-items-center text-white"><Play size={12}/></span>}</button>)}</div></div></div></div>}
/* ---------- home ---------- */
