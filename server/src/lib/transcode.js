/**
 * lib/transcode.js: live transcoding with ffmpeg (quality switching) + hardware encoder detection.
 *
 * Hardware encoders are only used if a real test encode succeeds at startup (or after "Re-detect" in Admin).
 * If a hardware encode fails before sending data, we transparently fall back to software x264.
 * To add an encoder: add an entry to ENCODERS (it returns input flags, a video filter and encoder flags).
 */
import { execFile, spawn } from 'child_process';
import { env } from '../config.js';
import { db } from '../db/store.js';

const rate = (kbps) => ['-b:v', kbps + 'k', '-maxrate', kbps + 'k', '-bufsize', 2 * kbps + 'k'];
const scale = (h) => `scale=-2:${h}`;

export const ENCODERS = {
  libx264: (h, b) => ({ dev: [], vf: scale(h), v: ['-c:v', 'libx264', '-preset', 'veryfast', ...rate(b)] }),
  h264_nvenc: (h, b) => ({ dev: [], vf: scale(h), v: ['-c:v', 'h264_nvenc', '-preset', 'p4', ...rate(b)] }),
  h264_qsv: (h, b) => ({ dev: [], vf: scale(h), v: ['-c:v', 'h264_qsv', '-preset', 'veryfast', ...rate(b)] }),
  h264_amf: (h, b) => ({ dev: [], vf: scale(h), v: ['-c:v', 'h264_amf', ...rate(b)] }),
  h264_videotoolbox: (h, b) => ({ dev: [], vf: scale(h), v: ['-c:v', 'h264_videotoolbox', ...rate(b)] }),
  h264_vaapi: (h, b) => ({ dev: ['-vaapi_device', env.VAAPI_DEVICE], vf: `format=nv12,hwupload,scale_vaapi=w=-2:h=${h}`, v: ['-c:v', 'h264_vaapi', ...rate(b)] }),
};

let detected = [];
export const detectedEncoders = () => detected;

const runOk = (args) => new Promise((resolve) => {
  const f = spawn('ffmpeg', args, { stdio: 'ignore' });
  const t = setTimeout(() => f.kill('SIGKILL'), 8000);
  f.on('error', () => { clearTimeout(t); resolve(false); });
  f.on('close', (code) => { clearTimeout(t); resolve(code === 0); });
});

/** Try a tiny real encode with each hardware encoder. */
export async function detectEncoders() {
  detected = [];
  for (const name of Object.keys(ENCODERS).filter((n) => n !== 'libx264')) {
    const e = ENCODERS[name](240, 1000);
    const ok = await runOk(['-v', 'error', ...e.dev, '-f', 'lavfi', '-i', 'testsrc=d=0.2:s=320x240:r=10', '-vf', e.vf, ...e.v, '-frames:v', '2', '-f', 'null', '-']);
    if (ok) detected.push(name);
  }
  console.log('Hardware encoders:', detected.join(', ') || 'none (software x264)');
  return detected;
}

/** Encoder to use right now, based on Admin → Transcoding. */
export const activeEncoder = () => (db.cfg.hw === 'off' ? 'libx264' : detected.includes(db.cfg.hw) ? db.cfg.hw : detected[0] || 'libx264');

/** Time (s) of the last video keyframe at or before `t`: where a copied stream starts when you seek to `t`. Falls back to `t`. */
export const keyframeBefore = (file, t) => new Promise((resolve) => {
  const from = Math.max(0, t - 40);
  execFile('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', '-read_intervals', `${from}%+${(t - from + 0.5).toFixed(2)}`, file],
    { timeout: 15000, maxBuffer: 4e6 }, (err, out) => {
      if (err) return resolve(t);
      const ks = out.split('\n').map((l) => l.split(',')).filter(([p, f]) => f?.includes('K') && +p <= t + 0.001).map(([p]) => +p);
      resolve(ks.length ? Math.max(...ks) : t);
    });
});

/**
 * Pipe a fragmented-MP4 stream of `movie` to the response. Query: h=height b=kbps ss=start seconds, c=1 → "compatible audio" mode.
 *  - c=1: the video is COPIED (no quality loss, almost no CPU) and the first audio track is converted to stereo AAC. This fixes
 *         files whose audio (AC3 / E-AC3 / DTS / TrueHD) browsers can't decode. If the video can't be copied into MP4 it falls
 *         back to the full transcode below.
 *  - else: full re-encode at the requested height/bitrate (quality switching).
 */
export function streamTranscode(movie, query, res) {
  const height = Math.min(2160, +query.h || 720);
  const kbps = Math.min(40000, +query.b || 4000);
  const start = Math.max(0, +query.ss || 0);
  const out = ['-movflags', 'frag_keyframe+empty_moov+default_base_moof', '-f', 'mp4', 'pipe:1'];
  res.writeHead(200, { 'Content-Type': 'video/mp4' });
  const run = (name) => {
    const copy = name === 'copy';
    let args;
    if (copy) {
      // -noaccurate_seek: a copied video can only start on a keyframe, so the audio must start there too. Without it ffmpeg trims the
      // audio to the exact -ss time but starts the video at the earlier keyframe → audio ahead/behind by up to a whole GOP after every seek.
      args = ['-v', 'error', '-ss', String(start), '-noaccurate_seek', '-i', movie.path, '-map', '0:v:0', '-map', '0:a:0?', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ac', '2',
        '-avoid_negative_ts', 'make_zero', ...out];
    } else {
      const e = ENCODERS[name](height, kbps);
      args = ['-v', 'error', ...e.dev, ...(name === 'libx264' ? [] : ['-hwaccel', 'auto']), '-ss', String(start), '-i', movie.path,
        '-vf', e.vf, ...e.v, '-g', '48', '-c:a', 'aac', '-b:a', '160k', ...out];
    }
    let sent = false;
    const ff = spawn('ffmpeg', args);
    ff.stdout.once('data', () => { sent = true; });
    ff.stdout.pipe(res, { end: false });
    ff.on('error', () => res.end());
    ff.on('close', (code) => {
      if (!sent && code !== 0 && copy) run(activeEncoder()); // can't copy this video into MP4 → re-encode it
      else if (!sent && code !== 0 && name !== 'libx264') run('libx264');
      else res.end();
    });
    res.on('close', () => ff.kill('SIGKILL'));
  };
  run(query.c ? 'copy' : activeEncoder());
}
