# CLAUDE.md

## What this is
Static marketing site for **levy-platform.com** (Levy Platform — custom business platforms), hosted on GitHub Pages from `main` of https://github.com/levy-platform/levy-platform-site. Backup URL: https://matan2502.github.io/levy-platform-site/ (from before the repository moved to levy-platform; not checked since). No build step, no libraries, and nothing loaded from other servers, fonts included (`learn-api/` is the exception): the files are served as-is.

## Structure
- `index.html` — the Hebrew home page: hero with the courier film, `#fit` (six cards that turn from mess to order), `#app` (the "see it for your business" tool; links to it go to `#try`, where the choices start), `#story` (one working day of the courier app), `#projects` (MyIce) and the list of the other projects right after it (`.idx-show`), `#build` (what we build and how long it takes), `#process`, `#about`, `#faq`, `#contact`.
- `hovalot/`, `myice/`, `system/` — Hebrew pages for Google searches (movers, distributors, "management system"). They share the same CSS and JS. On the first two the tool is locked to one business type (`data-lock`); on `system/` it offers the three types that are in its list. `system/` also has the "ready-made or your own" checker (`[data-check]`), which must stay able to answer "don't build"; each option carries in `data-say` the same thing said in the first person, for the WhatsApp message.
- The window beside the project list (`.idx-w`, wide screens only) holds one card per list item, **in the same order**: `main.js` matches them by position. Adding, removing or moving a project means doing it in both. The cards are drawn in HTML; a screenshot can replace one.
- `en/` — the English page, its own copy and not a word-for-word translation. The drawn screens there are translated; the page says once that the app itself is in Hebrew.
- `accessibility/` (statement, with a short English part at `#en`), `privacy/` (self-contained CSS; the apps' policy is required by the App Store, so don't change its meaning without the owner. Both apps in it, MyIce and IceAge, are used by the business's customers too: the business's manager opens every account, and a customer sees their own orders and details (maybe also the available stock), never another customer's. `#delete-account` is an address the store forms can point to, so keep it. What the website itself does is in its own section, with a short English version at `#en`), `404.html` (served for any address, so its paths are absolute).
- `css/styles.css` — one stylesheet for all the pages above except `privacy/`. Color tokens live in `:root`. Uses logical properties and `[dir=ltr]` rules, so the same CSS serves Hebrew and English.
- `js/main.js` — everything that moves: headlines, films, the scroll scenes, the menu, the checker. One IIFE, no libraries. `js/app-demo.js` builds the tool from the plain list in the page; its texts are in `js/app-demo.he.js` and `js/app-demo.en.js`, which must keep the same shape. The tool has one hidden status line for screen readers; anything it should say goes through that line and not through a new live region.
- `fonts/` — self-hosted, with `LICENSES.txt`. The Plex files are unmodified (the license reserves the name). The handwriting fonts are cut down to the letters used, so new handwritten words may need new files.
- `img/share/*.jpg` — link previews, 1200x630. WhatsApp caches them by address: a changed picture needs a new file name and a new `og:image`.
- `img/amirnet-icon.png`, `img/levyorg-icon.png` — no page uses them, and `_config.yml` keeps them off the site. Ask the owner before putting any of them back on a page.
- `learn-api/index.html` — standalone Hebrew API practice page. Deliberately self-contained, `noindex`, and the one page that still loads things from outside (Google Fonts, and the practice API itself).
- `email-signature.html` — HTML email signature; intentionally keeps CSS inline (mail clients strip external styles). Do not split it. `noindex`.
- `sitemap.xml` — every page that should be found in Google. A new page goes in here too.
- `CNAME` — connects the custom domain to GitHub Pages.
- `_config.yml` — GitHub Pages runs Jekyll, which would publish `CLAUDE.md`, `README.md` and `deploy.sh`; this list keeps them off the site. Add new internal files to it, and never add `.nojekyll`.
- `amirnet/` — **deploy target only** for the Amirnet prep app (live at levy-platform.com/amirnet/). Its source is in its own repo `~/Projects/amirnet` (see that repo's CLAUDE.md). Don't edit files here: they are written by `~/Projects/amirnet/deploy-live.sh`, which builds into this folder and pushes. Once the app has its own domain this folder becomes a redirect.
- `edit.command` / `publish.command` — double-click helpers for the owner; gitignored (local-only) along with `.vscode/`, `docs/`, `dbg*.html`, `*.tmp`.

## Rules for the content
- Hebrew, `dir="rtl"`, the reader is addressed as "אתם". Plain words, no AI clichés, no superlatives, no invented numbers, prices, clients or quotes. The two client quotes stay word for word: the MyIce owner's (home page, `myice/`, and translated on `en/`), and the mover's (home page at the end of `#story`, and `hovalot/`).
- Client projects are named only after the client agreed (אדם הובלות and MyIce are named); the others are described by type of business. Keep the project list short: what each system does and for whom, and nothing else.
- All names, addresses, phones and sums in the drawn screens are invented, keep it that way.
- The courier film in the hero (`img/courier-film.mp4`, still in `courier-film.jpg`) is rendered, not recorded, from `docs/film/film.html`. The source is local-only (gitignored; the owner has it as `courier-film-source.zip`). The film on the site is newer than that source, so ask the owner before rendering it again. To change it, unzip it to `docs/film/`, edit and run `node docs/film/render.js` (needs Playwright, ffmpeg and a server on port 5511). Then shrink it, which saves about 40% with no visible change: `ffmpeg -i in.mp4 -an -c:v libx264 -preset veryslow -tune animation -crf 30 -level:v 4.0 -pix_fmt yuv420p -movflags +faststart out.mp4`. `img/adam-hovalot.mp4`, on `hovalot/`, is a screen recording of the real app, edited for this page: ask the owner before replacing it. The captions under a film (`.cap-steps li[data-at]`) carry the second at which each part starts, so update them with the film.
- The drawn screens (`.iphone`) are HTML at the app's real size, 390x844, scaled with `--s`. The colors and sizes come from the apps' own design.

## Rules for the code
- Content must stay visible without JS. Nothing is hidden before the script runs, and it hides only things that are still below the screen. With "reduce motion" the scenes stay plain lists.
- The two scroll scenes (`#fit` and `#story`) are pinned (`.pin`) only in a wide window, and only when their content fits it: the script measures, and otherwise leaves a plain list. Their heights (270vh and 390vh) are written twice in the CSS: for `.pin`, and for the moment before the script runs (`@media(scripting:enabled)`), because after a reload the browser looks for the reader's place before the script has run. Change both. If `main.js` never arrives, the `onerror` on its tag (`index.html` and `en/`) adds `.bare` to `<html>`, and those heights are dropped.
- When a tablet is turned or a window is halved, `main.js` puts what was in the middle of the window back there. Links glide only after the first touch (the script adds `.glide`): with smooth scrolling on from the start, a reload would travel through the whole page.
- Media queries are in em (pixels divided by 16), in the CSS and in `matchMedia`, so a reader who enlarged the browser's text gets the simpler layout instead of squeezed columns. Keep new ones in em too.
- The still of a film is an ordinary `<img class="film-still">` behind the `<video>`, because Safari hides a `poster` from the moment the film is asked to play until it arrives, and shows a white phone. The `poster` and `controls` are there for visitors without JS, and the script removes both.
- Safari measures text a fraction wider than Chrome. Wherever something has to fit exactly (the top bar on phones, a headline on one line), leave a few pixels to spare, and look at it in Safari too.
- On paper every page is one plain column with all the answers open (`@media print`, the last block in the CSS). Chrome gets there almost by itself, but Safari and Firefox keep the columns of the window, so a new grid or pinned part goes into that block too.
- Headlines are split by word (`data-split`), never by letter, because letter-splitting breaks Hebrew. After the animation the script puts the plain text back, so copying and screen readers get normal sentences.
- When editing the main site, put markup in the HTML, styles in `css/styles.css`, and JS in `js/` (don't reintroduce inline `<style>`/`<script>` blocks). The exceptions are the JSON-LD in the `<head>`, which Google reads only inline, and that one `onerror`.
- Menu and footer are repeated in every page except `privacy/`, which has its own. A change there goes into all of them.
- The site aims for WCAG 2.0 AA (Israeli standard 5568), and `accessibility/` says so in public. Keep focus rings, labels and contrast; text in bronze uses `--bronze-dark` when it is small.

## Deploy flow
- `deploy.sh [msg]`: stamps a version on the CSS and JS links (`?v=`, so returning visitors don't get a new page with old styles), commits (default message "עדכון אתר <timestamp>"), merges what is new on GitHub and pushes to `main`. GitHub Pages rebuilds in ~1 minute — pushing IS deploying live. It stops on files git doesn't know yet, on files that were deleted (also when the deletion is already committed; `amirnet/` is not checked) and on leftover conflict marks, and says "לא פורסם" when nothing went up.
- `publish.command` just runs `./deploy.sh`; `edit.command` opens the folder in VS Code (local preview via the "Go Live" extension on localhost:5500).
- When CSS or JS change in a pull request, change the `?v=` in the pages too.

## Warnings
- Do NOT touch `CNAME` — breaks the custom domain.
- `deploy.sh` / `publish.command` publish straight to the live site; don't run them unless asked.
