/**
 * Small formatting helpers: time, language/region names, "time ago", supported streaming regions.
 */
export const fmt=s=>{s=~~s;const h=~~(s/3600);return(h?h+':':'')+String(~~(s/60)%60).padStart(h?2:1,'0')+':'+String(s%60).padStart(2,'0')};

export const lang=c=>{try{return new Intl.DisplayNames(['en'],{type:'language'}).of(c)}catch{return c}};

export const region=c=>{try{return new Intl.DisplayNames(['en'],{type:'region'}).of(c)}catch{return c}};

export const REGIONS='US GB CA AU PH SG MY ID TH VN IN JP KR DE FR ES IT BR MX NL SE NO DK FI IE NZ ZA AE SA TR PL AR CL CO'.split(' ');

export const ago=t=>{const s=(Date.now()-t)/1000;return s<60?'just now':s<3600?~~(s/60)+'m ago':s<86400?~~(s/3600)+'h ago':new Date(t).toLocaleDateString('en-US',{dateStyle:'medium'})};
