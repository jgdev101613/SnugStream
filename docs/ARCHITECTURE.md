# Architecture & "where do I change…?"

Snugstream is a React single-page app (client) talking JSON/WebSocket to a Node/Express server that stores data in one SQLite file and your media on disk.

```
Browser (React SPA, PWA) ── HTTP /api/* ───────►  Express app (server/src/app.js)
        │                                           ├─ middleware (network guard, security, auth)
        └── WebSocket /ws (watch together) ──►      ├─ routes/*  → lib/* (tmdb, library, transcode…)
                                                    ├─ db/store.js (in-memory working copy) ──► SQLite file
                                                    └─ your media folders (+ .snugstream metadata)
```

## "I want to change…" cheat-sheet
| I want to… | Look here |
|---|---|
| Change colours, fonts, global CSS, seasonal palettes | `client/src/index.css` (tokens `--brand`, `--bg`, `html[data-season=…]`), button/input class strings in `client/src/lib/classes.js` |
| Add / change a page | `client/src/pages/<Page>.jsx`, route table in `client/src/App.jsx` (`const page = …`), nav item in `client/src/components/Nav.jsx` |
| Add a row to Home | `client/src/pages/Home.jsx` (`<Row …/>`) |
| Change the featured carousel | `client/src/components/Hero.jsx` |
| Change cards / rows | `client/src/components/rows/` |
| Change the player (controls, gestures, shortcuts, quality) | `client/src/player/Player.jsx` (+ `Pop.jsx`, `ShortcutsHelp.jsx`) |
| Subtitle options / presets / style editor | `client/src/lib/subtitles.js` (DEF, SPEC, TABS, subCss) + `components/subtitles/SubStyle.jsx` |
| Subtitle tabs in the player (tracks, download) | `client/src/player/SubtitleTabs.jsx`, `SubtitlePanel.jsx` |
| Watch Together UI | `client/src/player/PartyPanel.jsx` (+ party handling inside `Player.jsx`) |
| Watch Together rules (visibility, kick, permissions) | `server/src/realtime/parties.js` |
| Watch Together sync (host is the clock, drift banner, Sync / Ask-host / Go-to-their-time) | `server/src/realtime/parties.js` (`ctl`, `tick`, `pos`, `syncreq`) + `Player.jsx` (`hostT`, `drift`, `syncNow`, `askHost`) + `PartyPanel.jsx` |
| No sound in some MKV/MP4 (AC3 / E-AC3 / DTS / TrueHD audio) → "Fixed audio" mode: video copied, audio → AAC | `server/src/lib/embeddedSubs.js` (`probeFile` sets `ax`, `dur`), `server/src/lib/transcode.js` (`c=1`), `client/src/lib/constants.js` (`QFIX`), `Player.jsx` (auto-select + silent-video fallback) |
| Subtitles off by a fraction of a second / a few seconds after skipping or switching quality (stream start must be sent exactly: `ss=<seconds, 3 decimals>`) | `Player.jsx` (`src`, `abs()`), `server/src/lib/transcode.js` |
| Seek bar (click or drag) + keeping Fixed-audio streams in sync after seeking (`-noaccurate_seek`, `/api/kf/:id` keyframe lookup) | `Player.jsx` (`snap`, `switchQ`, seek bar), `server/src/lib/transcode.js` (`keyframeBefore`), `server/src/routes/media.js` |
| Audio boost (gain up to 300 %, key `B`) | `client/src/player/Player.jsx` (`setBoost`) |
| TV series (scanning `Series/Season/Episode`, series page, episode cards) | `server/src/lib/library.js` (`episodeInfo`, `scanLibraries`), `server/src/lib/tmdb.js` (`fetchSeriesMetadata`, `fetchSeason`), `client/src/lib/series.js`, `client/src/pages/Title.jsx`, `client/src/components/rows/EpisodeCard.jsx` + `SeasonRow.jsx` |
| Movie page sections | `client/src/pages/Title.jsx`, `components/Lightbox.jsx`, `TrailerModal.jsx`, `ListMenu.jsx` |
| My List categories | `client/src/lib/constants.js` (`CATS`) **and** `server/src/routes/profiles.js` (`LIST_CATEGORIES`) |
| Request flow (voting, statuses, Uploaded tab) | `client/src/pages/Requests.jsx`, `server/src/routes/requests.js`, `server/src/lib/library.js` (`markUploaded`) |
| Admin panel sections | `client/src/pages/admin/*` (one component per section) + `server/src/routes/admin/*` |
| Admin → Database (browse/edit/delete rows, backups) | UI: `pages/admin/DatabaseSection.jsx`, `DataBrowser.jsx`, `RowEditor.jsx`; server: `routes/admin/database.js`, `db/admin.js` |
| Database schema / new table | `server/src/db/sqlite.js` (schema) → `db/store.js` (`documents()` + `load()`) → `db/admin.js` (adapter) |
| Environment variables / paths | `server/src/config.js` and `server/.env.example` |
| Login, tokens, who may call an endpoint | `server/src/middleware/auth.js` (`auth`, `admin`, `prof`) |
| LAN-only / remote access | `server/src/middleware/network.js` |
| Content-Security-Policy / external hosts | `server/src/middleware/security.js` |
| Library scanning, subtitle discovery | `server/src/lib/library.js` |
| TMDB metadata and artwork sizes | `server/src/lib/tmdb.js` |
| Embedded subtitles (MKV/MP4 tracks), probe + extract | `server/src/lib/embeddedSubs.js` (used by `lib/library.js` and `routes/media.js`) |
| Subtitle sync (delay/advance) | `client/src/player/SubtitleTabs.jsx` (`SubSync`) + `changeDelay` in `Player.jsx` |
| Footer / credits | `client/src/components/Footer.jsx` |
| Streaming, transcoding, hardware encoders | `server/src/routes/media.js` (`/stream`), `server/src/lib/transcode.js` |
| Activity log events | `server/src/lib/activity.js` (`L(req,'type','detail')`) + colours in `client/src/lib/constants.js` (`LC`) |
| Avatars (DiceBear styles) | `client/src/lib/avatars.js` **and** `server/src/lib/avatars.js` |
| PWA (name, icon, offline shell) | `client/public/manifest.webmanifest`, `client/public/sw.js` |

