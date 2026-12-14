/**
 * Sign-in and first-run setup.
 */
import { useState } from 'react';
import { ChevronRight, Eye, EyeOff } from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { api } from '../lib/api';

export const Line = ({ label, type = 'text', value, set, right }) => (
  <label className="block">
    <span className="text-[10px] font-semibold tracking-[.25em] text-zinc-500">{label}</span>
    <div className="relative">
      <input
        type={type}
        value={value}
        onChange={(e) => set(e.target.value)}
        className="w-full border-b-2 border-zinc-700 bg-transparent py-2 pr-9 text-lg text-white outline-none transition focus:border-brand"
      />
      {right}
    </div>
  </label>
);

/** Ticket-style sign-in / first-run "create admin" screen. */
export function Auth({ setup, done }) {
  const [f, setF] = useState({ username: '', password: '', confirm: '' }),
    [e, setE] = useState(''),
    [show, setShow] = useState(false),
    [busy, setB] = useState(false),
    u = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const go = (ev) => {
    ev.preventDefault();
    if (setup && f.password !== f.confirm) return setE('Passwords do not match.');
    setB(true);
    api(setup ? '/setup' : '/login', { method: 'POST', body: { username: f.username, password: f.password } })
      .then((r) => {
        localStorage.t = r.token;
        done();
      })
      .catch((x) => setE(x.message === '401' ? 'That name and password don’t match.' : x.message))
      .finally(() => setB(false));
  };
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-black p-4 text-white">
      <div
        className="absolute inset-0 scale-110 animate-[kenburns_30s_ease-in-out_infinite_alternate] bg-cover bg-center blur-sm brightness-[.4]"
        style={{ backgroundImage: 'url(/background.jpeg)' }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(139,92,246,.4),transparent_50%),radial-gradient(circle_at_90%_95%,rgba(217,70,239,.3),transparent_45%)]" />
      <div className="ticket relative z-10 w-full max-w-3xl animate-[fadeUp_.7s_ease] md:flex">
        <aside className="flex items-center justify-between gap-4 bg-gradient-to-br from-brand via-violet-600 to-fuchsia-600 p-7 md:w-60 md:flex-none md:flex-col md:items-start md:justify-between md:border-r-2 md:border-dashed md:border-white/40">
          <Logo cls="h-9 w-auto brightness-0 invert" fb="text-white" />
          <div className="hidden w-full md:block">
            <p className="text-[10px] tracking-[.35em] text-white/70">ADMIT ONE</p>
            <p className="mt-1 text-3xl font-extrabold">№ 000142</p>
            <div className="mt-6 h-10 w-full rounded opacity-80 [background:repeating-linear-gradient(90deg,#fff_0_2px,transparent_2px_5px,#fff_5px_6px,transparent_6px_9px)]" />
          </div>
          <p className="text-right text-xs tracking-[.3em] text-white/80 md:hidden">ADMIT ONE</p>
        </aside>
        <form onSubmit={go} className="grid flex-1 gap-6 bg-zinc-950/95 p-8 md:p-12">
          <div>
            <p className="text-[10px] font-semibold tracking-[.35em] text-violet-300">
              {setup ? 'FIRST-TIME SETUP' : 'MEMBER ENTRANCE'}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold">{setup ? 'Open the doors' : 'Welcome back'}</h1>
          </div>
          {e && (
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">{e}</p>
          )}
          <Line label="NAME" value={f.username} set={u('username')} />
          <Line
            label="PASSCODE"
            type={show ? 'text' : 'password'}
            value={f.password}
            set={u('password')}
            right={
              <button
                type="button"
                aria-label="Show passcode"
                onClick={() => setShow(!show)}
                className="absolute right-0 top-3 text-zinc-500 hover:text-white"
              >
                {show ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            }
          />
          {setup && (
            <Line
              label="CONFIRM PASSCODE"
              type={show ? 'text' : 'password'}
              value={f.confirm}
              set={u('confirm')}
            />
          )}
          <button
            disabled={busy}
            className="group mt-2 flex items-center justify-between rounded-xl bg-gradient-to-r from-brand to-fuchsia-600 px-6 py-3.5 font-bold shadow-lg shadow-brand/30 transition hover:brightness-110 disabled:opacity-60"
          >
            <span>{busy ? 'Checking…' : setup ? 'Create & enter' : 'Enter the cinema'}</span>
            <ChevronRight className="transition group-hover:translate-x-1" />
          </button>
          <p className="text-xs text-zinc-500">
            {setup
              ? 'The first account becomes the administrator. Use 8+ characters.'
              : 'No account yet? Ask the administrator to issue you a ticket.'}
          </p>
        </form>
      </div>
    </div>
  );
}
