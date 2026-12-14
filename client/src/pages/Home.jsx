/**
 * Home page.
 */
import { Hero } from '../components/Hero';
import { Parties } from '../components/Parties';
import { Row } from '../components/rows/Row';
import { Sk } from '../components/ui/Skeleton';
import { api } from '../lib/api';
import { useC } from '../lib/context';

export function HomeSkeleton(){return<div><Sk cls="!rounded-none h-[100svh] min-h-[480px] lg:h-screen"/><div className="relative z-10 pt-6 grid gap-8 px-4 md:px-12">{[0,1,2].map(r=><div key={r}><Sk cls="mb-3 h-5 w-40"/><div className="flex gap-3 overflow-hidden">{[0,1,2,3,4,5].map(i=><Sk key={i} cls="aspect-video w-[72vw] flex-none sm:w-[42vw] md:w-[27vw] lg:w-[21vw] xl:w-[16vw]"/>)}</div></div>)}</div></div>}

/** Home page rows. Add a row = add a <Row/> here. */
export function Home(){const{media,st,me,setSt,loaded}=useC(),vids=media.filter(m=>(m.type==='video'&&!m.ep)||m.type==='series'),by=k=>[...vids].sort((a,b)=>b[k]-a[k]),g=id=>media.find(m=>m.id===id);
 if(!loaded)return<HomeSkeleton/>;
 const cont=Object.entries(st.pos).filter(([,p])=>p.d&&p.t>10&&p.t<p.d*.95).sort((a,b)=>b[1].at-a[1].at).map(([id])=>g(id)).filter(Boolean).filter((m,i,a)=>!m.ep||a.findIndex(x=>x.ep?.sid===m.ep.sid)===i),list=st.likes.map(g).filter(Boolean),gen={};vids.forEach(m=>m.genres.forEach(x=>(gen[x]??=[]).push(m)));
 const last=cont[0]||list[0],bec=last?vids.filter(m=>m.id!==last.id&&m.genres.some(x=>last.genres.includes(x))).slice(0,20):[];
 if(!media.length)return<div className="px-4 pt-32 text-center text-mut"><h2 className="text-2xl font-bold text-fg">Your library is empty</h2><p className="mt-2">{me.role==='admin'?<>Open <a className="font-semibold text-brand" href="#/admin">Admin</a>, add a folder and scan it.</>:'Ask the admin to add media, or request a title.'}</p></div>;
 return<div className="pb-10"><Hero items={by('pop').slice(0,5)}/><div className="relative z-10 pt-6 md:pt-10"><Parties/>
 <Row t="Continue watching" items={cont} onRemove={id=>api('/pos/'+id,{method:'DELETE'}).then(()=>setSt(x=>{const p={...x.pos};delete p[id];return{...x,pos:p}}))} onClear={()=>confirm('Clear everything in Continue watching?')&&api('/pos',{method:'DELETE'}).then(()=>setSt(x=>({...x,pos:{}})))}/>
 {last&&<Row t={`Because you liked ${last.sname||last.title}`} items={bec}/>}<Row t="Popular now" items={by('pop').slice(0,20)}/><Row t="Top rated worldwide" items={by('rating').slice(0,20)}/><Row t="Recently added" items={[...vids].sort((a,b)=>b.added-a.added).slice(0,20)}/>
 {Object.entries(gen).sort((a,b)=>b[1].length-a[1].length).slice(0,6).map(([k,i])=><Row key={k} t={k} items={i}/>)}<Row t="Music" items={media.filter(m=>m.type==='audio')}/></div></div>}
