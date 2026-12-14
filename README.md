# Snugstream

A self-hosted streaming server with a Netflix-style interface for your own movies and music. Accounts with profiles, TMDB metadata stored next to your files, subtitles, live transcoding (hardware accelerated when available), **Watch Together** rooms, requests with voting, seasonal themes, and an admin panel with a built-in **SQLite** database manager.

> One process, one port, one database file. No external database server.

**Where do I change X?** → [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · **Every feature explained** → [docs/FEATURES.md](docs/FEATURES.md) · **Contributing** → [CONTRIBUTING.md](CONTRIBUTING.md)

## Contents
[Features](#features) · [Quick start](#quick-start) · [Requirements](#requirements) · [Configuration](#configuration) · [Project structure](#project-structure) · [Running](#running-the-project) · [Technology stack](#technology-stack) · [Deployment](#deployment) · [API overview](#api-overview) · [Troubleshooting](#troubleshooting)

## Features
- Responsive UI for phones, tablets, desktop and TV (Android TV / D-pad), installable as a PWA
- Admin-created accounts with permissions; up to 4 passwordless profiles per account (DiceBear avatars)
- Library scanner with English TMDB metadata, cast, gallery and trailers
- Metadata and artwork saved **inside each movie folder** (`.snugstream/`)
- Player: resume, quality switching (live transcode), speed, PiP, audio tracks (where supported), shortcuts, touch gestures
- Subtitles: external files **and tracks embedded in MKV/MP4**, download from OpenSubtitles, delete, timing sync (delay/advance, per movie), 35-option style editor with true-scale preview
- Watch Together: private/public rooms, kick members, per-member permissions, reactions
- My List with categories; movie requests with per-profile voting and an "Uploaded" tab
- Admin: users, libraries, network switch, transcoding, seasonal themes, activity log, and a **Database page** (backup, optimize, export, read/write/delete rows)

## Quick start
```bash
git clone <your-fork-url> snugstream && cd snugstream
npm run install:all                  # root (formatter) + server + client dependencies
cp server/.env.example server/.env   # add TMDB_KEY (free) and optionally OS_KEY
npm start                            # builds the client, serves everything on http://localhost:4000
```
First visit → create the admin → **Admin → Libraries → add folder → Scan libraries**.
Put your branding in `client/public/` (`logo.png`, `icon-512.png`, `background.jpg`; see `client/public/ASSETS.txt`).

## Requirements
| | |
|---|---|
| Node.js | **20.19+** (or 22.12+): Vite 7 requirement |
| Package manager | npm |
| Database | **SQLite** via `better-sqlite3` (a single file, no server). Installed automatically; needs a prebuilt binary or a C++ toolchain for your platform. |
| ffmpeg (+ ffprobe) | Optional: quality switching/transcoding, hardware detection, and **embedded subtitles** (MKV/MP4) |
| API keys | Optional: TMDB (metadata), OpenSubtitles (online subtitles) |

## Configuration
Environment variables (`server/.env`, all read in `server/src/config.js`):

| Variable | Default | Description |
|---|---|---|
| `ADMIN_USER`, `ADMIN_PASS` | empty | Creates the first admin at startup if no users exist (password ≥ 8 chars). Otherwise the first visit shows a setup form. |
| `TMDB_KEY` | empty | TMDB v3 API key: posters, cast, trailers. |
| `OS_KEY` | empty | OpenSubtitles.com API key for subtitle search/download. |
| `DATA_DIR` | `server/data` | Caches, artwork fallback, `backups/`. |
| `DB_PATH` | `<DATA_DIR>/snugstream.db` | SQLite database file. |
| `PORT` / `HOST` | `4000` / `0.0.0.0` | Listen address (`127.0.0.1` behind a reverse proxy). |
| `VAAPI_DEVICE` | `/dev/dri/renderD128` | Render node for the VAAPI hardware encoder. |

Everything else is configured in the web UI: **Admin** (network access, region, transcoder, libraries, seasonal theme, database) and **Settings** (per-profile preferences, saved on the server).

### Database
All data is in **one SQLite file** (WAL mode). Tables: `users`, `profile_data` (My List, resume points, preferences), `requests`, `settings` (`admin` = JWT secret + network + libraries, `public` = seasonal theme), `media`, `logs`. The server keeps a working copy in memory and writes only changed rows (debounced, one transaction). **Admin → Database** can back up (online, safe), optimize (VACUUM), export JSON, set log retention, and **browse, edit and delete any row** (secrets are masked; the last admin cannot be removed). A pre-SQLite `server/data/db.json` is imported automatically once.
> Upgrading from the MongoDB build? Data in MongoDB is not migrated automatically; export what you need or start fresh (media metadata is rebuilt by scanning, and artwork stays in your `.snugstream` folders).

## Project structure
```
snugstream/
├─ package.json            # root scripts (install:all, start, dev:*, format)
├─ README.md · CONTRIBUTING.md · docs/ (ARCHITECTURE.md, FEATURES.md)
├─ server/                 # Node + Express + SQLite (see docs/ARCHITECTURE.md)
│  └─ src/
│     ├─ index.js          # entry point
│     ├─ app.js            # Express app + router list
│     ├─ config.js         # env vars + paths (only place that reads process.env)
│     ├─ db/               # sqlite.js (schema) · store.js (cache + save) · admin.js (Database page logic)
│     ├─ middleware/       # auth (JWT/admin/profile) · network guard · security headers
│     ├─ lib/              # tmdb · library (scanner) · transcode · mediaView · activity · avatars · util
│     ├─ routes/           # auth · media · profiles · requests · parties · admin/{users,config,library,requests,logs,database}
│     └─ realtime/parties.js   # Watch Together WebSocket
└─ client/                 # React 19 + Vite + Tailwind
   ├─ public/              # logo.png, icon-512.png, background.jpg, manifest, service worker
   └─ src/
      ├─ main.jsx · App.jsx · index.css
      ├─ lib/              # api, hooks, constants, subtitles, seasons, classes…
      ├─ components/       # ui/ · rows/ · subtitles/ · Hero, Nav, Fx, …
      ├─ pages/            # Home, Title, Search, MyList, Requests, Settings, Gate, Auth, admin/
      └─ player/           # Player + party/subtitle panels
```

## Running the project
```bash
npm start            # production: build client, serve UI + API on one port
npm run serve        # production without rebuilding
npm run dev:server   # server with auto-restart on :4000
npm run dev:client   # Vite dev server on :5173 (proxies /api and /ws)
npm run format       # Prettier (code is written compactly in places; run this once to expand it)
```

## Technology stack
- **Client:** React 19, Vite 7, Tailwind CSS 4, lucide-react, DiceBear (local avatars), Poppins (Fontsource)
- **Server:** Node.js, Express 5, better-sqlite3, ws, helmet, compression, express-rate-limit, jsonwebtoken, bcryptjs
- **Optional:** TMDB, OpenSubtitles, ffmpeg, YouTube embeds

## Deployment
- **Process manager:** run `npm start` once (builds), then keep `node server/src/index.js` alive with systemd/PM2:
  ```ini
  [Service]
  WorkingDirectory=/opt/snugstream/server
  ExecStart=/usr/bin/node src/index.js
  Restart=always
  User=snugstream
  [Install]
  WantedBy=multi-user.target
  ```
- **HTTPS** is required for PWA install outside `localhost` (Caddy/nginx with `HOST=127.0.0.1`, or `tailscale serve --bg 4000`).
- **Network exposure:** Admin → Web configuration → *Allow access outside the local network*.
- **Backups:** Admin → Database → *Backup now* (files in `server/data/backups`), or copy the `.db` (+ `-wal`) file while the server is stopped. Metadata lives with your media in `.snugstream/`.
- **Hardware transcoding:** ffmpeg must have the encoder and the process needs the GPU device (Docker: `--device /dev/dri`).

## API overview
All routes are under `/api`, JSON, `Authorization: Bearer <jwt>` (media/image URLs also accept `?t=<jwt>`). Profile-scoped routes need header `x-profile`. Code: `server/src/routes/`.

| Area | Endpoints (file) |
|---|---|
| Auth | `GET/POST /setup` · `POST /login` · `GET /me` · `POST /activity` (`auth.js`) |
| Media | `GET /media` · `GET /media/:id` · `GET /art/:id/:file` · `GET /stream/:id` (range or `?h=&b=&ss=`) · `GET /sub/:id/:i` · subtitles `GET /media/:id/subs/search` · `POST …/subs/download` · `DELETE …/subs/:i` (`media.js`) |
| Profiles | `POST/PATCH/DELETE /profiles` · `GET /state` · `PUT /prefs` · `POST /like/:id` · `POST /list/:id {cat}` · `POST /pos` · `DELETE /pos[/:id]` (`profiles.js`) |
| Requests | `GET /requests?tab=open\|done` · `POST /requests` · `POST /requests/:id/vote` · `DELETE /requests/:id` · `GET /timg/:size/:file` (`requests.js`) |
| Watch Together | `GET /parties` (`parties.js`) · WebSocket `/ws?t=&p=` (`realtime/parties.js`) |
| Admin | `/admin/users` · `/admin/cfg` · `/admin/hw` · `/admin/libs` · `POST /admin/scan` · `/admin/requests` · `/admin/logs` · `/admin/db/*` (`routes/admin/`) |

**WebSocket messages**: client→server `create{media,t,playing,vis}`, `join{room}`, `ctl{action,t}`, `tick`, `react`, host-only `kick`, `perm`, `vis`; server→client `room`, `state`, `ctl`, `tick`, `react`, `denied`, `kicked`, `closed`.

## Troubleshooting
| Problem | Fix |
|---|---|
| `npm install` fails on `better-sqlite3` | Use Node 20.19+/22 (prebuilt binaries). Otherwise install build tools (Windows: Visual Studio Build Tools; Linux: `build-essential python3`). |
| Blank/black page | Open the address printed by the server (port 4000, not Vite's 5173 in production). Check the browser console and server log. |
| No posters/cast | Set `TMDB_KEY`, restart, Admin → Scan libraries. |
| Trailer error | Run the latest server (referrer policy fix) and open the site via `http(s)://host`. |
| Quality switching does nothing | Install ffmpeg and put it on PATH. |
| Hardware encoder not listed | Admin → Transcoding → Re-detect (only encoders whose test encode succeeds are offered). |
| MKV won't play | Browser codec support varies: use a quality option (H.264/AAC) or remux to MP4. |
| Can't install the PWA | Needs HTTPS (or `localhost`) and `client/public/icon-512.png`. |
| Subtitle download fails | Set `OS_KEY` (free keys have a daily quota); the movie folder must be writable. |
| Can't connect over Tailscale | Enable *Allow access outside the local network* in Admin. |
| Android TV remote doesn't navigate | Settings → Appearance → TV mode → Always on. |
| Locked out / bad data | Admin → Database lets you fix rows; if you can't sign in, stop the server and edit the `.db` with any SQLite tool, or restore a backup. |

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md).


## TV shows

Put shows in a library folder as `Series name / Season 1 / episode files` (mp4, mkv, …). Episodes are recognised by a season folder
(`Season 1`, `S01`, `1`, `Specials`) or by `S01E02` / `1x02` in the file name. The home screen lists only the series; open one to see
its seasons and episodes in horizontal rows. With a TMDB key, descriptions, episode names and thumbnails are filled in automatically.
Run **Admin → Libraries → Scan** after adding or reorganising files. Movies keep working as before (`Movie (2010)/movie.mkv`).
