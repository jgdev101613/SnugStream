/**
 * lib/transcode.js: live transcoding with ffmpeg (quality switching) + hardware encoder detection.
 *
 * Hardware encoders are only used if a real test encode succeeds at startup (or after "Re-detect" in Admin).
 * If a hardware encode fails before sending data, we transparently fall back to software x264.
 * To add an encoder: add an entry to ENCODERS (it returns input flags, a video filter and encoder flags).
 */
import { spawn } from 'child_process';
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

/** Pipe an fragmented-MP4 transcode of `movie` to the response. Query: h=height b=kbps ss=start seconds. */
export function streamTranscode(movie, query, res) {
  const height = Math.min(2160, +query.h || 720);
  const kbps = Math.min(40000, +query.b || 4000);
  const start = Math.max(0, +query.ss || 0);
  res.writeHead(200, { 'Content-Type': 'video/mp4' });
  const run = (name) => {
    const e = ENCODERS[name](height, kbps);
    const args = ['-v', 'error', ...e.dev, ...(name === 'libx264' ? [] : ['-hwaccel', 'auto']), '-ss', String(start), '-i', movie.path,
      '-vf', e.vf, ...e.v, '-c:a', 'aac', '-b:a', '160k', '-movflags', 'frag_keyframe+empty_moov+default_base_moof', '-f', 'mp4', 'pipe:1'];
    let sent = false;
    const ff = spawn('ffmpeg', args);
    ff.stdout.once('data', () => { sent = true; });
    ff.stdout.pipe(res, { end: false });
    ff.on('error', () => res.end());
    ff.on('close', (code) => { if (!sent && code !== 0 && name !== 'libx264') run('libx264'); else res.end(); });
    res.on('close', () => ff.kill('SIGKILL'));
  };
  run(activeEncoder());
}
