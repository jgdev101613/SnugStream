/**
 * "Add to My List" category dropdown.
 */
import { useState, useEffect, useRef } from 'react';
import { Check, ChevronDown, Plus, Trash2 } from 'lucide-react';
import { bS } from '../lib/classes';
import { CATS } from '../lib/constants';
import { useC } from '../lib/context';

export function ListMenu({id}){const{st,setCat}=useC(),[o,setO]=useState(false),ref=useRef(),cur=st.lists?.[id]?.cat,c=CATS.find(x=>x[0]===cur),Ic=c?c[2]:Plus;
 useEffect(()=>{if(!o)return;const f=e=>{if(!ref.current?.contains(e.target))setO(false)},k=e=>{if(e.key==='Escape')setO(false)};document.addEventListener('pointerdown',f);document.addEventListener('keydown',k);return()=>{document.removeEventListener('pointerdown',f);document.removeEventListener('keydown',k)}},[o]);
 return<div ref={ref} className="relative"><button className={bS+' w-full !py-3 sm:w-auto'} aria-haspopup="menu" aria-expanded={o} onClick={()=>setO(!o)}><Ic size={18}/><span className="truncate">{c?c[1]:'My List'}</span><ChevronDown size={16} className={`transition-transform ${o?'rotate-180':''}`}/></button>
  {o&&<div role="menu" className="absolute right-0 top-full z-40 mt-2 w-60 sm:left-0 sm:right-auto max-w-[80vw] animate-[pop_.15s_ease] rounded-2xl border border-line bg-bg p-1.5 text-fg shadow-2xl">{CATS.map(([k,l,I])=><button key={k} role="menuitem" onClick={()=>{setCat(id,k);setO(false)}} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-card ${cur===k?'font-bold text-brand':''}`}><I size={17}/><span className="flex-1">{l}</span>{cur===k&&<Check size={16}/>}</button>)}{cur&&<button role="menuitem" onClick={()=>{setCat(id,null);setO(false)}} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-red-400 hover:bg-card"><Trash2 size={17}/>Remove from My List</button>}</div>}</div>}
