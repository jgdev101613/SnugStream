/**
 * Admin → Requests (infinite list, 10 at a time).
 */
import { useState } from 'react';
import { Film } from 'lucide-react';
import { Img } from '../../components/ui/Img';
import { Sk } from '../../components/ui/Skeleton';
import { api, rimg } from '../../lib/api';
import { inp } from '../../lib/classes';
import { useInfinite } from '../../lib/hooks';

export function AdminRequests(){const[st,setSt]=useState(''),[n,setN]=useState(0),L=useInfinite('/admin/requests'+(st?'?status='+st:''),10,[n]);
 const setStatus=(r,v)=>api('/requests/'+r.id,{method:'PATCH',body:{status:v}}).then(()=>L.setItems(x=>x.map(y=>y.id===r.id?{...y,status:v}:y))).catch(()=>setN(x=>x+1));
 return<div className="grid gap-3"><div className="flex flex-wrap items-center gap-2"><select aria-label="Filter by status" className={inp} value={st} onChange={e=>setSt(e.target.value)}><option value="">All statuses</option>{['pending','approved','declined','done'].map(x=><option key={x} value={x}>{x}</option>)}</select><span className="text-xs text-mut">{L.total?`${L.items.length} of ${L.total}`:''}</span></div>
  <div className="grid max-h-[32rem] gap-2 overflow-y-auto overflow-x-hidden pr-1">{L.items.map(x=><div key={x.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-bg p-3">{x.poster?<Img src={rimg(x.poster,'w92')} cls="h-14 w-10 flex-none rounded"/>:<span className="grid h-14 w-10 flex-none place-items-center rounded bg-card"><Film size={16}/></span>}<div className="min-w-0 flex-1 basis-40"><b className="block break-words">{x.title}{x.year&&<span className="font-normal text-mut"> ({x.year})</span>}</b><small className="text-mut">{x.user} · 👍 {x.votes}{x.note&&' · '+x.note}</small></div>
   <select aria-label={'Status of '+x.title} className={inp} value={x.status} onChange={e=>setStatus(x,e.target.value)}>{['pending','approved','declined','done'].map(s=><option key={s}>{s}</option>)}</select></div>)}
   {L.busy&&[0,1,2].map(i=><Sk key={i} cls="h-16"/>)}<div ref={L.end} className="h-1"/>{!L.more&&!L.items.length&&!L.busy&&<p className="text-mut">No requests.</p>}{!L.more&&L.items.length>0&&<p className="py-2 text-center text-xs text-mut">End of list</p>}</div></div>}
