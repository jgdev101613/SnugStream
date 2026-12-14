/**
 * App constants: My List categories, request status chips, accent colours, sort options, log colours, quality ladder, subtitle languages.
 */
import { Check, Clock, PackageCheck, Play, Star, ThumbsUp, X } from 'lucide-react';

export const CATS=[['favorites','Favorites',Star],['later','Watch Later',Clock],['watching','Watching',Play],['watched','Already Watched',Check],['liked','Liked',ThumbsUp]];

export const STI={pending:[Clock,'bg-amber-500/20 text-amber-400'],approved:[Check,'bg-green-500/20 text-green-400'],done:[PackageCheck,'bg-violet-500/20 text-violet-300'],declined:[X,'bg-red-500/20 text-red-400']};

export const SORTS={added:['Recently added',(a,b)=>b.at-a.at],title:['Title A–Z',(a,b)=>a.m.title.localeCompare(b.m.title)],rating:['Highest rated',(a,b)=>(b.m.rating||0)-(a.m.rating||0)],year:['Newest release',(a,b)=>(+b.m.year||0)-(+a.m.year||0)]};

export const HUES=['#8b5cf6','#a855f7','#6366f1','#d946ef'];

export const LC={login:'bg-green-500/20 text-green-400',login_failed:'bg-red-500/20 text-red-400',play:'bg-violet-500/20 text-violet-300',profile:'bg-zinc-500/20 text-zinc-300',user_created:'bg-amber-500/20 text-amber-400',user_deleted:'bg-amber-500/20 text-amber-400',scan:'bg-sky-500/20 text-sky-400',request:'bg-pink-500/20 text-pink-400',party_start:'bg-fuchsia-500/20 text-fuchsia-300',party_join:'bg-fuchsia-500/20 text-fuchsia-300',party_kick:'bg-red-500/20 text-red-400',theme:'bg-sky-500/20 text-sky-400',db_write:'bg-amber-500/20 text-amber-400',db_delete:'bg-red-500/20 text-red-400',db_backup:'bg-green-500/20 text-green-400',db_optimize:'bg-sky-500/20 text-sky-400',db_prune:'bg-amber-500/20 text-amber-400',sub_deleted:'bg-red-500/20 text-red-400',setup:'bg-green-500/20 text-green-400'};

export const QS=[{l:'Original',s:'Direct play',h:0},{l:'1080p',s:'20 Mbps',h:1080,b:20000},{l:'1080p',s:'8 Mbps',h:1080,b:8000},{l:'720p',s:'4 Mbps',h:720,b:4000},{l:'480p',s:'1.5 Mbps',h:480,b:1500},{l:'360p',s:'0.7 Mbps',h:360,b:700},{l:'Original',s:'Fixed audio · no re-encode',h:1,b:0,copy:1}];
/** Last entry of QS: original video copied as-is, audio converted to AAC (for AC3/DTS/TrueHD tracks browsers can't play). */
export const QFIX=QS[QS.length-1];

export const LANGS=[['en','English'],['es','Spanish'],['fr','French'],['de','German'],['pt-BR','Portuguese (BR)'],['it','Italian'],['ja','Japanese'],['ko','Korean'],['zh-CN','Chinese'],['ar','Arabic'],['tl','Filipino']];
