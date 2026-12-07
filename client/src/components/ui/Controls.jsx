/**
 * Form/section building blocks: Sw (switch), Seg (segmented buttons), Sec (collapsible card section).
 */
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export const Sw=({on,set,label})=><button type="button" role="switch" aria-checked={on} onClick={()=>set(!on)} className="flex items-center gap-3 py-1 text-left"><span className={`w-11 h-6 rounded-full p-0.5 flex flex-none transition-colors ${on?'bg-brand justify-end':'bg-zinc-500/50 justify-start'}`}><span className="w-5 h-5 rounded-full bg-white shadow"/></span>{label&&<span>{label}</span>}</button>;

export const Seg=({v,set,opts})=><div className="flex flex-wrap gap-2">{opts.map(([k,l])=><button key={k} onClick={()=>set(k)} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${v===k?'bg-brand text-white shadow-md shadow-brand/30':'bg-card border border-line text-mut hover:text-fg'}`}>{l}</button>)}</div>;

export const Sec=({t,d,Ic,children,open:o})=>{const[open,s]=useState(!!o);return<section className="overflow-hidden rounded-2xl border border-line bg-card"><button onClick={()=>s(!open)} className="flex w-full items-center gap-4 p-4 text-left hover:bg-white/5"><span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-gradient-to-br from-brand to-fuchsia-600 text-white shadow-lg shadow-brand/30"><Ic size={20}/></span><span className="flex-1"><b className="block">{t}</b>{d&&<small className="text-mut">{d}</small>}</span><ChevronDown size={20} className={`transition-transform ${open?'rotate-180':''}`}/></button>{open&&<div className="grid gap-4 border-t border-line p-4 animate-[fade_.25s_ease]">{children}</div>}</section>};
