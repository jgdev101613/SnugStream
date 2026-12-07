/**
 * Small pop-up menu used by the player control bar.
 */
import { cb } from '../lib/classes';

export const Pop=({k,pn,setPn,children,label})=><div className="relative"><button className={cb+' px-3 text-sm font-bold'} onClick={()=>setPn(pn===k?null:k)}>{label}</button>{pn===k&&<div className="absolute bottom-[130%] right-0 max-h-[60vh] min-w-44 overflow-y-auto rounded-xl border border-white/10 bg-zinc-900 p-1 shadow-2xl animate-[pop_.15s_ease]">{children}</div>}</div>;
