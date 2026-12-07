/**
 * Fade-up on scroll.
 */
import { useState, useEffect, useRef } from 'react';

export const Reveal=({children,d=0,cls=''})=>{const r=useRef(),[on,setOn]=useState(false);useEffect(()=>{const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){setOn(true);o.disconnect()}},{threshold:.1});o.observe(r.current);return()=>o.disconnect()},[]);return<div ref={r} style={{transitionDelay:d+'ms'}} className={`transition-all duration-700 ${on?'opacity-100 translate-y-0':'opacity-0 translate-y-8'} ${cls}`}>{children}</div>};
/* ---------- subtitle style ---------- */
