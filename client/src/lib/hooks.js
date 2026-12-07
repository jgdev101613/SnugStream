/**
 * Reusable hooks: hash router, localStorage state, infinite scrolling lists, TV remote navigation.
 */
import { useState, useEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { api } from './api';

export const useHash=()=>{const[h,s]=useState(location.hash.slice(1)||'/');useEffect(()=>{const f=()=>{s(location.hash.slice(1)||'/');scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);return h};

/** useState persisted in localStorage (merged over defaults). */
export const useLS=(k,d)=>{const[v,s]=useState(()=>({...d,...JSON.parse(localStorage[k]||'{}')}));return[v,n=>{s(n);localStorage[k]=JSON.stringify(n)}]};

/** Infinite-scroll list: loads 10 at a time from a paginated endpoint, caches pages, re-fetches when `path` changes. */
export function useInfinite(path,limit,deps=[]){const[S,setS]=useState({items:[],more:true,busy:false,total:0}),R=useRef(S),end=useRef(),cache=useRef(new Map()),P=useRef(path);R.current=S;P.current=path;
 const next=async()=>{const c=R.current;if(c.busy||!c.more)return;setS(x=>({...x,busy:true}));const p=P.current,off=c.items.length,k=p+':'+off;try{let r=cache.current.get(k);if(!r){r=await api(`${p}${p.includes('?')?'&':'?'}offset=${off}&limit=${limit}`,{quiet:1});cache.current.set(k,r)}if(P.current!==p)return;setS(x=>({items:[...x.items,...r.items],more:r.hasMore,busy:false,total:r.total}))}catch{setS(x=>({...x,busy:false,more:false}))}};
 const reset=()=>{cache.current.clear();setS({items:[],more:true,busy:false,total:0})};
 useEffect(reset,[path,...deps]);
 useEffect(()=>{const o=new IntersectionObserver(([e])=>e.isIntersecting&&next(),{rootMargin:'160px'});end.current&&o.observe(end.current);return()=>o.disconnect()},[path,S.items.length,S.more,S.busy]);
 return{...S,end,reset,setItems:f=>setS(x=>({...x,items:f(x.items)}))}}

/** TV mode: arrow keys move focus to the nearest focusable element (remote / D-pad support). */
export function useSpatialNav(on){useEffect(()=>{if(!on)return;const k=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;const ae=document.activeElement;if(ae&&/INPUT|SELECT|TEXTAREA/.test(ae.tagName)&&d[0]!==0)return;
 const els=[...document.querySelectorAll('a[href],button:not([disabled]),input,select')].filter(x=>x.offsetParent&&x.getBoundingClientRect().width>0);e.preventDefault();const cur=els.includes(ae)?ae:null;if(!cur){els[0]?.focus();return}
 const a=cur.getBoundingClientRect(),ax=a.x+a.width/2,ay=a.y+a.height/2;let best,bs=1e12;for(const x of els){if(x===cur)continue;const b=x.getBoundingClientRect(),dx=b.x+b.width/2-ax,dy=b.y+b.height/2-ay,pr=dx*d[0]+dy*d[1];if(pr<=0)continue;const sc=pr+(Math.abs(dx*d[1])+Math.abs(dy*d[0]))*2;if(sc<bs){bs=sc;best=x}}
 if(best){best.focus({preventScroll:true});best.scrollIntoView({block:'center',inline:'center',behavior:'smooth'})}};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[on])}
