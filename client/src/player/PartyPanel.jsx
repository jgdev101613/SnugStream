import { Crown, Globe, Lock, RefreshCw, UserMinus, Users } from 'lucide-react';
import { Av } from '../components/ui/Av';
import { bG, bP } from '../lib/classes';
import { fmt } from '../lib/format';

/**
 * Watch-together panel (opened from the player's top bar). The Player owns the WebSocket and passes callbacks:
 *  onStart() creates a party with the chosen visibility; wsend() sends host commands (kick / perm / vis / react).
 *  Sync: the HOST's position is the truth. `peers` (host only) = last position each guest reported, `now` = my position.
 *  Guests get Sync / Ask-host buttons when `drift` is large; the host gets "match" buttons for guests who are elsewhere.
 * Server rules live in server/src/realtime/parties.js.
 */
const LAG = 3; // seconds of difference before we call someone out of sync

export function PartyPanel({ room, peers = {}, now = 0, drift = 0, wait, onSync, onAsk, onSyncAll, onMatch, pvis, setPvis, onStart, wsend, onLeave }) {
  const myId = localStorage.pf;
  const owner = room && room.hostId === myId;
  return (
    <div className="absolute right-3 top-16 z-10 grid max-h-[80vh] w-80 max-w-[calc(100%-1.5rem)] animate-[pop_.2s_ease] gap-4 overflow-y-auto overflow-x-hidden rounded-2xl border border-white/10 bg-zinc-950 p-4 shadow-2xl sm:p-5">
      {!room ? (
        <>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-gradient-to-br from-brand to-fuchsia-600"><Users size={20} /></span>
            <div className="min-w-0"><b>Watch together</b><p className="text-xs text-zinc-400">You control who can join and what they can do.</p></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[['private', 'Private', 'Only profiles on your account', Lock], ['public', 'Public', 'Any profile on this server', Globe]].map(([k, l, d, I]) => (
              <button key={k} onClick={() => setPvis(k)} className={`grid min-w-0 gap-1 rounded-xl border p-3 text-left transition ${pvis === k ? 'border-brand bg-brand/15' : 'border-white/10 hover:border-white/30'}`}>
                <span className="flex items-center gap-2 text-sm font-semibold"><I size={15} />{l}</span>
                <span className="text-[11px] leading-tight text-zinc-400">{d}</span>
              </button>
            ))}
          </div>
          <button className={bP} onClick={onStart}>Start a {pvis} party</button>
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <b className="flex items-center gap-2"><span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />Party live</b>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs">{room.vis === 'private' ? <Lock size={12} /> : <Globe size={12} />}{room.vis === 'private' ? 'Private' : 'Public'}</span>
          </div>
          {owner && <button className="rounded-lg border border-white/15 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/10" onClick={() => wsend({ type: 'vis', vis: room.vis === 'public' ? 'private' : 'public' })}>Make {room.vis === 'public' ? 'private' : 'public'}</button>}
          {owner && room.members.length > 1 && <button className="flex items-center justify-center gap-2 rounded-lg bg-brand/20 py-2 text-xs font-semibold text-white ring-1 ring-brand/60 hover:bg-brand/30" onClick={onSyncAll}><RefreshCw size={14} />Sync everyone to my time</button>}
          {!owner && Math.abs(drift) > LAG && (
            <div className="grid gap-2 rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-xs">
              <b className="text-amber-300">{wait ? 'Buffering · ' : ''}{fmt(Math.abs(drift))} {drift < 0 ? 'behind' : 'ahead of'} the host</b>
              <div className="flex gap-2"><button className="flex-1 rounded-lg bg-brand py-1.5 font-bold" onClick={onSync}>Sync to host</button><button className="flex-1 rounded-lg bg-white/10 py-1.5 font-semibold hover:bg-white/20" onClick={onAsk}>Ask host to match me</button></div>
            </div>
          )}
          {owner && room.members.length > 1 && <p className="text-[11px] leading-tight text-zinc-500">New viewers can only watch. Tap Play / Pause or Seek / Jump under a name to let them control playback.</p>}
          <div className="grid gap-2">
            {room.members.map((x) => {
              const me = x.id === myId;
              const host = x.id === room.hostId;
              const pr = owner && !host ? peers[x.id] : null;
              const at = pr ? (pr.buf || !pr.pl ? pr.t : pr.t + (Date.now() - pr.at) / 1000) : null; // where they are now
              const diff = at == null ? 0 : at - now;
              return (
                <div key={x.id} className="grid gap-2 rounded-xl bg-zinc-900 p-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Av p={x} cls="h-9 w-9 flex-none rounded-full" />
                    <span className="min-w-0 flex-1 truncate text-sm">{x.name}{me && <span className="text-zinc-500"> (you)</span>}</span>
                    {host && <Crown size={16} className="flex-none text-amber-400" />}
                    {pr && pr.buf && <span className="flex-none rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">Buffering</span>}
                    {pr && !pr.buf && Math.abs(diff) <= LAG && <span className="flex-none rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] font-semibold text-green-400">In sync</span>}
                    {owner && !host && (
                      <button aria-label={'Remove ' + x.name} title="Remove from party" onClick={() => confirm('Remove ' + x.name + ' from the party? They will not be able to rejoin.') && wsend({ type: 'kick', id: x.id })} className="grid h-8 w-8 flex-none place-items-center rounded-lg text-zinc-400 hover:bg-red-500/20 hover:text-red-400"><UserMinus size={16} /></button>
                    )}
                  </div>
                  {pr && Math.abs(diff) > LAG && (
                    <div className="flex items-center gap-2 rounded-lg bg-amber-400/10 px-2 py-1.5 text-[11px] text-amber-300">
                      <span className="min-w-0 flex-1">{fmt(Math.abs(diff))} {diff < 0 ? 'behind' : 'ahead'} · at {fmt(Math.max(0, at))}</span>
                      <button className="flex-none rounded-md bg-white/10 px-2 py-1 font-semibold text-white hover:bg-white/20" onClick={() => onMatch(Math.max(0, at))}>Go to their time</button>
                    </div>
                  )}
                  {!host && (owner ? (
                    <div className="flex gap-2">
                      {[['play', 'Play / Pause'], ['seek', 'Seek / Jump']].map(([k, l]) => (
                        <button key={k} aria-pressed={x[k]} onClick={() => wsend({ type: 'perm', id: x.id, play: k === 'play' ? !x.play : x.play, seek: k === 'seek' ? !x.seek : x.seek })} className={`flex-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${x[k] ? 'bg-brand/25 text-white ring-1 ring-brand' : 'bg-white/5 text-zinc-500 line-through'}`}>{l}</button>
                      ))}
                    </div>
                  ) : (!x.play || !x.seek) && <p className="text-[11px] text-zinc-500">{!x.play && !x.seek ? 'View only' : !x.play ? 'No play/pause' : 'No seeking'}</p>)}
                </div>
              );
            })}
          </div>
          <div className="flex justify-between">{['❤️', '😂', '😮', '👏', '🔥', '😢'].map((e) => <button key={e} onClick={() => wsend({ type: 'react', emoji: e })} className="text-2xl transition hover:scale-125 active:scale-90">{e}</button>)}</div>
          <button className={bG + ' !text-white'} onClick={onLeave}>Leave party</button>
        </>
      )}
    </div>
  );
}
