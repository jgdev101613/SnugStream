import { useState } from 'react';
import { Clock, Film, MessageSquarePlus, Play, ThumbsUp } from 'lucide-react';
import { Seg } from '../components/ui/Controls';
import { Img } from '../components/ui/Img';
import { Page } from '../components/ui/Page';
import { Sk } from '../components/ui/Skeleton';
import { api, rimg } from '../lib/api';
import { bP, inp } from '../lib/classes';
import { STI } from '../lib/constants';
import { useC } from '../lib/context';
import { useInfinite } from '../lib/hooks';

/** Movie requests: per-PROFILE votes, Requests / Uploaded tabs, infinite scroll. */
export function Requests(){const[tab,setTab]=useState('open'),[f,setF]=useState({title:'',note:''}),[e,setE]=useState(''),[busy,setB]=useState(false),[n,setN]=useState(0),L=useInfinite('/requests?tab='+tab,10,[n]),{me}=useC();
 const vote=r=>{L.setItems(x=>x.map(y=>y.id===r.id?{...y,voted:!y.voted,votes:y.votes+(y.voted?-1:1)}:y).sort((a,b)=>b.votes-a.votes||b.at-a.at));api('/requests/'+r.id+'/vote',{method:'POST',quiet:1}).catch(()=>setN(x=>x+1))},max=Math.max(1,...L.items.map(r=>r.votes));
 return<Page t="Request a movie" sub="Can’t find something? Request it, and vote for what you want most. Each profile has its own vote." Ic={MessageSquarePlus} w="max-w-5xl"><div className="grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
  <form className="grid h-fit min-w-0 gap-4 rounded-3xl border border-line bg-card p-5 shadow-xl sm:p-6 lg:sticky lg:top-28" onSubmit={x=>{x.preventDefault();setB(true);api('/requests',{method:'POST',body:f}).then(()=>{setF({title:'',note:''});setE('');setTab('open');setN(v=>v+1)}).catch(z=>setE(z.message)).finally(()=>setB(false))}}>
   <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand to-fuchsia-600 text-white shadow-lg shadow-brand/40"><MessageSquarePlus/></span><div><h2 className="text-xl font-bold">New request</h2><p className="text-sm text-mut">Add the year to help find the right one. Poster is fetched automatically.</p></div>
   <input className={inp+' w-full'} placeholder="Movie title (and year)" value={f.title} onChange={x=>setF({...f,title:x.target.value})}/><textarea rows={3} className={inp+' w-full'} placeholder="Note (optional)" value={f.note} onChange={x=>setF({...f,note:x.target.value})}/><button disabled={busy} className={bP}>{busy?'Sending…':'Send request'}</button>{e&&<p className="text-sm text-red-400">{e}</p>}</form>
  <div className="grid min-w-0 content-start gap-3"><Seg v={tab} set={setTab} opts={[['open','Requests'],['done','Uploaded']]}/>
   {L.items.map((r,i)=>{const[Ic,cl]=STI[r.status]||STI.pending,pc=r.votes/max*100,tag=r.votes>=5?'🔥 Hot':r.votes>=3?'📈 Rising':'';return<div key={r.id} style={{animationDelay:Math.min(i,10)*50+'ms'}} className="relative animate-[fadeUp_.5s_ease_both] overflow-hidden rounded-2xl border border-line bg-card transition hover:border-brand">
    {r.backdrop&&<img src={rimg(r.backdrop,'w780')} alt="" loading="lazy" decoding="async" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[.12]"/>}
    <div className="relative flex min-w-0 gap-3 p-3 sm:gap-4 sm:p-4"><div className="w-16 flex-none sm:w-20">{r.poster?<Img src={rimg(r.poster,'w154')} cls="aspect-[2/3] w-full rounded-lg shadow-lg"/>:<span className="grid aspect-[2/3] w-full place-items-center rounded-lg bg-gradient-to-br from-brand/40 to-zinc-800 text-white/80"><Film/></span>}</div>
     <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><b className="min-w-0 break-words">{r.title}</b>{r.year&&<small className="text-mut">({r.year})</small>}{tag&&r.status!=='done'&&<span className="rounded-full bg-orange-500/20 px-2 py-0.5 text-xs font-semibold text-orange-400">{tag}</span>}</div>
      <small className="mt-0.5 block break-words text-mut">{r.user} · {new Date(r.at).toLocaleDateString('en-US',{dateStyle:'medium'})}{r.note&&' · '+r.note}</small>
      <div className="mt-2 flex flex-wrap items-center gap-2"><span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${cl}`}><Ic size={13}/>{r.status==='done'?'Uploaded':r.status}</span>{r.status==='approved'&&<span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-400"><Clock size={13}/>Will be uploaded within 24 hours.</span>}
       {r.status==='done'&&r.mediaId&&<a href={'#/title/'+r.mediaId} className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white"><Play size={12} fill="currentColor"/>Watch now</a>}{(me.role==='admin'||r.user===me.username)&&<button className="text-xs text-mut hover:text-red-400" onClick={()=>api('/requests/'+r.id,{method:'DELETE'}).then(()=>setN(v=>v+1))}>Delete</button>}</div>
      {r.status!=='done'&&<div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-500/20" aria-hidden><div className="h-full rounded-full bg-gradient-to-r from-brand to-fuchsia-500 transition-all duration-500" style={{width:Math.max(4,pc)+'%'}}/></div>}</div>
     {r.status!=='done'&&<button onClick={()=>vote(r)} aria-pressed={r.voted} aria-label={r.voted?'Remove vote':'Vote'} className={`flex min-h-16 w-14 flex-none flex-col items-center justify-center gap-1 self-center rounded-2xl border py-2 text-sm font-bold transition active:scale-90 ${r.voted?'border-brand bg-brand text-white shadow-lg shadow-brand/40':'border-line text-mut hover:border-brand hover:text-fg'}`}><ThumbsUp size={20} fill={r.voted?'currentColor':'none'}/>{r.votes}</button>}</div></div>})}
   {L.busy&&[0,1,2].map(i=><Sk key={i} cls="h-28"/>)}<div ref={L.end} className="h-1"/>{!L.more&&!L.items.length&&!L.busy&&<div className="rounded-3xl border border-dashed border-line p-12 text-center text-mut">{tab==='done'?'Nothing uploaded from requests yet.':'No requests yet. Your wishlist starts here.'}</div>}</div></div></Page>}
