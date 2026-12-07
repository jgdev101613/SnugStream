/**
 * Animated score ring.
 */
import { useState, useEffect } from 'react';

export const Ring=({v})=>{const[on,setOn]=useState(false);useEffect(()=>{const t=setTimeout(()=>setOn(true),300);return()=>clearTimeout(t)},[]);const c=2*Math.PI*30;return<div className="relative grid h-20 w-20 flex-none place-items-center text-white"><svg className="-rotate-90" width="80" height="80"><circle cx="40" cy="40" r="30" stroke="currentColor" className="text-white/20" strokeWidth="6" fill="none"/><circle cx="40" cy="40" r="30" stroke="var(--brand)" strokeWidth="6" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={on?c*(1-v/10):c} style={{transition:'stroke-dashoffset 1.4s ease'}}/></svg><b className="absolute text-lg">{(v*10).toFixed(0)}<small className="text-[10px]">%</small></b></div>};
