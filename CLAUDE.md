# CLAUDE.md

## What this is
Static marketing site for **levy-platform.com** (Levy Platform — custom business platforms), hosted on GitHub Pages from `main` of https://github.com/levy-platform/levy-platform-site. Backup URL: https://matan2502.github.io/levy-platform-site/.

## Structure
- `index.html` — the main site markup and copy: Hebrew, `lang="he" dir="rtl"`. Fonts: IBM Plex Sans Hebrew + IBM Plex Mono (Google Fonts). Icons are inline `<svg>`; MyIce screenshots live in `img/` (keep images as files, not base64).
  - The hero plays a film of the courier app (`img/courier-film.mp4`, still in `courier-film.jpg`): real simulator recordings of the app on demo data (diary, route order, start, finish stop, evening message), cut together. The recordings are the ones on the downloads site (levy-apps repo, `films/courier/`: `app.mp4`, `2026-12-04.mp4`, `2026-12-14.mp4`). The cut list is local-only, like the rest of `docs/` (gitignored; the owner has it as `courier-film-source.zip`): `python3 docs/film/cut.py <recordings> <out>` (needs ffmpeg). The scan is not in the film because it was never recorded; add it once there is a recording. The captions under the phone (`.toast[data-at]`) carry the second at which each part starts, so update them with the film.
  - The story (`#story`) shows the same app: its screens are drawn in HTML inside `.iphone`, at the app's real size (390x844) and scaled with `--s`. Colors and sizes come from the app's design tokens. All names, addresses, phones and sums there are invented, keep it that way. The client, אדם הובלות, agreed to be named; the name appears in the project list. The four `.scr` screens match the four `.sstep` steps by order.
  - The project list is `#projects`, at the end of the story section: the two lead projects are `<article class="proj">`, the rest are `.more-c` cards. On phones the cards collapse to a compact list. Keep the copy short: no disclaimers or stage labels ("invented data", "before launch", "real screens"). Client projects are named only after the client agreed; the others are described by type of business.
- `css/styles.css` — all styles for the main site (color tokens live in `:root` here). Linked from `index.html`'s `<head>`.
- `js/main.js` — all JS for the main site, one IIFE, loaded with `defer` after GSAP + ScrollTrigger (cdnjs) and Lenis (jsdelivr), pinned versions with SRI hashes. Content must stay visible without JS: hidden start states apply only under `html.anim`, which the script adds once GSAP has loaded. Headlines are split by word (`data-split`), never by letter, because letter-splitting breaks Hebrew.
- `docs/superpowers/specs/` — design spec for the v9 redesign, including the copy voice rules (address the reader as "אתם", no AI clichés).
- `learn-api/index.html` — standalone Hebrew/RTL API practice page (live requests to `https://api.frankfurter.dev/v1/latest`), styled to match the main site. Deliberately self-contained (its own inline CSS/JS) as a single teaching file.
- `email-signature.html` — HTML email signature; intentionally keeps CSS inline (mail clients strip external styles). Do not split it.
- `CNAME` — contains `levy-platform.com`; connects the custom domain to GitHub Pages.
- `amirnet/` — **deploy target only** for the Amirnet prep app (live at levy-platform.com/amirnet/). Its source moved to its own repo `~/Projects/amirnet` (see that repo's CLAUDE.md). Don't edit files here: they are written by `~/Projects/amirnet/deploy-live.sh`, which builds into this folder and pushes. Once the app has its own domain this folder becomes a redirect.
- `deploy.sh` — publish script (see below).
- `edit.command` / `publish.command` — double-click helpers for the owner; gitignored (local-only) along with `.vscode/`, `dbg*.html`, `*.tmp`.

## Deploy flow
- `deploy.sh [msg]`: `git add -A`, commit (default message "עדכון אתר <timestamp>" if none given), `git push` to `main`. GitHub Pages rebuilds in ~1 minute — pushing IS deploying live.
- `publish.command` just runs `./deploy.sh`; `edit.command` opens the folder in VS Code (local preview via the "Go Live" extension on localhost:5500).

## RTL / Hebrew
All pages are Hebrew RTL. Keep `dir="rtl"` and RTL-aware layout; code/URL snippets in `learn-api` use `.mono` with `direction:ltr`.

## Warnings
- Do NOT touch `CNAME` — breaks the custom domain.
- `deploy.sh` / `publish.command` publish straight to the live site; don't run them unless asked.
- No build step exists — `index.html`, `css/styles.css` and `js/main.js` are served as-is. When editing the main site, put markup in `index.html`, styles in `css/styles.css`, and JS in `js/main.js` (don't reintroduce inline `<style>`/`<script>` blocks).
