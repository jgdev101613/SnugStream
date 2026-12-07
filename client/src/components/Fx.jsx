import { useMemo } from 'react';

/** Seasonal decoration: Christmas lights + snow, or faint rain. Hidden for reduced-motion users. */
export function Fx({season,xmas}){const kind=xmas?'snow':season==='rainy'?'rain':'',dots=useMemo(()=>Array.from({length:kind==='rain'?22:28},()=>({l:Math.random()*100,d:kind==='rain'?2.2+Math.random()*2:9+Math.random()*10,de:-Math.random()*14,s:3+Math.random()*4,o:.25+Math.random()*.35})),[kind]);
 if(!kind&&!xmas)return null;
 return<>{xmas&&<div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[49] h-1 animate-[twinkle_3s_ease-in-out_infinite] opacity-70 motion-reduce:animate-none [background:repeating-linear-gradient(90deg,#ef4444_0_16px,#22c55e_16px_32px,#fbbf24_32px_48px)]"/>}
  {kind&&<div aria-hidden className="pointer-events-none fixed inset-0 z-[1] overflow-hidden motion-reduce:hidden">{dots.map((p,i)=>kind==='snow'?<i key={i} className="absolute -top-4 rounded-full bg-slate-300 dark:bg-white" style={{left:p.l+'%',width:p.s,height:p.s,opacity:p.o,animation:`fall ${p.d}s linear ${p.de}s infinite`}}/>:<i key={i} className="absolute -top-12 w-px bg-sky-400" style={{left:p.l+'%',height:36,opacity:.25,animation:`fall ${p.d}s linear ${p.de}s infinite`}}/>)}</div>}</>}
