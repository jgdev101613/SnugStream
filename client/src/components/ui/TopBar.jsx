/**
 * Thin progress bar at the very top; shown while api() requests are running.
 */
import { useState, useEffect } from 'react';
import { lsn } from '../../lib/api';

export function TopBar(){const[n,setN]=useState(0),[w,setW]=useState(0),[v,setV]=useState(false);useEffect(()=>{lsn.add(setN);return()=>lsn.delete(setN)},[]);
 useEffect(()=>{let t;if(n>0){setV(true);setW(12);t=setInterval(()=>setW(x=>x+(90-x)*.12),200)}else if(v){setW(100);t=setTimeout(()=>{setV(false);setW(0)},350)}return()=>{clearInterval(t);clearTimeout(t)}},[n>0]);
 return<div className={`fixed top-0 inset-x-0 h-[3px] z-[500] pointer-events-none transition-opacity duration-300 ${v?'opacity-100':'opacity-0'}`}><div className="h-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-brand shadow-[0_0_12px_var(--brand)] transition-[width] duration-200 ease-out" style={{width:w+'%'}}/></div>}
