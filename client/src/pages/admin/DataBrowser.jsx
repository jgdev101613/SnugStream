import { useState, useEffect } from 'react';
import { Pencil, Search as SearchI, Trash2 } from 'lucide-react';
import { Sk } from '../../components/ui/Skeleton';
import { api } from '../../lib/api';
import { icb } from '../../lib/classes';
import { useInfinite } from '../../lib/hooks';
import { Search } from '../Search';
import { RowEditor } from './RowEditor';

/** Admin → Database → raw data browser: pick a table, search, edit (write) or delete rows. */
export function DataBrowser({ tables, onChanged }) {
  const [table, setTable] = useState('users');
  const [q, setQ] = useState('');
  const [qd, setQd] = useState('');
  const [n, setN] = useState(0);
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { const t = setTimeout(() => setQd(q), 400); return () => clearTimeout(t); }, [q]);
  const L = useInfinite(`/admin/db/tables/${table}?q=${encodeURIComponent(qd)}`, 10, [n]);
  const refresh = () => { setN((x) => x + 1); onChanged?.(); };
  const del = (row) => {
    if (!confirm(`Delete ${table}/${row.id}? This cannot be undone.`)) return;
    api(`/admin/db/tables/${table}/${encodeURIComponent(row.id)}`, { method: 'DELETE' }).then(refresh).catch((e) => setErr(e.message));
  };
  return (
    <div className="grid gap-3">
      <b>Data browser</b>
      <div className="flex flex-wrap gap-2">
        {tables.map((t) => (
          <button key={t.name} onClick={() => { setTable(t.name); setErr(''); }} className={`rounded-full border px-3 py-1.5 text-sm font-medium ${table === t.name ? 'border-brand bg-brand text-white' : 'border-line text-mut hover:border-brand'}`}>{t.name}</button>
        ))}
      </div>
      <div className="flex min-w-0 items-center gap-2 rounded-xl border border-line bg-card px-3">
        <SearchI size={16} className="text-mut" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${table}…`} className="min-w-0 flex-1 bg-transparent py-2.5 outline-none" />
      </div>
      {err && <p className="text-sm text-red-400">{err}</p>}
      <div className="grid max-h-[28rem] gap-2 overflow-y-auto overflow-x-hidden pr-1">
        {L.items.map((row) => (
          <div key={row.id} className="grid gap-1 rounded-xl border border-line bg-bg p-3">
            <div className="flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate text-sm font-semibold">{row.id}</code>
              <button className={icb} aria-label={'Edit ' + row.id} title="View / edit" onClick={() => setEdit(row.id)}><Pencil size={15} /></button>
              <button className={icb} aria-label={'Delete ' + row.id} title="Delete" onClick={() => del(row)}><Trash2 size={15} /></button>
            </div>
            <code className="break-all text-xs text-mut">{row.preview}</code>
          </div>
        ))}
        {L.busy && [0, 1, 2].map((i) => <Sk key={i} cls="h-16" />)}
        <div ref={L.end} className="h-1" />
        {!L.more && !L.items.length && !L.busy && <p className="text-mut">No rows.</p>}
      </div>
      {L.total > 0 && <small className="text-mut">{L.items.length} of {L.total}</small>}
      {edit && <RowEditor table={table} id={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); refresh(); }} />}
    </div>
  );
}
