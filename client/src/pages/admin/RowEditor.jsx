import { useState, useEffect } from 'react';
import { Save, X } from 'lucide-react';
import { api } from '../../lib/api';
import { bG, bP, icb } from '../../lib/classes';

/** Modal: edit one database row as JSON (Admin → Database). Secrets are masked and kept when saved unchanged. */
export function RowEditor({ table, id, onClose, onSaved }) {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api(`/admin/db/tables/${table}/${encodeURIComponent(id)}`).then((r) => setText(JSON.stringify(r.data, null, 2))).catch((e) => setErr(e.message));
  }, [table, id]);
  const save = () => {
    let data;
    try { data = JSON.parse(text); } catch (e) { return setErr('Invalid JSON: ' + e.message); }
    setBusy(true);
    api(`/admin/db/tables/${table}/${encodeURIComponent(id)}`, { method: 'PUT', body: { data } }).then(onSaved).catch((e) => { setErr(e.message); setBusy(false); });
  };
  return (
    <div className="fixed inset-0 z-[300] grid place-items-center bg-black/80 p-3 animate-[fade_.2s_ease]" onClick={onClose}>
      <div className="grid max-h-[90vh] w-full max-w-2xl grid-cols-[minmax(0,1fr)] gap-3 overflow-hidden rounded-2xl border border-line bg-bg p-4 sm:p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2"><b className="min-w-0 flex-1 truncate">{table} / {id}</b><button className={icb} aria-label="Close" onClick={onClose}><X size={16} /></button></div>
        <p className="text-xs text-amber-400">Raw data. Mistakes here can break accounts or the library. Consider “Backup now” first.</p>
        <textarea value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} className="h-[50vh] w-full resize-none rounded-xl border border-line bg-card p-3 font-mono text-xs outline-none focus:ring-2 focus:ring-brand" />
        {err && <p className="text-sm text-red-400">{err}</p>}
        <div className="flex gap-2"><button className={bP} disabled={busy} onClick={save}><Save size={16} />Save</button><button className={bG} onClick={onClose}>Cancel</button></div>
      </div>
    </div>
  );
}
