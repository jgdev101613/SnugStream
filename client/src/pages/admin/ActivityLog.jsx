/**
 * Admin → Activity log (infinite scroll, cached pages).
 */
import { useState, useEffect, useRef } from 'react';
import { RefreshCw } from 'lucide-react';
import { Sk } from '../../components/ui/Skeleton';
import { api } from '../../lib/api';
import { bG, bP, inp } from '../../lib/classes';
import { LC } from '../../lib/constants';
import { ago } from '../../lib/format';

export const PAGE=10;

export function ActivityLog(){const[type,setType]=useState(''),[S,setS]=useState({items:[],more:true,busy:false,total:0}),[fresh,setFresh]=useState(0),[nonce,setNonce]=useState(0),cache=useRef(new Map()),end=useRef(),R=useRef(S),T=useRef(type);R.current=S;T.current=type;
 const page=async(t,off)=>{const k=t+':'+off;if(cache.current.has(k))return cache.current.get(k);const r=await api(`/admin/logs?offset=${off}&limit=${PAGE}&type=${t}`,{quiet:1});cache.current.set(k,r);return r};
 const next=async()=>{const c=R.current;if(c.busy||!c.more)return;setS(x=>({...x,busy:true}));const t=T.current;try{const r=await page(t,c.items.length);if(T.current!==t)return;setS(x=>({items:[...x.items,...r.items],more:r.hasMore,busy:false,total:r.total}))}catch{setS(x=>({...x,busy:false,more:false}))}};
 useEffect(()=>{cache.current.clear();setS({items:[],more:true,busy:false,total:0});setFresh(0)},[type,nonce]);
 useEffect(()=>{const o=new IntersectionObserver(([e])=>e.isIntersecting&&next(),{rootMargin:'120px'});end.current&&o.observe(end.current);return()=>o.disconnect()},[type,nonce,S.items.length,S.more]);
 useEffect(()=>{const i=setInterval(()=>api(`/admin/logs?offset=0&limit=1&type=${T.current}`,{quiet:1}).then(r=>setFresh(Math.max(0,r.total-R.current.total))).catch(()=>{}),15000);return()=>clearInterval(i)},[]);
 const row='flex flex-wrap items-center gap-3 rounded-xl border border-line bg-bg p-3';
 return<div className="grid gap-3"><div className="flex flex-wrap items-center gap-2"><select className={inp} value={type} onChange={e=>setType(e.target.value)} aria-label="Filter activity"><option value="">All activity</option>{Object.keys(LC).map(k=><option key={k} value={k}>{k.replace('_',' ')}</option>)}</select><button className={bG} onClick={()=>setNonce(n=>n+1)}><RefreshCw size={16}/>Refresh</button>{fresh>0&&<button className={bP+' !py-2 text-sm'} onClick={()=>setNonce(n=>n+1)}>{fresh} new · show</button>}<span className="text-xs text-mut">{S.total?`${S.items.length} of ${S.total}`:''}</span></div>
  <div className="grid max-h-[32rem] gap-2 overflow-y-auto overflow-x-hidden pr-1">{S.items.map((x,i)=><div key={x.t+'-'+i} className={row}><span className={`rounded-full px-3 py-1 text-xs font-semibold ${LC[x.type]||'bg-zinc-500/20'}`}>{x.type.replace('_',' ')}</span><div className="min-w-0 flex-1 basis-40"><b className="break-words">{x.who||'—'}</b>{x.profile&&<span className="text-mut"> · {x.profile}</span>}{x.detail&&<span className="break-words text-mut"> · {x.detail}</span>}<small className="block truncate text-mut">{x.ip} · {x.ua}</small></div><small className="text-mut" title={new Date(x.t).toLocaleString()}>{ago(x.t)}</small></div>)}
   {S.busy&&[0,1,2].map(i=><Sk key={i} cls="h-14"/>)}<div ref={end} className="h-1"/>{!S.more&&S.items.length>0&&<p className="py-2 text-center text-xs text-mut">End of activity</p>}{!S.more&&!S.items.length&&!S.busy&&<p className="text-mut">Nothing yet.</p>}</div></div>}
