import { useState, useEffect } from 'react';
import { ArrowLeft, Play, User, Users } from 'lucide-react';
import { Lightbox } from '../components/Lightbox';
import { ListMenu } from '../components/ListMenu';
import { Ring } from '../components/Ring';
import { TrailerModal } from '../components/TrailerModal';
import { Watch } from '../components/WhereToWatch';
import { Row } from '../components/rows/Row';
import { Scroller } from '../components/rows/Scroller';
import { Img } from '../components/ui/Img';
import { Reveal } from '../components/ui/Reveal';
import { Sk } from '../components/ui/Skeleton';
import { A, api } from '../lib/api';
import { bP, bS, bW } from '../lib/classes';
import { useC } from '../lib/context';
import { fmt, lang } from '../lib/format';

/** Movie page: details, trailer modal, where to watch, cast, gallery lightbox, similar titles. */
export function Title({id}){const{media,st,like,play,loaded}=useC(),base=media.find(x=>x.id===id),[d,setD]=useState(null),[lb,setLb]=useState(null),[tr,setTr]=useState(false),m=base&&{...base,...(d||{})},[pt,setPt]=useState([]);useEffect(()=>{const f=()=>api('/parties',{quiet:1}).then(setPt).catch(()=>{});f();const i=setInterval(f,8000);return()=>clearInterval(i)},[]);const party=pt.find(x=>x.media===id);useEffect(()=>{setD(null);api('/media/'+id,{quiet:1}).then(setD).catch(()=>{})},[id]);
 if(!loaded)return<div className="px-4 pt-28 md:px-12"><Sk cls="h-[50vh]"/></div>;if(!m)return<div className="pt-32 text-center text-mut">Title not found</div>;
 const p=st.pos[id],res=p&&p.t>10&&p.t<p.d*.95,liked=st.likes.includes(id),sim=media.filter(x=>x.id!==id&&x.type==='video'&&x.genres.some(g=>m.genres.includes(g))).slice(0,14),up=(i,t)=>({style:{animationDelay:i*90+'ms'},className:'animate-[fadeUp_.7s_ease_both] '+(t||'')});
 return<div className="pb-32 md:pb-12">
  <div className="absolute inset-x-0 top-0 -z-0 h-[88vh] overflow-hidden bg-black"><img src={A(m.backdrop||m.poster)} alt="" className="h-full w-full animate-[kenburns_28s_ease-in-out_infinite_alternate] object-cover opacity-70"/><div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent"/><div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-bg via-bg/80 to-transparent"/></div>
  <div className="relative px-4 pt-20 md:px-12 md:pt-32"><a href="#/" className="inline-flex items-center gap-2 rounded-full bg-black/50 px-4 py-2 text-sm font-semibold text-white hover:bg-black/70"><ArrowLeft size={16}/>Back</a>
   <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:gap-12">{m.poster&&<img src={A(m.poster)} alt="" {...up(0,'hidden w-60 flex-none self-start rounded-2xl shadow-2xl shadow-black/60 ring-1 ring-white/10 transition duration-500 hover:rotate-2 hover:scale-105 md:block xl:w-72')}/>}
    <div className="min-w-0 flex-1 text-white"><h1 {...up(1,'break-words text-4xl font-extrabold leading-[1.05] tracking-tight drop-shadow-lg md:text-7xl')}>{m.title}</h1>{m.tagline&&<p {...up(2,'mt-3 italic text-violet-200')}>“{m.tagline}”</p>}
     <div {...up(3,'mt-5 flex flex-wrap items-center gap-4')}>{m.rating>0&&<Ring v={m.rating}/>}<div className="text-sm"><b className="block">Global score</b><span className="text-zinc-300">{m.votes?.toLocaleString('en-US')} votes</span></div><span className="hidden h-8 w-px bg-white/20 sm:block"/>{m.year&&<span>{m.year}</span>}{m.cert&&<span className="border border-white/50 px-1.5 text-xs">{m.cert}</span>}{m.runtime>0&&<span>{~~(m.runtime/60)}h {m.runtime%60}m</span>}{m.lang&&<span>{lang(m.lang)}</span>}</div>
     <div {...up(4,'mt-4 flex flex-wrap gap-2')}>{m.genres.map(g=><span key={g} className="rounded-full border border-white/25 px-3 py-1 text-xs">{g}</span>)}</div>
     <p {...up(5,'mt-5 max-w-3xl leading-relaxed text-zinc-100 md:text-lg')}>{m.overview||'No description available.'}</p>
     <div {...up(6,'mt-6 flex flex-wrap gap-3')}><button className={bP+' !px-7 !py-3 text-lg'} onClick={()=>play(id)}><Play size={22} fill="currentColor"/>{res?`Resume ${fmt(p.t)}`:'Play'}</button>{m.type==='video'&&<button className={bS+' !py-3'} onClick={()=>party?play(id,party.id):play(id,{create:'private'})}><Users size={18}/>{party?`Join ${party.host}’s party`:'Watch together'}</button>}<ListMenu id={id}/>{m.trailer&&<button className={bW+' !py-3'} onClick={()=>setTr(true)}><Play size={18} fill="currentColor"/>Watch trailer</button>}</div></div></div>
   <div className="mt-14 grid gap-12">
    <Reveal><Watch m={m}/></Reveal>
    {m.cast?.length>0&&<Reveal><h3 className="text-xl font-bold">Cast</h3><div className="-mx-4 md:-mx-12"><Scroller>{m.cast.map(c=><div key={c.n} className="group w-28 flex-none text-center transition hover:-translate-y-1 md:w-36">{c.p?<Img src={A(c.p)} cls="aspect-[3/4] w-full rounded-2xl shadow-lg"/>:<div className="grid aspect-[3/4] w-full place-items-center rounded-2xl bg-card"><User/></div>}<b className="mt-2 block text-sm">{c.n}</b><small className="text-mut">{c.c}</small></div>)}</Scroller></div></Reveal>}
    <Reveal><h3 className="mb-4 text-xl font-bold">Details</h3><div className="grid grid-cols-2 gap-4 rounded-2xl border border-line bg-card p-5 md:grid-cols-3 xl:grid-cols-6">{[['Director',m.director],['Runtime',m.runtime&&m.runtime+' min'],['Language',m.lang&&lang(m.lang)],['Rated',m.cert],['Global score',m.rating&&m.rating.toFixed(1)+' / 10'],['Subtitles',m.subs.length?m.subs.map(s=>s.label).join(', '):'None found']].filter(x=>x[1]).map(([k,v])=><div key={k}><small className="text-mut">{k}</small><b className="block">{v}</b></div>)}</div></Reveal>
    {m.gallery?.length>0&&<Reveal><h3 className="mb-4 text-xl font-bold">Gallery <small className="ml-2 text-xs font-normal text-mut">tap to enlarge</small></h3><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{m.gallery.map((g,i)=><button key={i} onClick={()=>setLb(i)} className={`group overflow-hidden rounded-xl ${i===0?'col-span-2 row-span-2':''}`}><img loading="lazy" src={A(g)} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-110"/></button>)}</div></Reveal>}
   </div></div><div className="relative mt-6"><Row t="More like this" items={sim}/></div>{lb!==null&&<Lightbox imgs={m.gallery} i={lb} setI={setLb}/>}{tr&&m.trailer&&<TrailerModal id={m.trailer} title={m.title} onClose={()=>setTr(false)}/>}</div>}
/* ---------- requests ---------- */
