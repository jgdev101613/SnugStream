import { useState, useEffect } from 'react';
import { Archive, Database, Download, Save, Trash2, Wrench } from 'lucide-react';
import { Sec } from '../../components/ui/Controls';
import { api, tok } from '../../lib/api';
import { bytes } from '../../lib/bytes';
import { bG, bP, icb, inp } from '../../lib/classes';
import { ago } from '../../lib/format';
import { DataBrowser } from './DataBrowser';

/**
 * Admin → Database (SQLite).
 *  - file info, backups (download/delete), optimize, JSON export, log retention
 *  - <DataBrowser/>: read, edit (write) and delete rows of every table
 * Server side: server/src/routes/admin/database.js + server/src/db/admin.js
 */
export function DatabaseSection() {
  const [info, setInfo] = useState(null);
  const [msg, setMsg] = useState('');
  const [days, setDays] = useState(90);
  const load = () => api('/admin/db').then((x) => { setInfo(x); setDays(x.logDays); }).catch((e) => setMsg(e.message));
  useEffect(() => { load(); }, []);
  const run = (p, label) => { setMsg(label + '…'); return p.then((r) => { setMsg(''); load(); return r; }).catch((e) => setMsg(e.message)); };
  const tk = tok();
  return (
    <Sec t="Database" d="SQLite file, backups and raw data (read · write · delete)" Ic={Database}>
      {msg && <p className="rounded-lg bg-card p-3 text-sm text-mut">{msg}</p>}
      {info && (
        <>
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-bg p-4 text-sm md:grid-cols-4">
            <div className="col-span-2 md:col-span-4"><small className="text-mut">Database file</small><b className="block break-all">{info.path}</b></div>
            <div><small className="text-mut">Size</small><b className="block">{bytes(info.size)}</b></div>
            <div><small className="text-mut">WAL (pending)</small><b className="block">{bytes(info.wal)}</b></div>
            <div><small className="text-mut">Journal mode</small><b className="block uppercase">{info.journal}</b></div>
            <div><small className="text-mut">SQLite</small><b className="block">{info.sqlite}</b></div>
          </div>
          <div className="flex flex-wrap gap-2">{info.tables.map((t) => <span key={t.name} className="rounded-full border border-line px-3 py-1 text-xs"><b>{t.name}</b> · {t.rows}</span>)}</div>

          <div className="flex flex-wrap gap-2">
            <button className={bP} onClick={() => run(api('/admin/db/backup', { method: 'POST' }), 'Creating backup')}><Archive size={16} />Backup now</button>
            <button className={bG} onClick={() => run(api('/admin/db/optimize', { method: 'POST' }), 'Optimizing')}><Wrench size={16} />Optimize</button>
            <a className={bG} href={`/api/admin/db/export?t=${tk}`} download><Download size={16} />Export JSON</a>
          </div>

          <div className="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-bg p-3">
            <label className="grid gap-1"><small className="font-semibold text-mut">Keep activity logs for</small>
              <select className={inp} value={days} onChange={(e) => setDays(+e.target.value)}>{[7, 30, 90, 180, 365].map((d) => <option key={d} value={d}>{d} days</option>)}</select>
            </label>
            <button className={bG} onClick={() => run(api('/admin/db/config', { method: 'PATCH', body: { logDays: days } }), 'Saving')}><Save size={16} />Save</button>
            <button className={bG} onClick={() => confirm(`Delete log rows older than ${info.logDays} days now?`) && run(api('/admin/db/prune', { method: 'POST' }), 'Pruning')}>Prune now</button>
          </div>

          <div className="grid gap-2">
            <b>Backups</b>
            {info.backups.length === 0 && <p className="text-sm text-mut">No backups yet. They are stored in <code>server/data/backups</code>.</p>}
            {info.backups.map((b) => (
              <div key={b.name} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-bg p-3 text-sm">
                <span className="min-w-0 flex-1 break-all">{b.name}<small className="block text-mut">{bytes(b.size)} · {ago(b.at)}</small></span>
                <a className={icb} aria-label={'Download ' + b.name} href={`/api/admin/db/backups/${encodeURIComponent(b.name)}?t=${tk}`}><Download size={16} /></a>
                <button className={icb} aria-label={'Delete ' + b.name} onClick={() => confirm('Delete this backup?') && run(api('/admin/db/backups/' + encodeURIComponent(b.name), { method: 'DELETE' }), 'Deleting')}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
          <DataBrowser tables={info.tables} onChanged={load} />
        </>
      )}
    </Sec>
  );
}
