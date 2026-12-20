# NILZ Design — Project Guide

Static portfolio for NILZ (architecture & interior design, Muscat).
Live: **nilzdesign.com** · Repo: **github.com/nilz1991/NILZDesign** · Host: **GitHub Pages** (push to `main` → deploys ~1 min).

## Stack
- Plain HTML + CSS + vanilla JS (ES modules). **No build step.**
- Content: **`_data/projects.json`** (projects) + **`_data/site.json`** (home/about/services/contact text) + **`_data/i18n.json`** (static UI strings, EN/AR).
- Header/footer injected by `js/components/*.js`. Page logic in `js/content.js`, `js/main.js`. i18n in `js/i18n.js`.
- CSS link is cache-busted: `css/style.css?v=N` — **bump N** on every CSS change so mobile picks it up.

## Bilingual (EN / AR + RTL) — `js/i18n.js`
- Default **English**; choice stored in `localStorage('nilz_lang')` (or one-time `?lang=ar`). Switch UI = `EN | العربية` in header (active bolded/gold), built by `langSwitchHTML()`. On mobile the switch also sits in the top bar next to the burger.
- **Switching is in-place — NO reload.** `setLang()` sets dir, runs every callback registered via `onLangChange(fn)`, then `applyStatic()` + reveals fade-ups. Scroll position is preserved. Each page wraps its dynamic rendering in a `render()`/`renderContent()` and registers it with `onLangChange`. header.js/footer.js rebuild themselves in place; rotating-text renders **into** its placeholder (keeps the node); project.html keeps the lightbox a one-time singleton and rebuilds sections/contents/TOC per render.
- Each page: early inline `<head>` script sets `dir/lang/.lang-ar` to avoid flash; module then `await initI18n()` **before** rendering, and `applyStatic()` **after** injecting header/footer + dynamic content.
- **Static UI text**: mark with `data-i18n="key"` (innerHTML), `data-i18n-ph` (placeholder), `data-i18n-aria` (aria-label); keys live in `_data/i18n.json` as `{en, ar}`. JS components use `t('key')`.
- **Data content** (site.json / projects.json): add a sibling `<field>_ar` next to each text field; rendering reads it via `tf(obj, 'field')` (falls back to base field if `_ar` missing). `category` stays English (used for grouping) — `category_ar` is display-only.
- **RTL**: `html.lang-ar` swaps font tokens to `El Messiri` (display) / `Tajawal` (body); a small `html[dir="rtl"]` block at the end of `style.css` mirrors the few physically-positioned bits (scroll hint, card badge, captions border, toc, lightbox bar). Arabic translations must be **fluent MSA (فصحى)**.

## Pages
- `index.html` home: hero video · **Featured Projects** (`#featured`, `renderHomeFeatured` in `js/content.js`: 5 projects picked by id in `_data/site.json` → `home.featured`; first card wide, the rest 2×2, each opens its project page; “All Projects” button below. Replaced the Lidoma scroll show on 2026-12-17; Lidoma stays reachable at `/lidoma/`) · about teaser · **Services** (“What We Do” = `site.services.items`, a click-to-open accordion) · software line · portfolio band · **partner band** (3 buttons: agents / suppliers / direct clients → contact). The rotating statement was removed from home (still on projects + about). **No standalone `services.html`** (moved onto home; footer/nav “Services” links point to `index.html#services`).
- `projects.html` = work grid **grouped by category, with a heading per group** + a category quick-jump bar (soft pills) + a floating jump button/menu. Collections collapse to one card.
- `collection.html?id=` (lists a collection’s members) · `project.html?id=` (detail) · `about.html` · `contact.html` · `thank-you.html`.
- `lidoma/index.html` = Lidoma project page for developers / contractors / agents: view-only brochure (`js/brochure-viewer.js`), the 30 s film (one full-screen panel, `.film-panel`: the page snaps to it, and while it fills the view the white header slides away and the scrollbar turns navy, so nothing white stays in view; `js/lidoma-film.js`: the hero button and the panel's cover and button open it alone in a full-screen player with sound, nothing downloads before that click; a screen held upright gets `assets/images/lidoma/film-vertical.mp4`, web copy of `..\Lidoma_Launch_Video_2026-10-31\brag-output\reel.mp4`, any other screen `film.mp4`, web copy of `brag_master.mp4`, with `film-poster.jpg` / `film-poster-vertical.jpg`, frames of those two cuts, as the panel's cover), the three 360° tours (`lidoma/tour-205/`, `lidoma/cafe/`, `lidoma/roof/`), and a contact button. **The PDF download is switched off since 2026-11-01 (user decision, "for now"):** the form was removed from the page, `js/lidoma-form.js` and the `lidoma.form_*` keys stay dormant. To bring it back, revert the commit "Switch off the Lidoma brochure download" and set `DOWNLOADS_OPEN = "true"` in the Cloudflare Worker `..\Website_Lidoma_2026-10-31\download_worker\` (README there), then deploy it. It sits in a subfolder, so it has `<base href="/">`: same-page links must be written `lidoma/#id`, not `#id`. Text = `lidoma.*` keys in `_data/i18n.json`. **Never put a brochure PDF in this public repo.** Pages in `lidoma/brochure/` are generated (limited size, no watermark) by `..\Website_Lidoma_2026-10-31\make_web_pages.ps1`; re-run it after any brochure change. Tour panoramas are separate JPGs next to each tour page, so a QR scan loads one room only.

