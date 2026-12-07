/**
 * Subtitle style editor with a true-scale preview (used in Settings and in the player).
 */
import { useState } from 'react';
import { Cue } from './Cue';
import { Seg, Sw } from '../ui/Controls';
import { bG, inp } from '../../lib/classes';
import { useC } from '../../lib/context';
import { DEF, PRE, SAMPLES, SPEC, TABS } from '../../lib/subtitles';

export function SubStyle({img}){const{sub:c,setSub}=useC(),[tab,setTab]=useState('Presets'),[sm,setSm]=useState(1),u=(k,v)=>setSub({...c,[k]:v});
 return<div className="grid gap-4"><div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-zinc-700 via-zinc-900 to-brand shadow-xl [container-type:inline-size]">{img&&<img src={img} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80"/>}<div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"/><Cue text={SAMPLES[sm][1]} c={c} u="cqw"/><span className="absolute left-3 top-3 rounded bg-black/60 px-2 py-0.5 text-[10px] text-white">Live preview · true scale</span></div>
 <div className="flex flex-wrap items-center gap-2"><small className="text-mut">Sample</small><Seg v={sm} set={setSm} opts={SAMPLES.map(([l],i)=>[i,l])}/></div>
 <div className="flex flex-wrap gap-2 border-b border-line pb-3">{Object.keys(TABS).map(k=><button key={k} onClick={()=>setTab(k)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${tab===k?'bg-brand text-white':'text-mut hover:text-fg'}`}>{k}</button>)}</div>
 {tab==='Presets'?<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{Object.entries(PRE).map(([k,p])=><button key={k} onClick={()=>setSub({...DEF,...p})} className="rounded-xl border border-line bg-bg p-3 text-sm font-semibold hover:border-brand">{k}</button>)}</div>
 :<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{TABS[tab].map(k=>{const[l,t,a,b,st]=SPEC[k];return<label key={k} className="grid gap-1"><span className="flex justify-between text-sm font-semibold text-mut">{l}{t==='r'&&<b className="text-brand">{c[k]}</b>}</span>
  {t==='r'&&<input type="range" className="accent-brand" min={a} max={b} step={st} value={c[k]} onChange={e=>u(k,+e.target.value)}/>}{t==='c'&&<input type="color" className="h-10 w-full rounded-lg bg-transparent" value={c[k]} onChange={e=>u(k,e.target.value)}/>}
  {t==='s'&&<select className={inp} value={c[k]} onChange={e=>u(k,e.target.value)}>{a.map(o=><option key={o}>{o}</option>)}</select>}{t==='t'&&<Sw on={c[k]} set={v=>u(k,v)}/>}</label>})}</div>}
 <button className={bG+' justify-self-start'} onClick={()=>setSub(DEF)}>Reset everything</button></div>}
/* ---------- rows & cards ---------- */
