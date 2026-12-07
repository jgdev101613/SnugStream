import { useState } from 'react';
import { Bookmark, Search as SearchI, Trash2 } from 'lucide-react';
import { Img } from '../components/ui/Img';
import { Page } from '../components/ui/Page';
import { Sk } from '../components/ui/Skeleton';
import { A } from '../lib/api';
import { inp } from '../lib/classes';
import { CATS, SORTS } from '../lib/constants';
import { useC } from '../lib/context';

/** My List page: categories, filter and sort. */
export function MyList(){const{media,st,setCat,loaded}=useC(),[cat,setC]=useState('all'),[sort,setSort]=useState('added'),[q,setQ]=useState(''),all=Object.entries(st.lists||{}).map(([id,v])=>({m:media.find(x=>x.id===id),...v})).filter(x=>x.m),cnt=k=>k==='all'?all.length:all.filter(x=>x.cat===k).length;
 const items=all.filter(x=>(cat==='all'||x.cat===cat)&&(!q||x.m.title.toLowerCase().includes(q.toLowerCase()))).sort(SORTS[sort][1]);
 return<Page t="My List" sub="Everything you saved, organised your way." Ic={Bookmark} w="max-w-7xl">
  <div className="flex flex-wrap gap-2">{[['all','All',Bookmark],...CATS].map(([k,l,I])=><button key={k} onClick={()=>setC(k)} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${cat===k?'border-brand bg-brand text-white shadow-lg shadow-brand/30':'border-line text-mut hover:border-brand hover:text-fg'}`}><I size={15}/>{l}<span className={`rounded-full px-1.5 text-xs ${cat===k?'bg-white/25':'bg-zinc-500/20'}`}>{cnt(k)}</span></button>)}</div>
  <div className="mt-5 flex flex-wrap items-center gap-3"><div className="flex min-w-0 flex-1 basis-56 items-center gap-2 rounded-xl border border-line bg-card px-3"><SearchI size={16} className="text-mut"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Filter this list…" className="min-w-0 flex-1 bg-transparent py-2.5 outline-none"/></div><select className={inp} value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort">{Object.entries(SORTS).map(([k,[l]])=><option key={k} value={k}>{l}</option>)}</select></div>
  {!loaded?<div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">{[0,1,2,3,4,5].map(i=><Sk key={i} cls="aspect-[2/3]"/>)}</div>
  :items.length?<div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">{items.map(({m,cat:c},i)=>{const cc=CATS.find(x=>x[0]===c)||CATS[0],CI=cc[2];return<div key={m.id} style={{animationDelay:Math.min(i,12)*40+'ms'}} className="group min-w-0 animate-[fadeUp_.5s_ease_both]"><a href={'#/title/'+m.id} className="relative block aspect-[2/3] overflow-hidden rounded-xl bg-card transition group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-brand/30"><Img src={A(m.pthumb||m.poster||m.thumb)} cls="h-full w-full"/><span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white"><CI size={11}/>{cc[1]}</span></a>
   <b className="mt-2 block truncate text-sm">{m.title}</b><div className="mt-1 flex items-center gap-1.5"><select aria-label={'Category for '+m.title} value={c} onChange={e=>setCat(m.id,e.target.value)} className="min-w-0 flex-1 rounded-lg border border-line bg-card px-2 py-1 text-xs">{CATS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select><button aria-label={'Remove '+m.title} onClick={()=>setCat(m.id,null)} className="grid h-7 w-7 flex-none place-items-center rounded-lg border border-line text-mut hover:border-red-400 hover:text-red-400"><Trash2 size={14}/></button></div></div>})}</div>
  :<div className="mt-12 rounded-3xl border border-dashed border-line p-12 text-center text-mut">{all.length?'Nothing matches this filter.':<>Your list is empty. Open any title and choose <b className="text-fg">Add to My List</b>.</>}</div>}</Page>}
/* ---------- settings ---------- */