## Data model — `projects.json`
- `collections[]`: `{id,title,category,location,image,description}` → one grid card opening `collection.html`. Current collections: **`residential`** & **`office`** (both `Interior Design`), **`facade`** (`Exterior Design`), **`technical`** (`Engineering & Technical Drawings`: `terrace-pergola` Plans & Details, `ghala-complex`, `master-suite-details`; one card “Plans & Technical Drawings” since 2026-12-20). Add `<field>_ar` siblings for bilingual text.
- `projects[]`: `{id,title,category,location,image,description,featured,order,overview,sections[]}`.
  - `image` = card thumbnail **and** project hero (unless `hero` set). `hero` overrides hero only. `heroFit:"contain"` shows full hero image (no crop).
  - `collection:"<id>"` → member (hidden from the main grid, listed on that collection's page).
  - `homeTitle` / `homeDescription` → override card on HOME only.
  - `locations[]` (optional) groups sections under named headers (office project).
- **Categories drive the projects-page grouping.** Canonical (English) `category` values in use: `Interior Design`, `Exterior Design`, `Engineering & Technical Drawings`, `Visualization & Animation`. Group order = `CATEGORY_ORDER` in `js/content.js`; `category` must stay English (grouping/anchor id), `category_ar` is display-only. To add a project to a sub-group card (e.g. all facades under one “Facade Design” card) give it `collection:"facade"`.
- **`ghala-complex`** (Engineering & Technical Drawings, added 2026-12-19): sheets from the user's QALA PDFs (Design Album Alt. 2 + Site Analysis Report, made at Al Tariq Design). **Client confidentiality rules for such sheets:** crop off the title block/firm footer, blank out plot numbers (own and neighbours'), parcel ids, UTM/GPS coordinates and map tick coordinates, relabel map pins as “THE SITE”, and leave out any sheet on satellite or street-level maps (they pinpoint the plot). Never commit the source PDFs. Credit open data (Copernicus GLO-30, ERA5) in the caption.
- `links[]` (optional): `{href,label,label_ar,style:"gold"|"outline",download}` → buttons under the Project Overview (`#pd-overview-actions`); `download:true` opens in a new tab. Used by `master-suite-details` (PDF album + renders page) and `master-suite` (→ details page).
- **`master-suite-details`** (Engineering & Technical Drawings, added 2026-12-20): the 23-sheet A2 detail album of the Al Azaiba master suite (user's own NILZDESIGN work). Web sheets = title block cropped off; the public PDF `assets/pdf/NILZDESIGN-Master-Bedroom-Suite-Detail-Album.pdf` has the client's name replaced by “PRIVATE RESIDENCE” on the cover and every title block. Keep client names out of anything public.
- `sections[]`: `{title, description, renders[]}`. Section gets `id="sec-N"` + appears in the auto Contents index.
- **`renders[]` types** (the `fit`/keys decide rendering — see `project.html` `renderSection`):
  - default: `{image,caption}` → full-bleed cover, click → lightbox, has zoom badge.
  - `{image,caption,fit:"contain"}` → full image on page, **not** zoomable (floor plans). Often a transparent PNG.
  - `fit:"drawing"` → full image + zoomable.
  - `fit:"flip"` `{images:[colour,bw],caption}` → B&W, auto cross-fades to colour on scroll; arrow toggles. (currently unused but supported)
  - `fit:"gallery"` `{images:[...],caption}` → paged slideshow with cross-fade + prev/next + dots.
  - `{video:"…mp4",caption}` → autoplay muted loop video with controls.
- Captions = **innerHTML** (HTML/`<span class="pd-draw-title">` etc. work). Grid/home order = array order (no sort).

## Key UI behaviour (project.html / style.css)
- **Lightbox**: 3-step **targeted** zoom (zooms toward click point) + **drag-to-pan** (grab cursor) + magnifier ±/close toolbar.
- **Contents index** auto-renders when a project has **2+ sections** (`#pd-contents`), plus a **floating glassy TOC button** (`.pd-toc`) that jumps back / opens a quick-jump menu (touch = tap, desktop = hover/click-to-top).
- Renders use **NO fade-up** (caused scroll jank). Keep it that way.

## Images workflow
- **Masters** (untouched originals): `projects-content/<project>/_originals/` and `projects-content/_site-originals/`. `projects-content/` is **not committed** (large; left untracked) — keep it that way.
- **Web copies** (always compressed): `assets/images/…`. Rename user drops (spaces/parens/`.jpg.jpeg`, “New folder”) to clean lowercase names before referencing (spaces break URLs).
- **No ffmpeg / cwebp / ImageMagick / node / python** in PATH. Compress with:
  - **PowerShell + System.Drawing**: resize + JPEG quality. Photos ≈ maxEdge 1920 q76–80; drawings ≈ 2400 q85. `g.Clear(White)` first; use `Test-Path -LiteralPath` for names with `[]`. For **transparent** PNG use `ImageAttributes.SetColorKey` (white→transparent), 32bppArgb, no clear.
  - **WebP**: System.Drawing can't encode it → browser-canvas in the preview (`canvas.toDataURL('image/webp', q)`) → base64 → decode with PowerShell.
- **Photoshop IS installed** (COM, v24.7): `New-Object -ComObject Photoshop.Application` then `$ps.DoJavaScript($jsx)`. Use for **watermark/logo removal** via Content-Aware Fill (select rect → `executeAction(charIDToTypeID("Fl  "))` with `Usng=contentAware`). It nails complex spots that blind clone-stamping can't. If it hangs “RPC busy”, `Stop-Process -Name Photoshop -Force` and retry fresh; long ops return via a background task.
- **Word IS installed** (COM) → docx→pdf: open doc, `ExportAsFixedFormat(path, 17)`. Used for the off-repo CV/portfolio deliverables in `D:\2026\Nilz-website\CV\` (not part of the site).
- **Building .docx by hand**: author OOXML under a folder, zip with `System.IO.Compression.ZipArchive` using **forward-slash entry names** (`CreateFromDirectory` writes back-slashes → Word rejects it); include `[Content_Types].xml`.

## Working notes
- CSS cache-bust is currently at **`css/style.css?v=49`** — bump on the next CSS change (all HTML pages share the number). `js/components/footer.js?v=4` and the home page's `js/content.js?v=5` import is versioned too (JS is otherwise unversioned and caches hard). The three `_data/*.json` fetches use `{cache:'no-cache'}` so edited copy is never served stale — no version bump needed for content changes.
- Use `preview_*` tools to verify (server `serve.js` via Adobe's bundled node, `.claude/launch.json`). `serve.js` now reads `process.env.PORT` and launch.json has `autoPort:true`, so the preview may get a random port (another chat can hold 3000). The static server serves no `.pdf` MIME (browser downloads instead of viewing). Preview navigation/scroll lags — trust `preview_eval` data over screenshots; re-check after a delay.
- **Always `git pull --rebase origin main` before pushing** (user also edits on GitHub). Commit + push only when done; tell user to hard-refresh (Ctrl+Shift+R) — mobile caches hard. Note: the user often leaves unrelated local edits uncommitted (e.g. `muscat-hills` images) — stage only the files for the task at hand.
- **Never rename or drop an i18n key in the same publish as the page that stops using it:** a page the browser kept still asks for the old key, reads the fresh `_data/i18n.json`, and old pages then show the raw key. Unused now, delete them at the next publish: the `mq.*` keys, `.marquee-*` CSS and `initMarquee()` in `js/main.js` (home marquee strip removed 2026-12-17), `js/top-project.js` and the `.tp` block in `style.css` (home stopped using them 2026-12-17; old cached home pages still import the script), all `home.top_*` keys, `home.top_steps_tag`, `home.top_of`, `home.top_st*`, `home.top_book_*`, `home.top_r*`, `home.top_bridge`, `home.top_end_title/body/note`.
- Backup branches on request: `V1`, `V2`, … Existing: `V1-NILZDesign`, `V2`, `V3`, `V4` (= main at time of backup). **Next is `V5`.**
- Contact: call + WhatsApp both on **92315257** (single number), Instagram **@nilz.design**, Al Mouj, Muscat.
