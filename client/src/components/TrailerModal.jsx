/**
 * Trailer dialog (YouTube).
 */
import { useState, useEffect, useRef } from 'react';
import { Maximize, X } from 'lucide-react';

export function TrailerModal({id,title,onClose}){const box=useRef(),[out,setOut]=useState(false),close=()=>{setOut(true);setTimeout(onClose,200)};
 useEffect(()=>{const k=e=>{if(e.key==='Escape'&&!document.fullscreenElement)close()};addEventListener('keydown',k);document.body.style.overflow='hidden';return()=>{removeEventListener('keydown',k);document.body.style.overflow=''}},[]);
 return<div role="dialog" aria-modal="true" aria-label={title+' trailer'} className={`fixed inset-0 z-[300] grid place-items-center bg-black/90 p-3 transition-opacity duration-200 ${out?'opacity-0':'animate-[fade_.2s_ease]'}`} onClick={close}><div ref={box} className="w-full max-w-5xl animate-[pop_.25s_ease] overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/10" onClick={e=>e.stopPropagation()}>
  <div className="flex items-center gap-2 p-3 text-white"><b className="min-w-0 flex-1 truncate">{title} · Trailer</b><button aria-label="Fullscreen" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/15" onClick={()=>box.current.requestFullscreen?.()}><Maximize size={18}/></button><button aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/15" onClick={close}><X/></button></div>
  <div className="aspect-video w-full"><iframe className="h-full w-full" title="Trailer" src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1&autoplay=1&origin=${encodeURIComponent(location.origin)}`} referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowFullScreen/></div></div></div>}
