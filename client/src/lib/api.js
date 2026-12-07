/**
 * Networking helpers: api() fetch wrapper (JWT + x-profile headers, top loading bar), stream/artwork URL builders.
 */
export const tok=()=>localStorage.t||'';

export let pend=0;export const lsn=new Set(),bump=d=>{pend+=d;lsn.forEach(f=>f(pend))};

/** fetch wrapper for /api: adds the JWT + selected profile, shows the top loading bar. `{quiet:1}` skips the bar. */
export const api=(p,o={})=>{const{quiet,...r}=o;if(!quiet)bump(1);return fetch('/api'+p,{...r,headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok(),'x-profile':localStorage.pf||''},body:o.body?JSON.stringify(o.body):undefined}).then(async x=>{if(!x.ok)throw new Error((await x.json().catch(()=>({}))).error||x.status);return x.status===204?null:x.json()}).finally(()=>{if(!quiet)bump(-1)})};

/** Stream URL for a movie. Extra query (?h=&b=&ss=) asks the server to transcode. */
export const url=(m,x='')=>`/api/stream/${m.id}?t=${tok()}${x}`;

/** Add the auth token to /api/art/... image URLs (img tags cannot send headers). */
export const A=u=>u&&u.startsWith('/api/')?u+'?t='+tok():u;

export const rimg=(p,sz)=>p?`/api/timg/${sz}/${p}?t=${tok()}`:null;
