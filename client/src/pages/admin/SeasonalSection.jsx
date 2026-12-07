import { useState, useEffect } from 'react';
import { Sun } from 'lucide-react';
import { Sec, Seg } from '../../components/ui/Controls';
import { api } from '../../lib/api';
import { useC } from '../../lib/context';
import { seasonOf } from '../../lib/seasons';

/** Admin → Seasonal theme (Dry / Rainy / Christmas). The look is applied in App.jsx via lib/seasons.js + index.css. */
export function SeasonalSection() {
  const { refresh } = useC();
  const [theme, setTheme] = useState({});
  useEffect(() => { api('/admin/cfg').then((c) => setTheme(c.theme || {})); }, []);
  const set = (part) => api('/admin/cfg', { method: 'PATCH', body: { theme: part } }).then((c) => { setTheme(c.theme); refresh(); });
  const now = seasonOf(theme);
  return (
    <Sec t="Seasonal theme" d="Switch the look for everyone" Ic={Sun}>
      <div className="grid gap-2">
        <small className="font-semibold text-mut">Season</small>
        <Seg v={theme.mode || 'auto'} set={(v) => set({ mode: v })} opts={[['auto', 'Auto (by month)'], ['dry', 'Dry · Dec–May'], ['rainy', 'Rainy · Jun–Nov'], ['off', 'Off']]} />
      </div>
      <div className="grid gap-2">
        <small className="font-semibold text-mut">Christmas touch (subtle snow &amp; lights)</small>
        <Seg v={theme.xmas || 'auto'} set={(v) => set({ xmas: v })} opts={[['auto', 'Auto · Sep–Dec'], ['on', 'Always on'], ['off', 'Off']]} />
      </div>
      <p className="text-sm text-mut">
        Active now: <b className="text-fg">{(now.season === 'dry' ? 'Dry season' : now.season === 'rainy' ? 'Rainy season' : 'Default purple') + (now.xmas ? ' + Christmas' : '')}</b>.
        While a season is active it replaces users’ accent colour.
      </p>
    </Sec>
  );
}
