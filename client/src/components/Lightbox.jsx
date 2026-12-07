/**
 * Full-screen gallery viewer.
 */
import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { A } from '../lib/api';

export function Lightbox({imgs,i,setI}){useEffect(()=>{const k=e=>{if(e.key==='Escape')setI(null);if(e.key==='ArrowRight')setI((i+1)%imgs.length);if(e.key==='ArrowLeft')setI((i-1+imgs.length)%imgs.length)};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[i]);
 return<div className="fixed inset-0 z-[300] grid place-items-center bg-black/95 animate-[fade_.2s_ease]" onClick={()=>setI(null)}><button aria-label="Close" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25"><X/></button>
  <img key={i} src={A(imgs[i])} alt="" className="max-h-[88vh] max-w-[94vw] animate-[pop_.3s_ease] rounded-lg shadow-2xl" onClick={e=>e.stopPropagation()}/>
  <button aria-label="Previous" onClick={e=>{e.stopPropagation();setI((i-1+imgs.length)%imgs.length)}} className="absolute left-3 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25"><ChevronLeft/></button><button aria-label="Next" onClick={e=>{e.stopPropagation();setI((i+1)%imgs.length)}} className="absolute right-3 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25"><ChevronRight/></button><span className="absolute bottom-4 rounded-full bg-black/60 px-3 py-1 text-sm text-white">{i+1} / {imgs.length}</span></div>}
