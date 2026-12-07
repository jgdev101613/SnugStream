import { useState, useEffect } from 'react';
import { Globe } from 'lucide-react';
import { Sec, Sw } from '../../components/ui/Controls';
import { api } from '../../lib/api';
import { inp } from '../../lib/classes';
import { REGIONS, region } from '../../lib/format';

/** Admin → Web configuration: network access switch + default streaming region. (server: routes/admin/config.js) */
export function WebConfigSection() {
  const [cfg, setCfg] = useState({});
  const [err, setErr] = useState('');
  useEffect(() => { api('/admin/cfg').then(setCfg).catch((e) => setErr(e.message)); }, []);
  const patch = (body) => api('/admin/cfg', { method: 'PATCH', body }).then(setCfg).catch((e) => setErr(e.message));
  return (
    <Sec t="Web configuration" d="Network access and streaming region" Ic={Globe} open>
      {err && <p className="text-red-400">{err}</p>}
      <Sw on={!!cfg.remote} set={(v) => patch({ remote: v })} label="Allow access outside the local network (Tailscale, etc.)" />
      <p className="text-sm text-mut">Off = only this PC and your LAN can connect.</p>
      <label className="grid gap-1">
        <small className="font-semibold text-mut">Default streaming region</small>
        <select className={inp} value={cfg.region || 'US'} onChange={(e) => patch({ region: e.target.value })}>
          {REGIONS.map((x) => <option key={x} value={x}>{region(x)}</option>)}
        </select>
      </label>
    </Sec>
  );
}
