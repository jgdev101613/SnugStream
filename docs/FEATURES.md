# Snugstream: Feature Reference (internal)

Complete description of every setting, admin control and user feature. "Backend" notes say what the server does.

Contents: [Roles](#roles) · [Settings](#settings) · [Admin panel](#admin-panel) · [User features](#user-features)

## Roles
| Role | Can do |
|---|---|
| **Admin** | Everything users can do, plus the Admin page (users, libraries, scanning, network, transcoding, requests status, activity log). The first account is the admin. |
| **User** | Browse, play (if *Watch* permission is on), search, My List, request/vote, Watch Together, subtitles (if *Subs* permission is on), manage own profiles and settings. |

Permissions per user (set by admin): **Watch** (streaming allowed) and **Subs** (subtitle search/download/delete).

---

## Settings
Open **Settings** from the nav (desktop) or *More → Settings* (mobile). Preferences are saved **per profile in the server database** (and cached in the browser), so they follow the profile across devices. The header card shows the active profile and an **Edit profiles** button (opens the "Who's checking in?" manager).

### Appearance
| Option | Purpose / usage | Effect |
|---|---|---|
| Theme: Dark / Light / Match device | Pick colour scheme. | Toggles the `dark` class; *Match device* follows the OS and updates live. |
| Accent (4 purple shades) | Brand colour. | Changes buttons, progress bars, highlights instantly (`--brand`). **While the admin's seasonal theme is active, the season's accent replaces it.** |
| TV mode: Auto-detect / Always on / Off | For TVs and set-top boxes. | When on: larger base font size, strong white focus outline, and remote/D-pad (arrow keys + Enter) navigation across the interface. *Auto-detect* turns it on for Android TV, Fire TV, Tizen, webOS, Bravia and HbbTV user agents. |

### Playback
| Option | Purpose | Effect |
|---|---|---|
| Teaser preview when hovering a title | Netflix-style preview. | After 0.6 s hover (devices with hover), a muted clip from a random point plays on the card. Off = poster only. |
| Teaser video in the featured banner | Cinematic hero. | The banner plays a muted clip after 1.6 s. A speaker button toggles sound. |
| Default quality | Starting quality for the player. | *Original* = direct play (no transcoding). Others transcode live (needs ffmpeg): 1080p 20 Mbps, 1080p 8 Mbps, 720p 4 Mbps, 480p 1.5 Mbps, 360p 0.7 Mbps. |

### Subtitles (style editor)
A live **16:9 preview** uses your movie's artwork and the *same proportional scale as the real player*. Choose a sample (one line / two lines / long) to test wrapping. Tabs:
- **Presets:** Default, Classic, Cinema, Anime, Big print, Minimal, Retro, Window box (apply a full style in one click).
- **Text:** Size, Weight, Colour, Opacity, Font (Poppins, system, Arial, Georgia, Times, Verdana, Trebuchet, Courier, Impact, Comic Sans), Italic, Underline, UPPERCASE, Line height, Letter spacing, Word spacing, Align.
- **Edge:** Style (none, shadow, outline, raised, depressed, glow), Edge colour, Edge size, Shadow X / Y / blur, Text stroke width and colour.
- **Box:** Background colour, opacity, blur, corner radius, padding X / Y, *Box per line* (a separate box behind each line vs. one block).
- **Window:** a rectangle behind the whole caption: Window colour, opacity, padding, Max width %.
- **Position:** From-bottom %, Horizontal offset %, Delay (seconds; shifts sync earlier/later).
- **Reset everything** restores defaults. The same editor is available in the player (CC → Style).


---

## Admin panel
Admin only (the shield item in the nav; a **red dot** appears when there is activity you haven't seen). All routes are protected server-side (`401/403` otherwise).

### Web configuration
- **Allow access outside the local network** (switch): *On* = any IP may connect (needed for Tailscale/WAN). *Off* = only loopback and private LAN addresses (10.x, 192.168.x, 172.16-31.x) are accepted; others get `403`. Applies to HTTP and WebSocket.

### Seasonal theme
Admin-controlled for everyone (stored in the public `settings` document; changing it is admin-only and logged as `theme`).
- **Season:** *Auto (by month)*, *Dry season (Dec–May)* (warm amber/orange palette with a soft sun glow), *Rainy season (Jun–Nov)* (cool cyan/teal palette with a few faint rain streaks), or *Off* (default purple).
- **Christmas touch:** *Auto (Sep–Dec)*, *Always on*, *Off*. Adds a thin strip of twinkling lights and a light snowfall, and works on top of any season.
- The same layout, components and typography are kept; only palette tokens and a subtle overlay change. Effects are disabled for users who prefer reduced motion and hidden while the player is open. The panel shows what is active right now.

### Transcoding
- **Encoder select:** *Auto* (use detected hardware, else software), *Software only* (libx264), or a specific detected hardware encoder (`h264_nvenc`, `h264_qsv`, `h264_vaapi`, `h264_amf`, `h264_videotoolbox`).
- **Re-detect:** re-runs the test encodes (use after installing drivers/GPU access).
- Backend: at startup each hardware encoder gets a real 0.2 s test encode; only encoders that succeed are listed. If a hardware encode fails before sending data, the stream automatically restarts with software x264.
- The status line shows detected encoders and the active one.

### Database
Admin-only. Backed by one SQLite file (WAL mode); the page talks to `server/src/routes/admin/database.js`.
- **Info panel:** file path, size, pending WAL size, journal mode, SQLite version, and rows per table (`users`, `profile_data`, `requests`, `settings`, `media`, `logs`).
- **Backup now:** creates a consistent online copy in `server/data/backups/` (safe while running). Each backup can be **downloaded** or **deleted**.
- **Optimize:** checkpoints the WAL and runs `VACUUM` to compact the file.
- **Export JSON:** downloads all tables as JSON (password hashes and the JWT secret are omitted; use a backup for a complete copy).
- **Keep activity logs for / Save / Prune now:** retention period (7–365 days) and immediate deletion of older log rows.
- **Data browser (Read · Write · Delete):** choose a table, search, and scroll (10 rows at a time). **Pencil** opens the row as JSON, edit and **Save** replaces it; **trash** deletes it after confirmation. Safety rules: password hashes and the JWT secret are masked and preserved unless you replace them; you cannot delete your own account, delete/demote the last admin, or delete the `settings` documents; user edits are validated (username, role, at least one profile). Every write/delete/backup/optimize/prune is recorded in the activity log (`db_*`).

### Libraries
- **Remove (trash):** forgets a folder (files untouched; items disappear at next scan).
- **Path + Movies/Music + Add:** registers an existing folder on the server machine.
- **Scan libraries:** walks every folder (skipping dot-folders), adds new video/audio files, refreshes subtitle lists, removes entries whose files are gone, and fetches TMDB metadata for new or outdated items. Metadata, posters, cast photos, gallery and a `*.meta2.json` are written to `<movie folder>/.snugstream/` (fallback `server/data/art` if read-only). Title matching: folder/file name → year → TMDB search → best title similarity (+ year and popularity bonus).

### Users
- Shows each account with its profile avatars and role.
- **Watch / Subs switches:** toggle permissions immediately.
- **Delete (trash):** removes the account (cannot delete yourself).
- **Username + password + Create user:** creates a user (password ≥ 8 characters) with one default profile. Users then create up to 4 profiles themselves.

### Requests
Loads **10 requests at a time** (infinite scroll) with a status filter. Each row shows poster, title/year, requester, vote count and a **status dropdown** (pending / approved / declined / done). Approved requests show the label *"Will be uploaded within 24 hours."* to requesters; setting **done** moves the request to the **Uploaded** tab. Uploads are also detected automatically: after every scan, requests whose TMDB id (or a near-exact title) now exists in the library are marked done and linked to the movie.

### Activity log
Records: `login`, `login_failed`, `profile` (profile chosen), `play`, `scan`, `request`, `user_created`, `user_deleted`, `sub_deleted`, `party_start`, `party_join`, `setup`, each with user, profile, detail, IP and device.
- Loads **10 entries at first** and more automatically while scrolling (infinite scroll); pages are cached in memory so revisiting doesn't refetch.
- **Filter** by type, **Refresh** to reload from the start, and a **"N new · show"** button appears when new activity arrives (checked every 15 s).
- Backend: the `logs` table is queried with `LIMIT/OFFSET` and counted in SQL (indexed by time and type). Entries older than the retention setting (Admin → Database, default 90 days) are pruned daily.

---

## User features

### Authentication
Sign in at the ticket-style login page. Sessions last 30 days (JWT in the browser). Login attempts are rate-limited. The very first visit (with no users) shows *Create admin account*. Users cannot self-register: admins create accounts.

### Profiles ("Who's checking in?")
Each account holds up to 4 profiles (no passwords). Each profile has its own **My List, resume points and avatar** (DiceBear styles with shuffle). *Manage profiles* edits/deletes (at least one must remain); *Sign out* lives on this page. Switching profile is also in the nav avatar.

### Browsing (Home)
Full-screen featured carousel (poster thumbnails at the bottom right show where you are; teaser with a sound toggle), *Watching together now* (private parties show a lock), *Continue watching* (hover **✕** removes one item, **Clear all** resets), *Because you liked…*, Popular, Top rated, Recently added, genres, Music. My List has its own page (nav → My List). Rows scroll with arrows, drag, touch or shift+wheel. Skeletons show while loading; a top progress bar indicates network activity.

### Search
Large centred field; searches titles, genres, cast and directors. **Filters:** Genre, Release year, *Top rated* (7.5+, sorted best first) and **Clear filters**. Empty state shows trending titles from your library.

### Movie page
Details, global score ring, genres, *Watch trailer* (opens a **modal** with fullscreen and smooth close; trailers play from YouTube), *Add to My List* (category menu), *Play/Resume*, data from TMDB/JustWatch), cast, details grid, gallery with **full-screen lightbox** (arrows + keyboard), similar titles.

### My List
Dedicated page. Categories: **Favorites, Watch Later, Watching, Already Watched, Liked**. Change a title's category from the dropdown under its poster (no removal), remove with the trash button, filter by category/text, sort by recently added, title, rating or release year. The hero heart adds to Favorites.

### Requests
Anyone can request a title (poster/backdrop are fetched from TMDB when possible, with fallback art). **Voting is per profile**: each profile under an account can vote once (toggle with the thumbs-up), so a family account can add several votes. The creator's profile votes automatically. Lists load 10 at a time and are sorted by votes, with a popularity bar and *Rising* (3+) / *Hot* (5+) badges. **Approved** requests show *"Will be uploaded within 24 hours."*; once the movie is in the library the request moves automatically to the **Uploaded** tab with a *Watch now* link. Owners and admins can delete a request.

### Watch Together
1. **Start:** in the player use **Watch together**, or press **Watch together** beside **Play** on the movie page (it creates a *private* party instantly; if a party for that movie is already visible to you the button says *Join …'s party*).
2. **Visibility:** *Private* = only profiles under the **same account** can see and join; *Public* = any profile from any account on the server can see it on Home and join. The creator can switch visibility at any time.
3. **Host controls** (the creator, shown with a crown): **remove (kick)** a member, who then cannot rejoin; and per member toggle **Play / Pause** and **Seek / Jump** permission. Members without a permission see a message and are re-synced instead of changing playback. Everyone starts with full control.
4. **Sync:** the host sends a tick every 4 s; viewers more than 2.5 s off are corrected. Emoji reactions float on every screen. Leaving or closing the player leaves the party; if the host leaves another member becomes host; empty rooms are deleted.
Limitations: rooms are in memory (a server restart ends them); switching to a transcoded quality may cause a brief desync until the next tick.

### Media player
- **Controls:** play/pause, ±10 s, volume/mute, seek bar with hover time and buffer indicator, speed (0.25×–3×), quality, subtitles, audio track menu (only shown when the browser exposes multiple audio tracks, e.g. Safari), fit/fill, Picture-in-Picture, shortcuts help, fullscreen (landscape lock on mobile). Controls fade after 3 s of inactivity and return on any movement/tap/key.
- **States:** loading poster + spinner before the first frame, buffering spinner during stalls, "You're watching" info card after 2.5 s paused, automatic resume position (saved every 10 s).
- **Keyboard:** Space/K play, ←/→ or J/L ±10 s, 0–9 jump, ↑/↓ volume, M mute, F fullscreen, C subtitles, P PiP, `<` `>` speed, Home/End, `?` help, Esc close. Media keys and Enter (when no button is focused) toggle playback.
- **Touch:** tap toggles controls; double-tap left/right = ∓10 s; double-tap centre = play/pause; vertical swipe on the right = volume, on the left = brightness.

### Subtitles
CC button → **Tracks** (choose, or **delete** a file after confirming; needs *Subs* permission and a writable folder), **Download** (language + Search, then the always-visible Download button per result; saved next to the movie as `name.<lang>-<id>.srt`), **Style** (editor above). `.srt` and `.vtt` next to the movie load automatically.

### Activity logs (for users)
Activity logs are an admin feature; users only see their own resume points and lists.

### Notifications
There are no push/e-mail notifications. In-app indicators: the live *Watching together now* cards (polled every 8 s), the player toasts/reactions, request status chips, and the admin's red activity dot.

### Profile & account
Avatar/name editing on the profile page; sign out on the profile page. Password changes are done by an admin (API: `PATCH /api/admin/users/:id`).

### PWA & TV
Installable from the browser menu when served over HTTPS/localhost (manifest + service worker; media and API calls are never cached). TV mode (see Settings) gives remote-friendly navigation on Android TV.

### Navigation
Desktop: top bar (icons collapse to icon-only on narrower screens), *Surprise me*, profile avatar; the Admin item shows a red dot for unseen activity. Mobile: a floating pill with **icons only** (Home, Search, Surprise, My List, profile). The profile button opens a bottom sheet (Requests, Settings, Admin, Switch profile) that **locks background scrolling** until closed. The *Add to My List* menu closes when you tap outside it or press Esc.

### Subtitle sync and embedded tracks
- **Embedded subtitles:** during a scan the server runs `ffprobe` and adds text-based subtitle tracks found **inside** MKV/MP4 files to the Tracks list (labelled "… (embedded)"). They are converted to WebVTT with `ffmpeg` the first time you select one (can take a few seconds to a minute for big files) and cached in `server/data/subcache`. Picture-based tracks (PGS/VobSub) can't be shown and are skipped. Needs `ffmpeg` and `ffprobe` on the server's PATH; press **Scan libraries** once to detect tracks in existing movies. Embedded tracks can't be deleted. By default the first *external* subtitle file is switched on; embedded tracks are chosen manually.
- **Subtitle sync:** CC → Tracks → *Subtitle sync* shows the current offset with −0.5 / −0.1 / +0.1 / +0.5 s buttons and Reset (− = subtitles appear earlier, + = later). Keyboard: `[` `]` = 0.1 s, `{` `}` = 0.5 s (with an on-screen confirmation). The offset is remembered per movie in the browser.

### Movie page layout notes
Buttons (Play, Watch together, My List, Watch trailer) form a 2-column grid on phones and a row on larger screens. The *My List* menu sits above the sections below it and closes when you tap outside. Cast and gallery scroll/flow inside the viewport (cast scrolls horizontally; gallery is a 2/3/4-column grid of 16:9 tiles that opens the full-screen viewer).

### Footer
A small footer on every page: © year, "Created by JGDEV" and the required TMDB attribution. Edit `client/src/components/Footer.jsx`.
