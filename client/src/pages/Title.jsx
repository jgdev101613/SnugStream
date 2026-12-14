import { useState, useEffect } from 'react';
import { ArrowLeft, Play, User, Users } from 'lucide-react';
import { Lightbox } from '../components/Lightbox';
import { ListMenu } from '../components/ListMenu';
import { Ring } from '../components/Ring';
import { TrailerModal } from '../components/TrailerModal';
import { Row } from '../components/rows/Row';
import { SeasonRow } from '../components/rows/SeasonRow';
import { Scroller } from '../components/rows/Scroller';
import { Img } from '../components/ui/Img';
import { Reveal } from '../components/ui/Reveal';
import { Sk } from '../components/ui/Skeleton';
import { A, api } from '../lib/api';
import { bP, bS, bW } from '../lib/classes';
import { useC } from '../lib/context';
import { fmt, lang } from '../lib/format';
import { nextEpisode, seasonsOf } from '../lib/series';

/** Movie / series page: details, trailer modal, seasons + episodes (series), cast, gallery lightbox, similar titles. */
export function Title({id}){const{media,st,like,play,loaded}=useC(),base=media.find(x=>x.id===id),[d,setD]=useState(null),[lb,setLb]=useState(null),[tr,setTr]=useState(false),m=base&&{...base,...(d||{})},[pt,setPt]=useState([]);useEffect(()=>{const f=()=>api('/parties',{quiet:1}).then(setPt).catch(()=>{});f();const i=setInterval(f,8000);return()=>clearInterval(i)},[]);const isSer=base?.type==='series',nxt=isSer?nextEpisode(media,st,id):null,seasons=isSer?seasonsOf(media,id):[],party=pt.find(x=>isSer?media.find(e=>e.id===x.media)?.ep?.sid===id:x.media===id);useEffect(()=>{setD(null);api('/media/'+id,{quiet:1}).then(setD).catch(()=>{})},[id]);
 if(!loaded)return<div className="px-4 pt-28 md:px-12"><Sk cls="h-[50vh]"/></div>;if(!m)return<div className="pt-32 text-center text-mut">Title not found</div>;
 const p=st.pos[isSer?nxt?.id:id],res=p&&p.t>10&&p.t<p.d*.95,liked=st.likes.includes(id),sim=media.filter(x=>x.id!==id&&!x.ep&&(x.type==='video'||x.type==='series')&&x.genres.some(g=>m.genres.includes(g))).slice(0,14),up=(i,t)=>({style:{animationDelay:i*90+'ms'},className:'animate-[fadeUp_.7s_ease_both] '+(t||'')});
 return<div className="pb-10">
  <div className="absolute inset-x-0 top-0 -z-0 h-[88vh] overflow-hidden bg-black"><img src={A(m.backdrop||m.poster)} alt="" className="h-full w-full animate-[kenburns_28s_ease-in-out_infinite_alternate] object-cover opacity-70"/><div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent"/><div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-bg via-bg/80 to-transparent"/></div>
  <div className="relative px-4 pt-20 md:px-12 md:pt-32"><a href={m.ep?'#/title/'+m.ep.sid:'#/'} className="inline-flex items-center gap-2 rounded-full bg-black/50 px-4 py-2 text-sm font-semibold text-white hover:bg-black/70"><ArrowLeft size={16}/>{m.ep?m.sname:'Back'}</a>
   <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:gap-12">{m.poster&&<img src={A(m.poster)} alt="" {...up(0,'hidden w-60 flex-none self-start rounded-2xl shadow-2xl shadow-black/60 ring-1 ring-white/10 transition duration-500 hover:rotate-2 hover:scale-105 md:block xl:w-72')}/>}
    <div className="min-w-0 flex-1 text-white"><h1 {...up(1,'break-words text-4xl font-extrabold leading-[1.05] tracking-tight drop-shadow-lg md:text-7xl')}>{m.title}</h1>{m.tagline&&<p {...up(2,'mt-3 italic text-violet-200')}>“{m.tagline}”</p>}
     <div {...up(3,'mt-5 flex flex-wrap items-center gap-4')}>{m.rating>0&&<Ring v={m.rating}/>}<div className="text-sm"><b className="block">Global score</b><span className="text-zinc-300">{m.votes?.toLocaleString('en-US')} votes</span></div><span className="hidden h-8 w-px bg-white/20 sm:block"/>{m.year&&<span>{m.year}</span>}{m.cert&&<span className="border border-white/50 px-1.5 text-xs">{m.cert}</span>}{isSer?(m.sc>0&&<span>{m.sc} season{m.sc===1?'':'s'} · {m.ec} episodes</span>):m.runtime>0&&<span>{~~(m.runtime/60)}h {m.runtime%60}m</span>}{m.lang&&<span>{lang(m.lang)}</span>}</div>
     <div {...up(4,'mt-4 flex flex-wrap gap-2')}>{m.genres.map(g=><span key={g} className="rounded-full border border-white/25 px-3 py-1 text-xs">{g}</span>)}</div>
     <p {...up(5,'mt-5 max-w-3xl leading-relaxed text-zinc-100 md:text-lg')}>{m.overview||'No description available.'}</p>
     <div {...up(6,'relative z-30 mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap')}><button className={bP+' col-span-2 w-full !px-7 !py-3 text-lg sm:col-auto sm:w-auto'} onClick={()=>play(id)} disabled={isSer&&!nxt}><Play size={22} fill="currentColor"/>{isSer?(nxt?`${res?'Resume':'Play'} S${nxt.ep.s} E${nxt.ep.n}${res?' · '+fmt(p.t):''}`:'No episodes yet'):res?`Resume ${fmt(p.t)}`:'Play'}</button>{(m.type==='video'||(isSer&&nxt))&&<button className={bS+' w-full !py-3 sm:w-auto'} onClick={()=>party?play(party.media,party.id):play(id,{create:'private'})}><Users size={18}/>{party?`Join ${party.host}’s party`:'Watch together'}</button>}<ListMenu id={id}/>{m.trailer&&<button className={bW+' col-span-2 w-full !py-3 sm:col-auto sm:w-auto'} onClick={()=>setTr(true)}><Play size={18} fill="currentColor"/>Watch trailer</button>}</div></div></div>
   <div className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-12">
    {isSer&&<div className="-mx-4 md:-mx-12">{seasons.length?seasons.map(x=><SeasonRow key={x.s} {...x}/>):<p className="px-4 text-mut md:px-12">No episodes found. Check the folder layout: Series / Season 1 / episode files.</p>}</div>}
    {m.cast?.length>0&&<Reveal><h3 className="text-xl font-bold">Cast</h3><div className="-mx-4 md:-mx-12"><Scroller>{m.cast.map(c=><div key={c.n} className="group w-28 flex-none text-center transition hover:-translate-y-1 md:w-36">{c.p?<Img src={A(c.p)} cls="aspect-[3/4] w-full rounded-2xl shadow-lg"/>:<div className="grid aspect-[3/4] w-full place-items-center rounded-2xl bg-card"><User/></div>}<b className="mt-2 block text-sm">{c.n}</b><small className="text-mut">{c.c}</small></div>)}</Scroller></div></Reveal>}
    <Reveal><h3 className="mb-4 text-xl font-bold">Details</h3><dl className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-2xl border border-line bg-card p-4 sm:grid-cols-3 sm:p-5 lg:grid-cols-5">{[[isSer?'Created by':'Director',m.director],[isSer?'Episode runtime':'Runtime',m.runtime&&m.runtime+' min'],['Language',m.lang&&lang(m.lang)],['Rated',m.cert],!isSer&&['Subtitles',m.subs.length?m.subs.slice(0,3).map(s=>s.label).join(', ')+(m.subs.length>3?` +${m.subs.length-3}`:''):'None found']].filter(x=>x&&x[1]).map(([k,v])=><div key={k} className="min-w-0"><dt className="text-xs text-mut">{k}</dt><dd className="break-words text-sm font-semibold">{v}</dd></div>)}</dl></Reveal>
    {m.gallery?.length>0&&<Reveal><h3 className="mb-4 text-xl font-bold">Gallery <small className="ml-2 text-xs font-normal text-mut">tap to enlarge</small></h3><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{m.gallery.map((g,i)=><button key={i} onClick={()=>setLb(i)} aria-label={`Open image ${i+1}`} className="group relative aspect-video overflow-hidden rounded-xl bg-card"><Img src={A(g)} cls="h-full w-full transition duration-500 group-hover:scale-110"/></button>)}</div></Reveal>}
   </div></div><div className="relative mt-6"><Row t="More like this" items={sim}/></div>{lb!==null&&<Lightbox imgs={m.gallery} i={lb} setI={setLb}/>}{tr&&m.trailer&&<TrailerModal id={m.trailer} title={m.title} onClose={()=>setTr(false)}/>}</div>}
/* ---------- requests ---------- */
