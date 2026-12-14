import { X } from 'lucide-react';
import { SubStyle } from '../components/subtitles/SubStyle';
import { Seg } from '../components/ui/Controls';
import { A } from '../lib/api';
import { cb } from '../lib/classes';
import { SubGet, SubTracks } from './SubtitleTabs';

/**
 * Side drawer opened by the CC button: Tracks (choose/delete), Download (OpenSubtitles) and Style (live editor).
 * Tracks/Download are in SubtitleTabs.jsx; the style editor is components/subtitles/SubStyle.jsx.
 */
export function SubtitlePanel({ m, ti, setTi, tab, setTab, onClose, delay, onDelay, busy }) {
  return (
    <aside className="absolute inset-y-0 right-0 z-10 flex w-full animate-[fade_.2s_ease] flex-col overflow-hidden border-l border-white/10 bg-zinc-950 sm:w-[28rem]">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 p-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <b className="text-lg">Subtitles</b>
        <button className={cb} onClick={onClose} aria-label="Close"><X /></button>
      </div>
      <div className="border-b border-white/10 p-3"><Seg v={tab} set={setTab} opts={[['Tracks', 'Tracks'], ['Get', 'Download'], ['Style', 'Style']]} /></div>
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {tab === 'Tracks' && <SubTracks delay={delay} onDelay={onDelay} busy={busy} m={m} ti={ti} setTi={setTi} go={() => setTab('Get')} onDel={(i) => setTi((t) => (t === i ? -1 : t > i ? t - 1 : t))} />}
        {tab === 'Get' && <SubGet m={m} />}
        {tab === 'Style' && <SubStyle img={A(m.thumb || m.backdrop)} />}
      </div>
    </aside>
  );
}
