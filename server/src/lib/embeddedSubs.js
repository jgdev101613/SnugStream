/**
 * lib/embeddedSubs.js: subtitles stored INSIDE the video file (MKV, MP4, …).
 *  - probeFile(file)            ffprobe at scan time → text subtitle tracks, audio compatibility, duration
 *  - extractEmbedded(media,sub) ffmpeg → WebVTT file, cached in server/data/subcache (first use can take a while)
 * Picture-based tracks (PGS/VobSub) can't be shown as text and are skipped. Needs ffmpeg + ffprobe on PATH.
 */
import { execFile, spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { DATA_DIR } from '../config.js';

const CACHE_DIR = path.join(DATA_DIR, 'subcache');
const TEXT_CODECS = new Set(['subrip', 'srt', 'ass', 'ssa', 'mov_text', 'webvtt', 'text', 'subviewer', 'microdvd']);
const LANGS = { eng: 'English', spa: 'Spanish', fre: 'French', fra: 'French', ger: 'German', deu: 'German', ita: 'Italian', por: 'Portuguese', jpn: 'Japanese', kor: 'Korean', chi: 'Chinese', zho: 'Chinese', rus: 'Russian', ara: 'Arabic', tgl: 'Filipino', fil: 'Filipino', ind: 'Indonesian', tha: 'Thai', vie: 'Vietnamese', hin: 'Hindi', tur: 'Turkish', dut: 'Dutch', nld: 'Dutch', pol: 'Polish', swe: 'Swedish', und: 'Unknown' };

/** Audio codecs every browser can decode. Anything else (AC3, E-AC3, DTS, TrueHD, …) plays as silence in <video>. */
const BROWSER_AUDIO = new Set(['aac', 'mp3', 'opus', 'vorbis', 'flac', 'pcm_s16le', 'pcm_s24le', 'pcm_s32le', 'pcm_f32le', 'pcm_u8']);

/**
 * One ffprobe run per file → { embedded, ax, dur }
 *  embedded: text subtitle tracks [{ embedded:true, stream:<n-th subtitle stream>, label }]
 *  ax:       true when the FIRST audio track can't be decoded by browsers (the player then streams it with the audio converted to AAC)
 *  dur:      duration in seconds (needed for the seek bar while streaming that converted version)
 */
export function probeFile(file) {
  return new Promise((resolve) => {
    const none = { embedded: [], ax: false, dur: 0 };
    execFile('ffprobe', ['-v', 'error', '-show_entries', 'stream=index,codec_type,codec_name:stream_tags=language,title:format=duration', '-of', 'json', file],
      { timeout: 30000, maxBuffer: 4e6 }, (err, out) => {
        if (err) return resolve(none); // ffprobe missing or unreadable file → nothing known
        try {
          const j = JSON.parse(out), streams = j.streams || [];
          const audio = streams.find((s) => s.codec_type === 'audio');
          const embedded = streams.filter((s) => s.codec_type === 'subtitle').map((s, n) => ({ s, n })).filter(({ s }) => TEXT_CODECS.has(s.codec_name)).map(({ s, n }) => {
            const code = (s.tags?.language || '').toLowerCase();
            const name = LANGS[code] || (code && code !== 'und' ? code.toUpperCase() : `Track ${n + 1}`);
            return { embedded: true, stream: n, label: `${name}${s.tags?.title ? ' · ' + s.tags.title : ''} (embedded)` };
          });
          resolve({ embedded, ax: !!audio && !BROWSER_AUDIO.has(audio.codec_name), dur: Math.round(+j.format?.duration || 0) });
        } catch { resolve(none); }
      });
  });
}

/** Text subtitle tracks only (kept for callers that don't need the rest). */
export const probeEmbedded = async (file) => (await probeFile(file)).embedded;

const jobs = new Map(); // one extraction per track at a time

/** Extract one embedded track to WebVTT (cached). Resolves with the .vtt file path. */
export function extractEmbedded(media, sub) {
  const out = path.join(CACHE_DIR, `${media.id}-${sub.stream}.vtt`);
  if (fs.existsSync(out)) return Promise.resolve(out);
  if (jobs.has(out)) return jobs.get(out);
  const job = new Promise((resolve, reject) => {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    const tmp = out + '.part';
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-i', media.path, '-map', `0:s:${sub.stream}`, '-f', 'webvtt', tmp]);
    const timer = setTimeout(() => ff.kill('SIGKILL'), 10 * 60e3);
    ff.on('error', () => { clearTimeout(timer); reject(new Error('ffmpeg is not available on the server')); });
    ff.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0 && fs.existsSync(tmp)) { fs.renameSync(tmp, out); resolve(out); } else reject(new Error('Could not extract this subtitle track'));
    });
  }).finally(() => jobs.delete(out));
  jobs.set(out, job);
  return job;
}
