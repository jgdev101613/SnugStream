/**
 * App root: loads user/media/prefs, applies theme + season, provides the context and renders the current page. To add a page: create it in pages/, then add a route in `page` below (and a Nav item in components/Nav.jsx).
 */
import { useState, useEffect } from 'react';
import { Footer } from './components/Footer';
import { Fx } from './components/Fx';
import { Nav } from './components/Nav';
import { Surprise } from './components/Surprise';
import { TopBar } from './components/ui/TopBar';
import { api, bump, tok } from './lib/api';
import { C } from './lib/context';
import { useHash, useLS, useSpatialNav } from './lib/hooks';
import { seasonOf } from './lib/seasons';
import { nextEpisode } from './lib/series';
import { DEF } from './lib/subtitles';
import { Auth } from './pages/Auth';
import { Gate } from './pages/Gate';
import { Home } from './pages/Home';
import { MyList } from './pages/MyList';
import { Requests } from './pages/Requests';
import { Search } from './pages/Search';
import { Settings } from './pages/Settings';
import { Title } from './pages/Title';
import { AdminPage } from './pages/admin/AdminPage';
import { Player } from './player/Player';

/** Root component. */
export default function App() {
  const [setup, setSetup] = useState(null),
    [me, setMe] = useState(null),
    [media, setMedia] = useState([]),
    [loaded, setLoaded] = useState(false),
    [st, setSt] = useState({ likes: [], lists: {}, pos: {} }),
    [gate, setGate] = useState(true),
    [playId, setPlay] = useState(null),
    [joinId, setJoin] = useState(null),
    [createV, setCreateV] = useState(null),
    [sur, setSur] = useState(false),
    [prefsReady, setPrefsReady] = useState(false),
    [err, setErr] = useState(''),
    [sub, setSub] = useLS('sub', DEF),
    [pref, setPref] = useLS('pref2', { theme: 'dark', hue: '#8b5cf6', teaser: true, hero: true, q: 0 }),
    route = useHash();
  const tv =
    pref.tv === 'on' ||
    ((pref.tv || 'auto') === 'auto' &&
      /Android TV|AFTT|AFTM|AFTS|SmartTV|GoogleTV|Tizen|Web0S|BRAVIA|HbbTV/i.test(navigator.userAgent));
  useEffect(() => {
    document.documentElement.classList.toggle('tv', tv);
  }, [tv]);
  useSpatialNav(tv && !playId);
  useEffect(() => {
    const a = () => {
      const d =
        pref.theme === 'auto' ? matchMedia('(prefers-color-scheme:dark)').matches : pref.theme === 'dark';
      document.documentElement.classList.toggle('dark', d);
      const r = document.documentElement,
        sn = seasonOf(me && me.theme);
      if (sn.season) r.style.removeProperty('--brand');
      else r.style.setProperty('--brand', pref.hue);
      r.dataset.season = sn.season;
      r.dataset.xmas = sn.xmas ? 'on' : '';
    };
    a();
    const mq = matchMedia('(prefers-color-scheme:dark)');
    mq.addEventListener('change', a);
    return () => mq.removeEventListener('change', a);
  }, [pref.theme, pref.hue, me && JSON.stringify(me.theme)]);
  useEffect(() => {
    bump(1);
    const t = setTimeout(() => bump(-1), 450);
    return () => clearTimeout(t);
  }, [route]);
  useEffect(() => {
    if (!prefsReady) return;
    const t = setTimeout(
      () => api('/prefs', { method: 'PUT', body: { pref, sub }, quiet: 1 }).catch(() => {}),
      900
    );
    return () => clearTimeout(t);
  }, [pref, sub, prefsReady]);
  const reload = () =>
      api('/media').then((x) => {
        setMedia(x);
        setLoaded(true);
      }),
    refresh = () => api('/me').then(setMe),
    loadState = () =>
      api('/state')
        .then((x) => {
          setSt(x);
          if (x.prefs?.pref) setPref({ ...pref, ...x.prefs.pref });
          if (x.prefs?.sub) setSub({ ...sub, ...x.prefs.sub });
          setPrefsReady(true);
        })
        .catch(() => setPrefsReady(true));
  const boot = () =>
    api('/me')
      .then((u) => {
        setMe(u);
        const ok = u.profiles.some((p) => p.id === localStorage.pf) && sessionStorage.ok;
        setGate(!ok);
        if (ok) loadState();
        return reload();
      })
      .catch(() => setMe(false));
  useEffect(() => {
    fetch('/api/setup')
      .then((r) => r.json())
      .then((j) => {
        setSetup(j.needed);
        if (!j.needed && tok()) boot();
        else setMe(false);
      })
      .catch((e) =>
        setErr(
          'Cannot reach the server (' +
            e.message +
            '). Open the address printed by the server, e.g. http://localhost:4000'
        )
      );
  }, []);
  if (setup === null || me === null)
    return (
      <>
        <TopBar />
        <div className="grid min-h-screen place-content-center bg-bg p-8 text-center text-mut">{err}</div>
      </>
    );
  if (setup || !me)
    return (
      <>
        <TopBar />
        <Auth
          setup={setup}
          done={() => {
            setSetup(false);
            boot();
          }}
        />
      </>
    );
  const pick = (p) => {
      localStorage.pf = p.id;
      sessionStorage.ok = 1;
      setGate(false);
      loadState();
      api('/activity', { method: 'POST', body: { type: 'profile' }, quiet: 1 }).catch(() => {});
    },
    like = (id) => api('/like/' + id, { method: 'POST' }).then(setSt),
    setCat = (id, cat) => api('/list/' + id, { method: 'POST', body: { cat } }).then(setSt),
    playFn = (id, o) => {
      if (media.find((x) => x.id === id)?.type === 'series') id = nextEpisode(media, st, id)?.id || id;
      setJoin(typeof o === 'string' ? o : null);
      setCreateV((o && o.create) || null);
      setPlay(id);
    };
  const page =
    route === '/' ? (
      <Home />
    ) : route.startsWith('/title/') ? (
      <Title id={route.slice(7)} />
    ) : route === '/search' ? (
      <Search />
    ) : route === '/mylist' ? (
      <MyList />
    ) : route === '/requests' ? (
      <Requests />
    ) : route === '/settings' ? (
      <Settings />
    ) : route === '/admin' && me.role === 'admin' ? (
      <AdminPage />
    ) : (
      <Home />
    );
  return (
    <C.Provider
      value={{
        me,
        media,
        loaded,
        st,
        setSt,
        like,
        setCat,
        play: playFn,
        pref,
        setPref,
        sub,
        setSub,
        reload,
        refresh,
        setGate,
      }}
    >
      <TopBar />
      {!playId && <Fx {...seasonOf(me.theme)} />}
      {gate ? (
        <Gate key={String(gate)} pick={pick} edit0={gate === 'edit'} />
      ) : (
        <>
          <Nav route={route} onSurprise={() => setSur(true)} />
          <main key={route} className="animate-[fade_.3s_ease]">
            {page}
            <Footer />
          </main>
        </>
      )}
      {sur && <Surprise onClose={() => setSur(false)} />}
      {playId && (
        <Player
          key={playId + (joinId || '') + (createV || '')}
          id={playId}
          join={joinId}
          create={createV}
          onClose={() => {
            setPlay(null);
            setJoin(null);
            setCreateV(null);
          }}
        />
      )}
    </C.Provider>
  );
}
