import { Fragment } from 'react';
import { X } from 'lucide-react';
import { cb } from '../lib/classes';

/** Keyboard + touch shortcut cheat-sheet (press ? in the player). Keep in sync with the key map in Player.jsx. */
const KEYS = [['Space / K', 'Play · pause'], ['← → / J L', 'Seek 10 s'], ['0–9', 'Jump to 0–90%'], ['↑ ↓', 'Volume'], ['M', 'Mute'], ['F', 'Fullscreen'], ['C', 'Subtitles'], ['P', 'Picture-in-picture'], ['< >', 'Slower · faster'], ['B', 'Audio boost (100 → 150 → 200 → 300%)'], ['[ ]  ·  { }', 'Subtitle sync 0.1 s · 0.5 s'], ['Home / End', 'Start · end'], ['?', 'This help'], ['Esc', 'Close player']];

export function ShortcutsHelp({ onClose }) {
  return (
    <div className="absolute inset-0 z-20 grid place-items-center bg-black/80 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-950 p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between"><b>Keyboard shortcuts</b><button className={cb} onClick={onClose}><X /></button></div>
        <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {KEYS.map(([k, d]) => (<Fragment key={k}><kbd className="rounded bg-white/10 px-2 py-0.5 text-center text-xs font-semibold">{k}</kbd><span className="text-zinc-300">{d}</span></Fragment>))}
        </div>
        <p className="mt-4 text-xs text-zinc-400">Touch: double-tap the sides to seek 10 s, swipe up or down on the right for volume and on the left for brightness.</p>
      </div>
    </div>
  );
}
