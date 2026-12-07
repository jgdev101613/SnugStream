# Contributing to Snugstream

Thanks for helping! This guide explains how to get set up and how we work.

## Getting started
1. Fork and clone the repository.
2. `npm run install:all`, then `cp server/.env.example server/.env` and add a `TMDB_KEY`.
3. Run `npm run dev:server` and `npm run dev:client` in two terminals (UI on http://localhost:5173).

## Branching strategy
- `main`: always releasable.
- Work on short-lived branches named `feat/<topic>`, `fix/<topic>`, `docs/<topic>` or `chore/<topic>`.
- Rebase on `main` before opening a PR; keep PRs focused (one concern each).

## Commit messages
Conventional style: `feat: add category filter to My List`, `fix(player): keep controls visible while a menu is open`.

## Coding standards
- **Structure:** follow `docs/ARCHITECTURE.md`: one component per file under `client/src/{components,pages,player}`, helpers in `client/src/lib`, one router file per feature in `server/src/routes`. No giant files; start each new file with a short header comment explaining what it does and how to change it.
- **Client:** React function components + hooks; Tailwind utility classes only (no new CSS files; shared tokens/keyframes live in `index.css`). Use lucide-react for icons. Run `npm run format` before committing.
- **Responsive & accessible by default:** test at 320 px, tablet, desktop and TV widths; no horizontal overflow; use `min-w-0`/`break-words` for text in flex rows; give icon-only buttons an `aria-label`; keep focus styles visible (D-pad/keyboard).
- **Performance:** use `Img` (lazy, async decode, skeleton) for images, request the smallest TMDB size that fits, avoid returning heavy fields in list endpoints, paginate long lists.
- **Server:** validate and sanitize every input, never trust file names from clients (`path.basename`), keep admin-only routes in `server/src/routes/admin/` (protected once by `routes/admin/index.js`), log notable actions with `L(...)`, keep responses small.
- **No breaking changes** to stored data without a migration at startup (see the migrations in `server/src/db/store.js → load()`).

## Pull request checklist
- [ ] `npm run build` succeeds and the server starts (`npm run dev:server`)
- [ ] Verified on a small phone width and a desktop width; no horizontal scrolling
- [ ] New settings/features are documented in `docs/FEATURES.md` (and README if configuration changed)
- [ ] No secrets or personal media paths committed

## Reporting issues
Include: what you did, what you expected, browser/device, server log excerpt, and whether ffmpeg/TMDB keys are configured.
