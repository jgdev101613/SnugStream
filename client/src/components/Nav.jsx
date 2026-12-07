import { useState, useEffect } from 'react';
import { Bookmark, Home as HomeI, MessageSquarePlus, Search as SearchI, Settings as SetI, ShieldCheck, Shuffle, Users } from 'lucide-react';
import { Av } from './ui/Av';
import { Logo } from './ui/Logo';
import { api } from '../lib/api';
import { useC } from '../lib/context';
import { Home } from '../pages/Home';
import { Search } from '../pages/Search';
import { Settings } from '../pages/Settings';

/** Desktop top bar + mobile floating icon pill + "More" bottom sheet (locks page scroll while open). */
export function Nav({route,onSurprise}){const{me,setGate}=useC(),[sc,setSc]=useState(false),[dot,setDot]=useState(false),[more,setMore]=useState(false),pr=me.profiles.find(p=>p.id===localStorage.pf);
 useEffect(()=>{const f=()=>setSc(scrollY>30);f();addEventListener('scroll',f);return()=>removeEventListener('scroll',f)},[]);
 useEffect(()=>{setMore(false);if(me.role!=='admin')return;const f=()=>api('/admin/logs?limit=1',{quiet:1}).then(x=>setDot(!!x.items[0]&&x.items[0].t>(+localStorage.logSeen||0))).catch(()=>{});f();const i=setInterval(f,20000);return()=>clearInterval(i)},[route]);
 useEffect(()=>{if(!more)return;const h=document.documentElement,b=document.body,ph=h.style.overflow,pb=b.style.overflow;h.style.overflow=b.style.overflow='hidden';return()=>{h.style.overflow=ph;b.style.overflow=pb}},[more]);
 const items=[['/',HomeI,'Home'],['/search',SearchI,'Search'],['/mylist',Bookmark,'My List'],['/requests',MessageSquarePlus,'Requests'],...(me.role==='admin'?[['/admin',ShieldCheck,'Admin']]:[]),['/settings',SetI,'Settings']],act=r=>r==='/'?route==='/'||route.startsWith('/title'):route.startsWith(r),top=route==='/'&&!sc;
 const av=<button onClick={()=>setGate(true)} title="Switch profile" aria-label="Switch profile" className="flex-none"><Av p={pr} cls="h-9 w-9 rounded-full ring-2 ring-transparent transition hover:ring-brand"/></button>,dt=<span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-bg"/>;
 return<><header className={`fixed inset-x-0 top-0 z-50 hidden h-16 items-center gap-6 px-6 transition-all duration-300 md:flex xl:gap-8 xl:px-12 ${top?'bg-gradient-to-b from-black/80 to-transparent text-white':'border-b border-line bg-bg/95 text-fg'}`}><a href="#/" aria-label="Snugstream" className="flex-none"><Logo cls="h-8 w-auto"/></a>
  <nav className="flex min-w-0 items-center gap-1 xl:gap-2">{items.map(([r,Ic,l])=><a key={r} href={'#'+r} className={`relative flex items-center gap-2 whitespace-nowrap px-2.5 py-2 text-sm transition after:absolute after:inset-x-2.5 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded after:bg-brand after:transition-transform after:duration-300 ${act(r)?'font-semibold after:scale-x-100':'opacity-75 after:scale-x-0 hover:opacity-100 hover:after:scale-x-50'}`}><Ic size={18} className={l==='Admin'?'text-amber-400':''}/><span className="hidden lg:inline">{l}</span>{l==='Admin'&&dot&&dt}</a>)}</nav><span className="flex-1"/>
  <button onClick={onSurprise} className="flex items-center gap-2 whitespace-nowrap rounded-full border border-current/30 px-4 py-1.5 text-sm font-medium opacity-90 transition hover:border-brand hover:text-brand hover:opacity-100"><Shuffle size={16}/><span className="hidden lg:inline">Surprise me</span></button>{av}</header>
  <nav aria-label="Main" className="fixed bottom-[max(.75rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 animate-[fadeUp_.5s_ease] items-center gap-1 rounded-full border border-white/15 bg-bg/80 p-1.5 shadow-2xl shadow-black/40 backdrop-blur-xl md:hidden">
   <MI r="/" Ic={HomeI} l="Home" on={act('/')}/><MI r="/search" Ic={SearchI} l="Search" on={act('/search')}/>
   <button onClick={onSurprise} aria-label="Surprise me" className="grid h-11 w-11 flex-none place-items-center rounded-full bg-gradient-to-br from-brand to-fuchsia-600 text-white shadow-lg shadow-brand/40 transition active:scale-90"><Shuffle size={20}/></button>
   <MI r="/mylist" Ic={Bookmark} l="My List" on={act('/mylist')}/>
   <button onClick={()=>setMore(true)} aria-label="More" className={`relative grid h-11 w-11 flex-none place-items-center rounded-full transition ${['/requests','/admin','/settings'].some(x=>act(x))?'ring-2 ring-brand':''}`}><Av p={pr} cls="h-8 w-8 rounded-full"/>{dot&&dt}</button></nav>
  {more&&<div className="fixed inset-0 z-[60] md:hidden" onClick={()=>setMore(false)}><div className="absolute inset-0 animate-[fade_.2s_ease] bg-black/60"/><div role="dialog" aria-label="More" onClick={e=>e.stopPropagation()} className="absolute inset-x-0 bottom-0 max-h-[85vh] animate-[fadeUp_.3s_ease] overflow-y-auto overscroll-contain rounded-t-3xl border-t border-line bg-bg px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3"><span className="mx-auto mb-3 block h-1 w-10 rounded-full bg-zinc-500/40"/>
   <div className="mb-2 flex items-center gap-3 px-2"><Av p={pr} cls="h-12 w-12 rounded-full"/><div className="min-w-0"><b className="block truncate">{pr?.name}</b><small className="text-mut">{me.username} · {me.role}</small></div></div>
   <div className="grid">{[['/requests',MessageSquarePlus,'Requests'],['/settings',SetI,'Settings'],...(me.role==='admin'?[['/admin',ShieldCheck,'Admin']]:[])].map(([r,Ic,l])=><a key={r} href={'#'+r} className="relative flex items-center gap-4 rounded-2xl p-4 text-base active:bg-card"><Ic size={22} className={l==='Admin'?'text-amber-400':'text-brand'}/>{l}{l==='Admin'&&dot&&<span className="h-2 w-2 rounded-full bg-red-500"/>}</a>)}
    <button onClick={()=>{setMore(false);setGate(true)}} className="flex items-center gap-4 rounded-2xl p-4 text-left text-base active:bg-card"><Users size={22} className="text-brand"/>Switch profile</button></div></div></div>}</>}

export const MI=({r,Ic,l,on})=><a href={'#'+r} aria-label={l} title={l} className={`grid h-11 w-11 flex-none place-items-center rounded-full transition-all duration-300 ${on?'bg-brand text-white shadow-lg shadow-brand/40':'text-mut'}`}><Ic size={21}/></a>;