## Server (`server/src`)
- `index.js` boots everything in order: load data → create app → WebSocket → encoder detection → log pruning → flush on shutdown.
- `app.js` lists the routers; add new routers there.
- **Data flow:** routes read/write the in-memory `db` (from `db/store.js`) and call `save()`. `save()` batches changes and writes only changed rows to SQLite in one transaction. The `logs` table is written directly (`lib/activity.js`).
- **Auth:** JWT (30 days). `auth` → `req.user`; `admin` → admin only; `prof` → validates the `x-profile` header and creates the profile's data. All `/api/admin/*` routes are protected once in `routes/admin/index.js`.
- **Artwork:** stored in `<movie folder>/.snugstream/` (fallback `server/data/art`) and served by `GET /api/art/:id/:file`.

### Data model (SQLite)
| Table | Row id | Document (JSON) |
|---|---|---|
| `users` | user id | `{username, hash, role, perms{play,subs}, profiles[{id,name,style,seed}]}` |
| `profile_data` | profile id | `{lists{mediaId:{cat,at}}, pos{mediaId:{t,d,at}}, prefs{pref,sub}}` |
| `requests` | request id | `{title, note, user, status, votes[profileId], poster, backdrop, year, tmdb, mediaId?, doneAt?}` |
| `settings` | `admin` / `public` | admin: `{secret, cfg{remote,region,hw,logDays}, libs[]}`; public: `{theme{mode,xmas}}` |
| `media` | media id | scanned movie/music entry + TMDB metadata (cast, gallery…) |
| `logs` | autoincrement | real columns: `t, type, who, profile, detail, ip, ua` (indexed) |

## Client (`client/src`)
- `main.jsx` → `App.jsx`: loads the user, media list and profile state, applies theme + season, provides the **context** (`lib/context.js`, read with `useC()`), and shows the current **page** (hash routing: `#/`, `#/title/:id`, `#/search`, `#/mylist`, `#/requests`, `#/settings`, `#/admin`).
- **API calls** always go through `lib/api.js` (`api()` adds the token + profile and drives the top progress bar).
- **Lists that load more on scroll** use `lib/hooks.js → useInfinite()` (activity log, requests, database browser).
- **Styling** is Tailwind utilities in the JSX; shared class strings live in `lib/classes.js`; global tokens/keyframes/seasonal palettes in `index.css`.
- Files are documented with a header comment; main components have a one-line description above them.

## How-to recipes
**Add an API endpoint:** create/extend a file in `server/src/routes/`, use `auth` (+ `prof` or `admin`), mutate `db` then `save()`, and mount a new router in `app.js` if you created one.
**Add an Admin section:** create `client/src/pages/admin/<Name>Section.jsx` (use `<Sec>`), list it in `AdminPage.jsx`; add routes in `server/src/routes/admin/<name>.js` and mount them in `routes/admin/index.js`.
**Add a persisted field:** add it to the document where it belongs (see data model); old rows simply won't have it, so default it in code or in `load()` migrations (`db/store.js`).
**Add a setting stored per profile:** add the key to the `pref` defaults in `App.jsx` (`useLS('pref2', …)`) and an input in `pages/Settings.jsx`; it is synced automatically via `PUT /api/prefs`.
**Add a new log type:** call `L(req, 'my_type', 'detail')` on the server; add a colour to `LC` in `client/src/lib/constants.js`.
