import { useState, useEffect } from 'react';
import { Trash2, User } from 'lucide-react';
import { Av } from '../../components/ui/Av';
import { Sec, Sw } from '../../components/ui/Controls';
import { api } from '../../lib/api';
import { bP, icb, inp } from '../../lib/classes';

/** Admin → Users: create accounts (users then make their own profiles), set Watch/Subs permissions, delete. */
export function UsersSection() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ username: '', password: '', perms: { play: true, subs: true } });
  const [msg, setMsg] = useState('');
  const load = () => api('/admin/users').then(setUsers);
  useEffect(() => { load(); }, []);
  const run = (p) => p.then(() => { setMsg(''); load(); }).catch((e) => setMsg(e.message));
  const setPerm = (u, k, v) => run(api('/admin/users/' + u.id, { method: 'PATCH', body: { perms: { ...u.perms, [k]: v } } }));
  return (
    <Sec t="Users" d="Accounts and permissions" Ic={User}>
      {msg && <p className="text-red-400">{msg}</p>}
      {users.map((x) => (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-bg p-3" key={x.id}>
          <div className="flex -space-x-2">{x.profiles?.map((p) => <Av key={p.id} p={p} cls="h-8 w-8 rounded-full ring-2 ring-bg" />)}</div>
          <div className="min-w-32 flex-1"><b>{x.username}</b><small className="block text-mut">{x.role} · {x.profiles?.length || 1} profiles</small></div>
          {x.role !== 'admin' && (
            <>
              <Sw on={x.perms.play} set={(v) => setPerm(x, 'play', v)} label="Watch" />
              <Sw on={x.perms.subs} set={(v) => setPerm(x, 'subs', v)} label="Subs" />
              <button className={icb} aria-label="Delete" onClick={() => confirm('Delete ' + x.username + '?') && run(api('/admin/users/' + x.id, { method: 'DELETE' }))}><Trash2 size={16} /></button>
            </>
          )}
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <input className={inp + ' flex-1'} placeholder="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
        <input className={inp + ' flex-1'} placeholder="password (8+)" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button className={bP} onClick={() => run(api('/admin/users', { method: 'POST', body: form }).then(() => setForm({ ...form, username: '', password: '' })))}>Create user</button>
      </div>
    </Sec>
  );
}
