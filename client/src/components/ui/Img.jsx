import { useState } from 'react';

/** Lazy image with skeleton + fade-in; reserve its size with the `cls` prop to avoid layout shift. */
export const Img=({src,alt='',cls='',fit='object-cover'})=>{const[ok,setOk]=useState(false),[bad,setBad]=useState(false);return<span className={'relative block overflow-hidden bg-zinc-500/20 '+(ok||bad?'':'animate-pulse ')+cls}>{src&&!bad&&<img src={src} alt={alt} loading="lazy" decoding="async" draggable={false} onLoad={()=>setOk(true)} onError={()=>setBad(true)} className={`absolute inset-0 h-full w-full ${fit} transition-opacity duration-500 ${ok?'opacity-100':'opacity-0'}`}/>}</span>};
