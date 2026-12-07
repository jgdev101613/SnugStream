import { Check, Languages, Palette, Pencil, Settings as SetI, SlidersHorizontal, Subtitles } from 'lucide-react';
import { SubStyle } from '../components/subtitles/SubStyle';
import { Av } from '../components/ui/Av';
import { Sec, Seg, Sw } from '../components/ui/Controls';
import { Page } from '../components/ui/Page';
import { bG, inp } from '../lib/classes';
import { HUES, QS } from '../lib/constants';
import { useC } from '../lib/context';
import { REGIONS, region } from '../lib/format';

/** Per-profile settings (saved to the server): appearance, playback, subtitle style, streaming region. */
export function Settings(){const{pref,setPref,me,setGate}=useC(),pr=me.profiles.find(p=>p.id===localStorage.pf),u=(k,v)=>setPref({...pref,[k]:v});
 return<Page t="Settings" sub="Make Snugstream feel like yours." Ic={SetI} w="max-w-4xl">
  <div className="mb-6 flex flex-wrap items-center gap-5 rounded-3xl border border-line bg-gradient-to-br from-brand/20 to-fuchsia-500/10 p-5"><Av p={pr} cls="h-20 w-20 rounded-2xl"/><div className="flex-1"><b className="block text-xl">{pr?.name}</b><span className="text-sm text-mut">{me.username} · {me.role}</span></div><button className={bG} onClick={()=>setGate('edit')}><Pencil size={16}/>Edit profiles</button></div>
  <div className="grid gap-4">
  <Sec t="Appearance" d="Theme and accent colour" Ic={Palette} open><div className="grid gap-2"><small className="font-semibold text-mut">Theme</small><Seg v={pref.theme} set={v=>u('theme',v)} opts={[['dark','Dark'],['light','Light'],['auto','Match device']]}/></div><div className="grid gap-2"><small className="font-semibold text-mut">Accent <span className="font-normal">· overridden while the admin’s seasonal theme is active</span></small><div className="flex gap-3">{HUES.map(h=><button key={h} onClick={()=>u('hue',h)} style={{background:h}} className={`grid h-10 w-10 place-items-center rounded-full text-white transition hover:scale-110 ${pref.hue===h?'ring-2 ring-white ring-offset-2 ring-offset-card':''}`}>{pref.hue===h&&<Check size={16}/>}</button>)}</div></div><div className="grid gap-2"><small className="font-semibold text-mut">TV mode (larger UI and remote / D-pad navigation)</small><Seg v={pref.tv||'auto'} set={v=>u('tv',v)} opts={[['auto','Auto-detect'],['on','Always on'],['off','Off']]}/></div></Sec>
  <Sec t="Playback" d="Teasers, quality and defaults" Ic={SlidersHorizontal}><Sw on={pref.teaser} set={v=>u('teaser',v)} label="Teaser preview when hovering a title"/><Sw on={pref.hero} set={v=>u('hero',v)} label="Teaser video in the featured banner"/><label className="grid gap-1"><small className="font-semibold text-mut">Default quality</small><select className={inp} value={pref.q} onChange={e=>u('q',+e.target.value)}>{QS.map((q,i)=><option key={i} value={i}>{q.l} · {q.s}</option>)}</select></label><p className="text-sm text-mut">Lower qualities are transcoded live (hardware accelerated when available) and need ffmpeg on the server.</p></Sec>
  <Sec t="Subtitles" d="Style them exactly how you like, with a true-scale preview" Ic={Subtitles}><SubStyle/></Sec>
  <Sec t="Streaming region" d="Which country’s services to show on movie pages" Ic={Languages}><select className={inp} value={pref.region||me.region} onChange={e=>u('region',e.target.value)}>{REGIONS.map(r=><option key={r} value={r}>{region(r)}</option>)}</select></Sec>
  </div></Page>}
/* ---------- admin ---------- */
