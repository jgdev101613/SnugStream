import { useState, useEffect } from 'react';
import { Folder, Trash2 } from 'lucide-react';
import { Sec } from '../../components/ui/Controls';
import { api } from '../../lib/api';
import { bG, bP, icb, inp } from '../../lib/classes';
import { useC } from '../../lib/context';

/** Admin → Libraries: folders to scan + the Scan button. Metadata is written inside each movie's .snugstream folder. */
export function LibrariesSection() {
  const { reload } = useC();
  const [libs, setLibs] = useState([]);
  const [form, setForm] = useState({ path: '', type: 'video' });
  const [msg, setMsg] = useState('');
  const load = () => api('/admin/libs').then(setLibs);
  useEffect(() => { load(); }, []);
  const run = (p) => p.then(() => { setMsg(''); load(); }).catch((e) => setMsg(e.message));
  const scan = () => {
    setMsg('Scanning… this can take a while');
    api('/admin/scan', { method: 'POST' }).then((x) => { setMsg(`Scan finished: added ${x.added}, total ${x.total}${x.fulfilled ? `, ${x.fulfilled} request(s) fulfilled` : ''}.`); reload(); }).catch((e) => setMsg(e.message));
  };
  return (
    <Sec t="Libraries" d="Where your media lives" Ic={Folder} open>
      {libs.map((x) => (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-bg p-3" key={x.id}>
          <span className="flex-1 break-all">{x.type === 'audio' ? '♪' : '🎬'} {x.path}</span>
          <button className={icb} aria-label="Remove" onClick={() => run(api('/admin/libs/' + x.id, { method: 'DELETE' }))}><Trash2 size={16} /></button>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <input className={inp + ' flex-1'} placeholder="/path/to/media" value={form.path} onChange={(e) => setForm({ ...form, path: e.target.value })} />
        <select className={inp} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="video">Movies</option><option value="audio">Music</option></select>
        <button className={bG} onClick={() => run(api('/admin/libs', { method: 'POST', body: form }).then(() => setForm({ ...form, path: '' })))}>Add</button>
      </div>
      <p className="text-sm text-mut">Metadata and artwork are saved inside each movie’s own <code>.snugstream</code> folder, so they travel with your files.</p>
      {msg && <p className="text-sm text-mut">{msg}</p>}
      <button className={bP + ' justify-self-start'} onClick={scan}>Scan libraries</button>
    </Sec>
  );
}
