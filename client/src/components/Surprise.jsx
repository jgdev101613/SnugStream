/**
 * "Surprise me" random-movie picker.
 */
import { useState, useEffect, useRef } from 'react';
import { Play, Shuffle } from 'lucide-react';
import { A } from '../lib/api';
import { bP, bS } from '../lib/classes';
import { useC } from '../lib/context';

export function Surprise({onClose}){const{media,play}=useC(),pool=media.filter(m=>(m.type==='video'&&!m.ep)||m.type==='series'),[spin,setSpin]=useState(0),[i,setI]=useState(0),[done,setDone]=useState(false),pk=useRef();
 useEffect(()=>{setDone(false);pk.current=pool[~~(Math.random()*pool.length)];let n=0,t;const step=()=>{n++;setI(~~(Math.random()*pool.length));if(n>20){setDone(true);return}t=setTimeout(step,60+n*14)};step();return()=>clearTimeout(t)},[spin]);
 const m=done?pk.current:pool[i];if(!m)return null;
 return<div className="fixed inset-0 z-[300] grid place-items-center bg-black/85 p-4 animate-[fade_.2s_ease]" onClick={onClose}><div className="grid max-w-sm justify-items-center gap-5 text-center text-white" onClick={e=>e.stopPropagation()}>
  <p className="text-sm font-semibold tracking-[.3em] text-brand">{done?'TONIGHT’S PICK':'SHUFFLING…'}</p><div className={`relative aspect-[2/3] w-56 overflow-hidden rounded-2xl bg-card shadow-2xl shadow-brand/40 ${done?'animate-[pop_.4s_ease] ring-4 ring-brand':''}`}>{(m.poster||m.backdrop)?<img src={A(m.poster||m.backdrop)} alt="" className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center p-4 font-bold">{m.title}</div>}</div>
  <h2 className="text-2xl font-extrabold">{m.title}</h2>{done&&<div className="flex flex-wrap justify-center gap-3 animate-[fadeUp_.4s_ease]"><button className={bP} onClick={()=>{onClose();play(m.id)}}><Play size={18} fill="currentColor"/>Play</button><a className={bS} href={'#/title/'+m.id} onClick={onClose}>Details</a><button className={bS} onClick={()=>setSpin(s=>s+1)}><Shuffle size={18}/>Again</button></div>}</div></div>}
/* ---------- search ---------- */
