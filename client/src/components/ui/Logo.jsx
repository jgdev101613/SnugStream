/**
 * Brand logo (client/public/logo.png) with a text fallback.
 */
import { useState } from 'react';

export const Logo = ({ cls, fb = 'text-brand' }) => {
  const [ok, setOk] = useState(true);
  return ok ? (
    <img src="/logo.png" alt="Snugstream" className={cls} onError={() => setOk(false)} />
  ) : (
    <b className={'font-extrabold text-2xl tracking-tight ' + fb}>SNUGSTREAM</b>
  );
};
/* ---------- ui bits ---------- */
