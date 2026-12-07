import { useState, useEffect } from 'react';
import { Cpu, RefreshCw } from 'lucide-react';
import { Sec } from '../../components/ui/Controls';
import { api } from '../../lib/api';
import { bG, inp } from '../../lib/classes';

/** Admin → Transcoding: pick the encoder (hardware encoders appear only if a real test encode worked). */
export function TranscodingSection() {
  const [cfg, setCfg] = useState({});
  const [hw, setHw] = useState({ detected: [] });
  const [msg, setMsg] = useState('');
  const load = () => { api('/admin/cfg').then(setCfg); api('/admin/hw').then(setHw); };
  useEffect(load, []);
  const choose = (v) => api('/admin/cfg', { method: 'PATCH', body: { hw: v } }).then(() => load());
  const redetect = () => { setMsg('Detecting…'); api('/admin/hw/detect', { method: 'POST' }).then(() => { setMsg(''); load(); }); };
  return (
    <Sec t="Transcoding" d={hw.detected.length ? `Hardware acceleration available: ${hw.detected.join(', ')}` : 'Software encoding (no GPU encoder detected)'} Ic={Cpu}>
      <div className="flex flex-wrap items-center gap-3">
        <select className={inp} value={cfg.hw || 'auto'} onChange={(e) => choose(e.target.value)}>
          <option value="auto">Auto (use hardware when it works)</option>
          <option value="off">Software only (libx264)</option>
          {hw.detected.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <button className={bG} onClick={redetect}><RefreshCw size={16} />Re-detect</button>
      </div>
      {msg && <p className="text-sm text-mut">{msg}</p>}
      <p className="text-sm text-mut">Active encoder: <b className="text-fg">{hw.active || '…'}</b>. If a hardware encode fails mid-stream, Snugstream falls back to software automatically.</p>
    </Sec>
  );
}
