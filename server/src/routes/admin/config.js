/** routes/admin/config.js: network access, streaming region, transcoder, seasonal theme. */
import { Router } from 'express';
import { db, save } from '../../db/store.js';
import { L } from '../../lib/activity.js';
import { ENCODERS, activeEncoder, detectEncoders, detectedEncoders } from '../../lib/transcode.js';

const r = Router();
const SEASONS = ['auto', 'dry', 'rainy', 'off'];
const XMAS = ['auto', 'on', 'off'];

r.get('/cfg', (req, res) => res.json({ ...db.cfg, theme: db.pub.theme }));

r.patch('/cfg', (req, res) => {
  const b = req.body;
  if ('remote' in b) db.cfg.remote = !!b.remote;
  if (/^[A-Z]{2}$/.test(b.region)) db.cfg.region = b.region;
  if (['auto', 'off', ...Object.keys(ENCODERS)].includes(b.hw)) db.cfg.hw = b.hw;
  if (b.theme) {
    if (SEASONS.includes(b.theme.mode)) db.pub.theme.mode = b.theme.mode;
    if (XMAS.includes(b.theme.xmas)) db.pub.theme.xmas = b.theme.xmas;
    L(req, 'theme', `${db.pub.theme.mode} / christmas ${db.pub.theme.xmas}`);
  }
  save();
  res.json({ ...db.cfg, theme: db.pub.theme });
});

r.get('/hw', (req, res) => res.json({ detected: detectedEncoders(), active: activeEncoder(), setting: db.cfg.hw }));
r.post('/hw/detect', async (req, res) => { await detectEncoders(); res.json({ detected: detectedEncoders(), active: activeEncoder() }); });

export default r;
