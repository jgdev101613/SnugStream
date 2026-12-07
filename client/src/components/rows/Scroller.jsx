import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Horizontal scroller: arrows, mouse drag, touch and shift+wheel all work. */
export function Scroller({children}){const r=useRef(),d=useRef({d:0,x:0,l:0,m:0}),by=n=>r.current.scrollBy({left:n*r.current.clientWidth*.85,behavior:'smooth'});
 return<div className="group/row relative">
  <button aria-label="Scroll left" onClick={()=>by(-1)} className="absolute inset-y-0 left-0 z-30 hidden w-12 place-items-center bg-gradient-to-r from-black/70 to-transparent text-white opacity-0 transition-opacity group-hover/row:opacity-100 md:grid"><ChevronLeft size={34}/></button>
  <div ref={r} onDragStart={e=>e.preventDefault()} onMouseDown={e=>{d.current={d:1,x:e.pageX,l:r.current.scrollLeft,m:0}}} onMouseMove={e=>{if(!d.current.d)return;const dx=e.pageX-d.current.x;d.current.m=Math.abs(dx);r.current.scrollLeft=d.current.l-dx}} onMouseUp={()=>d.current.d=0} onMouseLeave={()=>d.current.d=0} onClickCapture={e=>{if(d.current.m>6){e.preventDefault();e.stopPropagation()}d.current.m=0}}
   className="flex cursor-grab gap-3 overflow-x-auto overflow-y-hidden px-4 py-8 active:cursor-grabbing md:px-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{children}</div>
  <button aria-label="Scroll right" onClick={()=>by(1)} className="absolute inset-y-0 right-0 z-30 hidden w-12 place-items-center bg-gradient-to-l from-black/70 to-transparent text-white opacity-0 transition-opacity group-hover/row:opacity-100 md:grid"><ChevronRight size={34}/></button></div>}
