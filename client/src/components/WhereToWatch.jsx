/**
 * Streaming availability by country (TMDB / JustWatch).
 */
import { useState } from 'react';
import { Tv } from 'lucide-react';
import { Seg } from './ui/Controls';
import { inp } from '../lib/classes';
import { useC } from '../lib/context';
import { REGIONS, region } from '../lib/format';

export function Watch({m}){const{pref,me}=useC(),[rg,setRg]=useState(pref.region||me.region),w=m.watch?.[rg],tabs=[['flatrate','Stream'],['free','Free'],['ads','Free with ads'],['rent','Rent'],['buy','Buy']].filter(([k])=>w?.[k]?.length),[tab,setTab]=useState(0),cur=tabs[tab]||tabs[0];
 return<div><div className="flex flex-wrap items-center gap-3"><h3 className="text-xl font-bold">Where to watch</h3><select className={inp+' !py-1.5 text-sm'} value={rg} onChange={e=>{setRg(e.target.value);setTab(0)}}>{REGIONS.map(r=><option key={r} value={r}>{region(r)}</option>)}</select></div>
  {cur?<><div className="mt-4"><Seg v={tab} set={setTab} opts={tabs.map(([,l],i)=>[i,l])}/></div><div className="mt-5 flex flex-wrap gap-4">{w[cur[0]].map(([n,l])=><a key={n} href={w.link} target="_blank" rel="noreferrer" title={n} className="group grid w-20 justify-items-center gap-2 text-center transition hover:-translate-y-1">{l?<img src={'https://image.tmdb.org/t/p/w92'+l} alt={n} className="h-16 w-16 rounded-2xl shadow-lg ring-1 ring-line"/>:<span className="grid h-16 w-16 place-items-center rounded-2xl bg-card"><Tv/></span>}<small className="text-xs text-mut group-hover:text-fg">{n}</small></a>)}</div></>
  :<p className="mt-4 text-mut">No streaming information for {region(rg)} yet{m.tmdb?'.':' — scan with a TMDB key to fetch it.'}</p>}<p className="mt-4 text-[11px] text-mut">Availability data provided by JustWatch via TMDB.</p></div>}
