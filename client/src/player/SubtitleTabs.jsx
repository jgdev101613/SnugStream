/**
 * Subtitle tab bodies: Tracks (select/delete) and Download (OpenSubtitles search).
 */
import { useState } from 'react';
import { Check, Download, Search as SearchI, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { bP, inp } from '../lib/classes';
import { LANGS } from '../lib/constants';
import { useC } from '../lib/context';
import { lang } from '../lib/format';
import { Search } from '../pages/Search';

export function SubTracks({m,ti,setTi,onDel,go}){const{reload}=useC(),[cf,setCf]=useState(-1),[busy,setB]=useState(false),[err,setE]=useState('');
 const del=i=>{setB(true);api(`/media/${m.id}/subs/${i}`,{method:'DELETE'}).then(()=>{onDel(i);reload()}).catch(e=>setE(e.message)).finally(()=>{setB(false);setCf(-1)})};
 return<div className="grid gap-2"><button onClick={()=>setTi(-1)} className={`flex items-center justify-between rounded-xl bg-zinc-900 p-3 text-left ${ti<0?'ring-2 ring-brand':''}`}>Off{ti<0&&<Check size={18} className="text-brand"/>}</button>
  {m.subs.map((x,i)=><div key={x.label+i} className={`flex items-center gap-2 rounded-xl bg-zinc-900 p-1.5 pl-3 ${ti===i?'ring-2 ring-brand':''}`}><button onClick={()=>setTi(i)} className="flex min-w-0 flex-1 items-center gap-2 py-2 text-left"><span className="min-w-0 flex-1 break-words">{x.label}</span>{ti===i&&<Check size={18} className="flex-none text-brand"/>}</button>
   {cf===i?<><button disabled={busy} onClick={()=>del(i)} className="flex-none rounded-lg bg-red-600 px-3 py-2 text-xs font-bold disabled:opacity-50">Delete</button><button onClick={()=>setCf(-1)} className="flex-none rounded-lg bg-white/10 px-3 py-2 text-xs font-bold">Cancel</button></>:<button aria-label={'Delete '+x.label} onClick={()=>setCf(i)} className="grid h-10 w-10 flex-none place-items-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-red-400"><Trash2 size={18}/></button>}</div>)}
  {err&&<p className="text-sm text-red-400">{err}</p>}{!m.subs.length&&<div className="rounded-xl border border-dashed border-white/15 p-5 text-center text-sm text-zinc-400">No subtitle files found for this movie.<button onClick={go} className="mt-3 block w-full rounded-lg bg-brand py-2.5 font-semibold text-white">Find subtitles online</button></div>}</div>}

export function SubGet({m}){const{reload}=useC(),[lg,setL]=useState('en'),[res,setR]=useState(null),[msg,setMsg]=useState(''),[busy,setB]=useState(0),[done,setD]=useState({});
 const search=()=>{setMsg('Searching…');api(`/media/${m.id}/subs/search?lang=${lg}`).then(r=>{setR(r);setMsg(r.length?'':'Nothing found')}).catch(e=>setMsg(e.message))};
 return<div className="grid gap-3"><div className="sticky top-0 z-10 -mx-4 -mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2 bg-zinc-950 p-4 pb-3"><select className={inp+' !bg-zinc-900'} value={lg} onChange={e=>setL(e.target.value)} aria-label="Language">{LANGS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select><button className={bP} onClick={search}><SearchI size={16}/>Search</button></div>
  {msg&&<p className="text-sm text-zinc-400">{msg}</p>}
  {res?.map(r=><div key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-zinc-900 p-3"><div className="min-w-0"><b className="block break-words text-sm leading-snug">{r.name}</b><small className="text-zinc-400">{r.lang} · {r.dl?.toLocaleString('en-US')} downloads</small></div>
   <button className={bP+' !px-3 !py-2 text-sm'} disabled={busy===r.id||done[r.id]} onClick={()=>{setB(r.id);api(`/media/${m.id}/subs/download`,{method:'POST',body:{file_id:r.id,lang:lg}}).then(()=>{setD(x=>({...x,[r.id]:1}));setMsg('Saved next to the movie. Select it under Tracks.');reload()}).catch(e=>setMsg(e.message)).finally(()=>setB(0))}}>{done[r.id]?<Check size={16}/>:<Download size={16}/>}<span>{done[r.id]?'Saved':busy===r.id?'…':'Download'}</span></button></div>)}</div>}
