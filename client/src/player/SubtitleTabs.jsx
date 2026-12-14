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

/** Subtitle timing: − shows lines earlier (advance), + shows them later (delay). Saved per movie (localStorage "sd<id>"). */
export function SubSync({ delay, onDelay }) {
  const steps = [['−0.5', -0.5], ['−0.1', -0.1], ['+0.1', 0.1], ['+0.5', 0.5]];
  return (
    <div className="grid gap-2 rounded-xl border border-white/10 bg-zinc-900 p-3">
      <div className="flex items-center justify-between"><b className="text-sm">Subtitle sync</b><span className="text-sm font-semibold tabular-nums text-brand">{delay > 0 ? '+' : ''}{delay.toFixed(1)} s</span></div>
      <div className="grid grid-cols-5 gap-1.5">
        {steps.map(([l, d]) => <button key={l} onClick={() => onDelay(d)} className="rounded-lg bg-white/10 py-2 text-xs font-bold hover:bg-white/20 active:scale-95">{l}</button>)}
        <button onClick={() => onDelay(0)} className="rounded-lg border border-white/15 py-2 text-xs font-bold text-zinc-300 hover:bg-white/10">Reset</button>
      </div>
      <p className="text-[11px] leading-snug text-zinc-400">− = subtitles earlier · + = later. Keys: [ ] (0.1 s) and {'{'} {'}'} (0.5 s).</p>
    </div>
  );
}

/** Tracks tab: external subtitle files + embedded tracks (MKV/MP4). Only external files can be deleted. */
export function SubTracks({ m, ti, setTi, onDel, go, delay = 0, onDelay, busy }) {
  const { reload } = useC();
  const [cf, setCf] = useState(-1);
  const [working, setWorking] = useState(false);
  const [err, setErr] = useState('');
  const del = (i) => {
    setWorking(true);
    api(`/media/${m.id}/subs/${i}`, { method: 'DELETE' }).then(() => { onDel(i); reload(); }).catch((e) => setErr(e.message)).finally(() => { setWorking(false); setCf(-1); });
  };
  return (
    <div className="grid gap-2">
      <SubSync delay={delay} onDelay={onDelay} />
      <button onClick={() => setTi(-1)} className={`flex items-center justify-between rounded-xl bg-zinc-900 p-3 text-left ${ti < 0 ? 'ring-2 ring-brand' : ''}`}>Off{ti < 0 && <Check size={18} className="text-brand" />}</button>
      {m.subs.map((x, i) => (
        <div key={x.label + i} className={`flex items-center gap-2 rounded-xl bg-zinc-900 p-1.5 pl-3 ${ti === i ? 'ring-2 ring-brand' : ''}`}>
          <button onClick={() => setTi(i)} className="flex min-w-0 flex-1 items-center gap-2 py-2 text-left">
            <span className="min-w-0 flex-1 break-words">{x.label}</span>
            {ti === i && <Check size={18} className="flex-none text-brand" />}
          </button>
          {x.embedded ? (
            <span className="mr-2 flex-none rounded bg-white/10 px-2 py-1 text-[10px] text-zinc-400">embedded</span>
          ) : cf === i ? (
            <>
              <button disabled={working} onClick={() => del(i)} className="flex-none rounded-lg bg-red-600 px-3 py-2 text-xs font-bold disabled:opacity-50">Delete</button>
              <button onClick={() => setCf(-1)} className="flex-none rounded-lg bg-white/10 px-3 py-2 text-xs font-bold">Cancel</button>
            </>
          ) : (
            <button aria-label={'Delete ' + x.label} onClick={() => setCf(i)} className="grid h-10 w-10 flex-none place-items-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-red-400"><Trash2 size={18} /></button>
          )}
        </div>
      ))}
      {busy && <p className="text-xs text-zinc-400">Loading subtitle… embedded tracks are extracted on first use and can take a moment.</p>}
      {err && <p className="text-sm text-red-400">{err}</p>}
      {!m.subs.length && (
        <div className="rounded-xl border border-dashed border-white/15 p-5 text-center text-sm text-zinc-400">
          No subtitles found in this file or next to it.
          <button onClick={go} className="mt-3 block w-full rounded-lg bg-brand py-2.5 font-semibold text-white">Find subtitles online</button>
        </div>
      )}
    </div>
  );
}

export function SubGet({m}){const{reload}=useC(),[lg,setL]=useState('en'),[res,setR]=useState(null),[msg,setMsg]=useState(''),[busy,setB]=useState(0),[done,setD]=useState({});
 const search=()=>{setMsg('Searching…');api(`/media/${m.id}/subs/search?lang=${lg}`).then(r=>{setR(r);setMsg(r.length?'':'Nothing found')}).catch(e=>setMsg(e.message))};
 return<div className="grid gap-3"><div className="sticky top-0 z-10 -mx-4 -mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2 bg-zinc-950 p-4 pb-3"><select className={inp+' !bg-zinc-900'} value={lg} onChange={e=>setL(e.target.value)} aria-label="Language">{LANGS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select><button className={bP} onClick={search}><SearchI size={16}/>Search</button></div>
  {msg&&<p className="text-sm text-zinc-400">{msg}</p>}
  {res?.map(r=><div key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-zinc-900 p-3"><div className="min-w-0"><b className="block break-words text-sm leading-snug">{r.name}</b><small className="text-zinc-400">{r.lang} · {r.dl?.toLocaleString('en-US')} downloads</small></div>
   <button className={bP+' !px-3 !py-2 text-sm'} disabled={busy===r.id||done[r.id]} onClick={()=>{setB(r.id);api(`/media/${m.id}/subs/download`,{method:'POST',body:{file_id:r.id,lang:lg}}).then(()=>{setD(x=>({...x,[r.id]:1}));setMsg('Saved next to the movie. Select it under Tracks.');reload()}).catch(e=>setMsg(e.message)).finally(()=>setB(0))}}>{done[r.id]?<Check size={16}/>:<Download size={16}/>}<span>{done[r.id]?'Saved':busy===r.id?'…':'Download'}</span></button></div>)}</div>}
