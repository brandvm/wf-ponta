# Ponta — design handoff → Webflow build

The brief every build session starts from. Written when the design is
approved (by the designer, or at the end of the prototype phase) and kept
current during the build. Agents read it after `AGENTS.md` and `GOTCHAS.md`.

## Read first

1. `AGENTS.md`, `GOTCHAS.md`, and the skill's `conventions.md`.
2. This file, then `MANUAL-TODO.md` and `BUILD-NOTES.md` in this folder;
   after the build handoff, `REVIEW.md` (feedback rounds until launch) and
   `SEO-PLAN.md`.
3. The design: `prototype/` (run `pnpm dev` there: http://127.0.0.1:5422), built from
   Figma https://www.figma.com/design/K8ogocBxtIFfpqYKvP8sTa/Ponta (page "Style guide").
   Design reference: http://127.0.0.1:5422/design/style-guide; rules in `docs/design-system/`.

## Status

2026-12-01 — Prepared for the Webflow build of **Home, the style guide pages
and the shared parts** (nav, footer, page transition). **About and Contact
are not in this build**: they aren't final in Figma; their prototypes stay as
they are until they are. The importer preflight passes for everything in
scope; the by-hand steps are rows A–I in `MANUAL-TODO.md`.

2026-12-01 — The build started on the person's go-ahead. The client's
written approval of Home and the style guide (checked at 1440, 820, 667 and
390) is **still pending**: record the date here when it arrives. The two
**before the build** decisions are made (see Decisions).

2026-12-01 (late, rush pass on the person's request, staging only) — **Home**: all 9 sections imported from the prototype with the WHTML builder and published to wf-ponta.webflow.io. **Rough, not checked against the prototype** (no wf:compare yet): the sections sit in Body after G | Page W, not in its G | Main slot (the importer can't start an empty slot; lessons/mcp.md › "A plain element in an empty slot without a person" has an API way, not tried yet); no images (none of the prototype images are in the asset library: upload, then set each Image); buttons became Links and spans became text Spans (importer); the service icons are cut-down SVGs (the full ones go in as Embeds); the import left stray combo classes (`ph`, `ph-*`, lowercase `is-dark`, `home-hero`, `home-partners`, …: GOTCHAS) to clean up; Partners is one static card, not yet the CMS list (C | Partner Card bound to Partners); `data-*` attributes and nav/footer components not yet checked. **Design pages**: `/design/components` and `/design/motion` created empty; `/design/style-guide` and `/design/media` keep their earlier content; the prototype's style guide pages use `sg-*` classes that aren't in Webflow, so they still need their own class batch and import. Nothing here is approved.

2026-12-02 — **Style guide › Foundations** is in Webflow (inside G | Main) and on staging: 79 Sg classes (23 template ones restyled, approved by the person), six new sections; the template's sidebar, overview, colours, themes, typography and spacing were removed. Checked by eye at 1440 and 390 with the local `dist/styles.css` injected; no sideways overflow of the new part at 1440, 820 or 390; **no wf:compare yet**. Its repo CSS (styles.css §05, "Style guide › Foundations") is not pushed, so staging looks unfinished until it is. Still the template's, and squashed by the restyle until Components is imported: utilities, buttons, form elements, components, other classes. Not done: the leaf texture, the top bar, button icons, text reveal, `sg-body`. Found: (1) site fonts aren't added (MANUAL-TODO A): the page shows a fallback serif; (2) button padding is missing (row F); (3) a filled Pill Button on navy has no visible fill: its label is cream but its background stays navy (cause not confirmed; check the Button variables against the dark mode; Home has the same buttons). 14 empty combos (`.sg-type-sample.d0` …) came from the import. Backups (published CSS and page HTML) are in the side-session notes folder.

2026-12-02 (later) — **All four design pages** are in Webflow and on staging: Foundations, Components (7 sections), Media (9, plus the existing video section), Motion (24). 22 images are assets. No sideways scroll at 1440, 820, 390; no wf:compare yet. Not done: the stage pages (three demos show a note), the replay buttons (prototype-only code), the top bar, Foundations' button icons and title animation, `w--current` in the nav specimen, `target="_blank"` on the stage link. The template's utility specimens were removed with the old page: don't run "Clean up unused styles". Importer-made lowercase combos (`is-dark`, `is-open`, …) still to clean up. The style guide's layout is held by Webflow classes (2026-12-02): checked with the repo stylesheet blocked at 1440, 820 and 390. The rest of src/styles.css §05 (site parts, Home) still has to be checked against the Designer-first rule. Grids (2026-12-02): every grid class now has its own columns, rows and gaps, with no `repeat()` (GOTCHAS); Motion's full-width demos span the screen through Sg Bleed (100vw and a calc margin; the body clips sideways). Pixel comparison with the prototype (2026-12-02, after the shared fixes, without the top bar, footer and animations; difference at 1440 / 820 / 390): Foundations 0.4 / 0.2 / 11.3%, Components 2.0 / 4.5 / 21.6%, Media 1.3 / 1.1 / 9.6% (its old template video section not counted), Motion 1.1 / 2.9 / 3.7%, Home 12.8 / 17.5 / 20.5% (to rebuild; it shows `##INLINE…##` text). At 390 the prototype's own specimen boxes are 73px wide, so much of that figure is the prototype. Left: era and stat specimens on tablet, `strong` 700 instead of 600, the template footer. The leaf shade reads the Shade collection: measured with the local bundle. Checked on the canvas at desktop only (parts of each page) and on staging at 1440, 820 and 390 for sideways scroll.

2026-12-02 (evening) — **Home rebuilt** in Webflow (inside G | Main, staging): 9 sections, 14 images linked to assets (4 uploaded: dollar, site-plan, facade, partnership-unit), 13 real buttons, full service icons, section ids, map links in a new tab. Pixel comparison without the top bar, footer and animations: every section is under 1% at 1440; at 820 and 390 only Contact is over (1.9%, 2.6%). The era label differs on purpose: the prototype has a div inside a p, which the browser splits; Webflow has the intended label. Partners: see the CMS list entry below. Not built: nav, footer, page transition, the About and Contact placeholders. Canvas checked at desktop only (hero, eras). The intro needs the hero-bridge fix in src. The old Home HTML is in the side-session notes folder.

2026-12-02 (night) — **Nav and footer built** inside G | Nav W and G | Footer W, so they are on every page (staging). Pixel comparison at 1440 / 820 / 390: nav 0.0 / 0.4 / 0.2%, open menu 0.0 / 0.5 / 0.0%, footer 0.0 / 0.4 / 0.0% (measured before the footer arrow's margin-left 0.45em was set). Checked: menu opens, closes and jumps to a section, the nav hides on scroll down and returns, the intro's logo lands in the nav, no sideways scroll on the design pages. The menu-mobile icon was uploaded; new class Sr Only. Footer links carry D4 only (`footer-link` is not a Webflow class). **Links to pages that don't exist yet**: /form-crs gives a 404 (/about and /contact: placeholders below); #form-crs, #form-adv and #client-login have no target. "On this page" is Home's list on every page. The phone menu now fills the screen (fixed later the same day, GOTCHAS). Canvas checked for the nav only, desktop.

2026-12-02 (late night) — **Placeholder pages** /about (`6b104ae2bf013c7956f93882`) and /contact (`6b104ae342437e7546d4932c`) are on staging: H1 and "This page is coming soon.", inside the shared shell. Sitemap indexing off and excluded from site search (set in the Designer: the sitemap API answers 403 on this plan); published with noindex, not in the sitemap. Checked at 1440, 820, 390: no sideways scroll, one h1; the menu's section links go to Home. Replace them when the real pages are built. The live sitemap still lists /design/style-guide and /design/media. Still 404: /form-crs.

2026-12-02 (partners) — **Home › Our team is a CMS list** of Partners (source Partners, sorted by Name ascending; the card's name, position, bio and the bio's id / the button's aria-controls are bound). The four [TBC] placeholders are published on staging with the person's OK. "Publish this Collection Template page" is off, so partners have no pages of their own. Checked on staging: card positions match the prototype at 1440, 820, 390; all four bios open; no duplicate ids. Not done: the Headshot field isn't on the card (the prototype's card has no photo element); C | Partner Card isn't a component (a component can't hold the bindings through the API). New classes: Home Partners List, List Empty.

2026-12-02 (transition) — **Page transition built**: the panel (data-transition-wrap) is the last child of G | Page W; `data-transition-page` is on G | Main W, so the nav doesn't drift with the page; the arriving script (is-arriving before the first paint, released after 4 s) is an Embed in G | Components, not the site head code. Checked on staging at 1440 (and phone to Home): leave and arrive, Home's intro afterwards, back button, same-page links, reduced motion, and a blocked bundle (the page is released). The fix for #section links needs the transition.ts change in the bundle.

2026-12-02 (scroll lock) — The #section transition fix is live (5767ff6). **Home's intro has a time limit**: it unlocked only when its animation ended (over 40 s without a GPU); it now ends after 8 s of real time on screen. Checked on staging pages with the local bundle swapped in, with and without a GPU, 1440 and 390, opened directly and from About. Live since 9c256bf.

2026-12-02 (Outfit spacing, approved by the person) — Heading line heights and letter spacing now suit Outfit instead of keeping Instrument Serif's layout; this replaces the line heights in "Outfit sizes" below. Line height on every screen: Display 100, H1 110, H2 115, H3 120, H4 125, H5 135. Letter spacing (desktop / tablet / phone, both phone modes): Display -4 / -4 / -3.5%, H1 -3 / -2.5 / -2, H2 -2.5 / -2 / -1.5, H3 -2 / -1.5 / -1, H4 -1.5 / -1 / -0.5, H5 -0.5 / 0 / 0. New scale steps: Line Height 115, 125, 135; Letter Spacing Minus 35, 30, 20, 5; Line Height 133, 140 and 147 are no longer used by headings (kept). In Webflow (staging) and the prototype; all 12 values match at 1440, 820, 667 and 390; no cut-off letters or sideways scroll on the seven pages at 1440, 820, 390. Left as they are: the Motion wordmark (its own 127%, -2%) and the Style guide's own names and card titles, which have no letter spacing. The Motion page's notes still say Instrument Serif.

2026-12-02 (Motion, hero, speed) — **Motion**: the demo-only rules are Webflow combos (Era, Era Panel, Stat Row, Stat Divider, Field Row › Is Demo; Sg Demo Pad › Is Open has no border; new class Marquee). Every element's position matches the prototype at 1440, 820 and 390, except the three stage demos (not built). **Home hero**: no ripples in the sky, no flicker, still picture from the first paint (GOTCHAS). **Icons**: 13 Phosphor icons inlined (dist/styles.css 165 → 32 KB, no font files); a new icon shows nothing until `pnpm phosphor --subset` is run again. **Home meta description** is a stand-in from the site's copy: [TBC] client. Lighthouse with the local bundle, 5 runs: without a graphics chip phone 95–97, desktop 100; with one phone 60–98 (the first runs are low), desktop 100; accessibility 100. Best practices and SEO still to measure on staging after the push; SEO stays low while staging is noindex (row I).

2026-12-02 (after the push, 7f6ca77) — Lighthouse on staging, 5 runs. Without a graphics chip: phone 72 (first run), then 94; desktop 94–99. With one: phone 90–92, desktop 96–99. Accessibility 100, best practices 96 / 100, SEO 66 (100 without the noindex check). Phone's first paint is about 2.4 s; blocking Google Fonts, the repo CSS, jQuery and webflow.js, the images or index.js one at a time did not lift it clearly. Not measured on PageSpeed itself (its API quota was used up). A first-paint script (first Embed in G | Components) gives Home the hero's blue until the bundle runs: the cream flash is gone.

2026-12-03 (final Figma type, approved by the person) — From Figma 367:3186; replaces "Outfit spacing" and "Outfit sizes". Sizes desktop / tablet / phone: Display 110/88/56, H1 72/56/40, H2 64/48/36, H3 54/40/30, H4 32/28/24, H5 24/22/20. Line height / letter spacing on every screen: Display 92% / -2%, H1 99 / -1, H2 92 / -2, H3 92 / -2, H4 92 / -2, H5 114 / -2. New scale steps: Size 110, 88, 36; Line Height 92, 99, 114. Era titles and counter are D1 (combo D1 + Home Era Title, H3 on tablet and phone; `.d2.home-era-title` is unused). Press Row's first column is at least its text's width ("Forbes"). In Webflow (staging) and the prototype (not committed). Checked on seven pages at 1440, 820, 667, 390: the type values match the prototype and nothing scrolls sideways. **Open**: Components at 1440: "$4 billion" is 24 px wider than its column on staging (column 245 px, prototype 285), it stays inside the 100 px gap. Not changed: Figma says "Our Partnership Model", the site "Our Ownership Model" (person to confirm).

2026-12-03 (phone fixes, approved by the person) — **Eras**: on phones (479 and down) the photos are smaller and further right (left 28%, width 66%), so "The Rise of Independents" is clear of them. **Arc**: width 90% on tablet, 76% with a 26em cap on Mobile Landscape, 17em cap on phone, and taller (1140/400, /600, /880), so "Partnership" stays on screen and the step labels clear the coin and the photo. Its photo is 5em on phones (a repo rule, `.arc-end .home-arc-photo`, had kept it at 8.75em); the class is now **Home Arc Unit** and Webflow holds its size. In Webflow (staging) and the prototype; desktop unchanged. Checked while pinned at 11 widths from 1440 to 360 on both; `pnpm ratios` passes. The dead repo rule `.arc-end .home-arc-photo` is removed.

2026-12-03 (new home hero, prototype) — Built from the designer's "Ponta Intro" artifact (claude.ai/artifact/UHJQYqcHgV1rzCMcycjrgN) on the person's go-ahead; it would replace the three.js bridge (the client's final animation), so **the client has to agree**. Clouds (WebGL) part over a line bridge (SVG), which becomes the logo and flies to the nav; the nav opens; the text (existing reveals), then the photo arch with a dotted outline. Shortened from about 10 s to 5 (page free after about 4.4 s), no loading counter, once per visit (sessionStorage `ponta-intro`; `/?intro` replays), not at a #section, not with reduced motion; ends after 6 s of real time; no graphics chip: a white fade instead of the clouds; pause button ends it. Files: `partials/home-intro.html`, `src/modules/hero-intro.ts`, `gpu.ts` (copy of the repo's), hero part of `new-classes-home.css`, index.html. The photo is `hero-bridge-poster.webp`, the video's first frame: it looks like Portland's Fremont Bridge, to confirm. The old modules (hero-bridge, cloud-veil, initHeroScene) are still in the prototype, not loaded. Checked: 17 screen shapes, `pnpm ratios`, first and second visit, #section, page transition, pause, no script, no graphics chip. 

2026-12-03 (new home hero, Webflow and src, on the person's go-ahead; **client approval still pending**) — Built on staging: S Shade, Home Hero Arch Stage › Arch W › Ring (Embed) and Arch › Media (asset hero-bridge-poster) and Shade; Home Intro (Embed: an empty svg and a canvas; the module draws the bridge from `hero-intro-drawing.ts`). The first Embed in G | Components sets `is-hero-intro` before the first paint (renamed from is-intro, so the bundle before the push ignores it). The code was pushed the same day on the person's OK. src: `hero-intro.ts`, `hero-intro-drawing.ts`, `assets/hero-arch.svg` (the arch's mask); hero-bridge, cloud-veil and hero-scene no longer run and `dist/hero-bridge.js` (517 KB) is no longer built; their source stays until the client decides. Home Hero Scene is kept in Webflow, hidden (Visibility off): to go back, show it, hide the new parts, put back the earlier embed, delays (6.6 / 6.7 / 7 / 7.15) and Home Hero Stage spacing; the earlier page is `home-before-new-hero.html` in the side-session notes folder. Checked on staging with the local bundle: positions match the prototype within 1 px at nine screen sizes, intro at 1440 and 390 (page free after 4.4 s), second visit, #section, page transition, blocked bundle, no graphics chip. Not checked: Lighthouse, Safari, a real phone, the Designer canvas.

2026-12-03 (Home hero opens on scroll; in Webflow and src too) — About's ∩ → ∪ motion on Home's arch, asked for by the person: the hero is pinned for one extra screen (`.home-hero-track` 200svh, `data-hero-pin`; stage sticky), the photo opens to the full screen, the text fades (`data-hero-content`), the bridge stays in view. In `hero-intro.ts` (heroArch), not `initArchExpand`: Home's arch shape, intro and idle motion are its own. Without the script or with reduced motion the arch stays as it is (no pin). In Webflow (Home Hero Track; the hidden Home Hero Scene is inside the stage) and src, checked on staging with the local bundle: the same shape as the prototype, 0 px, at five scroll positions at 1440, 820 and 390. Structure: track around the stage with the S Shade inside the stage, sticky + overflow clip on the stage, two hooks (`data-hero-content`, `data-hero-arch-shade`), the reduced-motion and landscape rules. Checked: ten scroll positions at 1440, 390, 820 and 1920×800; scroll back, reload part-way, resize, #section, landscape phone, intro, 17 sizes, `pnpm ratios`; frames 17 ms.

2026-12-03 (new hero live on staging, ddf5d13; CI passed after a slow browser install) — Checked live: intro 4.3 s with and without a graphics chip at 1440 and 390, scroll shape equal to the prototype, no console errors. Lighthouse, no chip, 5 runs: **phone 77** (71–77; LCP 4.9 s, TBT 19 ms, 896 KB), was 72 then 94 with the old hero; desktop 94 (94–95), was 94–99. Likely cause, not confirmed: the hero's text and photo arrive only after about 3.5 s of intro. With a chip: not measured, Lighthouse hung twice (27 min and 9 min, stopped); cause unknown.

2026-12-03 (phone speed) — Cause, confirmed: the hero's headline and photo were hidden until the bundle ran and then waited for the intro (LCP 4.6 s). **Phones (767 and down) now have no intro and no hero entrance**: the hero shows from the first paint; the scroll opening stays. First Embed in G | Components only sets is-hero-intro from 768 (published to staging); `heroStill()` in core.ts, reveal.ts skips [data-hero-content], hero-intro.ts, and the intro rules in styles.css sit in a min-width 768 query (src and prototype). Lighthouse phone on a local copy of staging with the local dist, no chip: 69–79 before, 82–83 with the intro skipped only, **94–95 (median 95, 5 runs)** with both. With a chip: phone 86–88 (2 runs, no freeze this time; before the fix it froze and had no score). Desktop, no chip: 96 (3 runs). Checked on staging with the local bundle: 390, 667, 768, 1440, blocked bundle, reduced motion, #section, resize.

2026-12-03 (phone speed live, e21cb33, CI passed) — Lighthouse on live staging: **phone 70–76** (5 runs, no chip; CLS 0.22–0.25, LCP 3.3–4.0 s), phone with a chip 57 (2 runs; a third timed out), desktop 94–95. The local copy (94–95) did not show the layout shift. Cause: hero-intro resized the arch's box when it took over (one shift of 0.224). Fix: the box keeps its CSS size; the path and photo reach outside it, only transforms change (src and prototype). Checked on staging with the local bundle and a slow phone: shift 0.004 in two runs, 0.029 in one (the text's font), scrolling included; hero shape equal to the prototype at 1440, 820, 390.

2026-12-03 (layout shift fix live, 6324652, CI passed) — Lighthouse on live staging: phone, no chip, **85, 86, 88, 89, 94** (median 88; CLS 0.001–0.009; FCP 2.1–2.6 s; LCP 2.9–3.7 s, the arch photo); desktop, no chip, 94 (3 runs); phone with a chip 89 (1 run; 3 of 4 timed out at 90 s, cause unknown). Checked live: hero at 390, 667, 768, 1440, blocked bundle, reduced motion, #section. The 95 goal on phones is not reached; not tried: a smaller photo for phones (now 1920 px, 100 KB).

2026-12-03 (lighter hero photo, staging only) — Home Hero Arch Media now uses the asset hero-bridge-small (same 1920 × 1080, WebP quality 60, 54 KB instead of 100; made from hero-bridge-poster, which stays in the asset library; the prototype still uses the poster). Tried on a local copy: 1920 AVIF (43 and 27 KB) 96, 1200 WebP 96–97, 1920 WebP 94–96 after a first run of 72; current photo 76–94. WebP chosen because older iPhones can't show AVIF, 1920 because the photo fills the screen on scroll. Live Lighthouse, no chip: phone **85, 90, 90, 90, 92, 92** (median 90; FCP 2.3–3.0 s, LCP 2.9–3.5 s), desktop 94–95. With a chip: 3 of 3 phone runs timed out at 90 s, cause still unknown. What is left on phones is mostly the first paint (FCP).

2026-12-03 (first paint on phones, looked into, nothing changed) — Live staging, Lighthouse phone, no chip, three rounds: as it is 90, 90, 91 (FCP 2.5–2.6 s); with webfont.js blocked 94, 94, 95 (FCP 2.0 s); with jQuery and the font files blocked too 95, 95, 95. webfont.js is Google's font loader, which Webflow adds for the Google Fonts in Site settings; it blocks the first paint, then fetches a stylesheet and two fonts (79 KB). Blocking it also removed the fonts, so the real gain of serving them from Webflow may be smaller. Other suspects, not tested: the arch's mask (`fonts/hero-arch…svg` on GitHub Pages took 0.8 s; the photo needs it) and the repo stylesheet on GitHub Pages (0.34 s; jsDelivr after a release).

2026-12-03 (fonts moved into Webflow, on the person's OK) — Inter and Outfit are uploaded site fonts (the same variable woff2 files Google served, latin, 48 and 32 KB, weights 100–900, display swap; fonts API), and the two Google Fonts entries are removed from Site settings › Fonts (Chrome), so webfont.js is gone. Published to staging. Checked: seven pages at 1440, 820 and 390 have the same heights and no text box differs by more than 1 px; no request to Google. Live Lighthouse: phone, no chip **80, 91, 94, 95, 96, 96** (median 94.5; the first run is the slow one), desktop 95 (3 runs); phone with a chip 94 (1 run; 2 of 3 timed out at 90 s, cause unknown). To go back: add Inter and Outfit 300–600 under Google Fonts again and delete the uploaded ones.

2026-12-03 (arch mask inline: tried, not kept) — The hero-arch.svg mask written into styles.css as a data: URI. Lighthouse phone, no chip, two local copies of staging that differ only in the stylesheet, 5 runs each, alternating: separate file 74, 89, 89, 89, 89 (median 89), inline 93, 87, 81, 87, 84 (median 87). No gain, so it is undone; the hero looked identical at 1440, 820, 390 and 844 × 390.

2026-12-04 (The model on 16:9 laptops, on the person's OK) — On a 16-inch MacBook window (about 1728 × 960) the pinned stage kept its text at full size and squeezed the arc (14 px under the lede, 1056 px wide, coin and photo too big for it). Home Bridge Stage now scales with the screen's height against the design's 16:10 (`--stage-h` 56.25 on desktop, was 50.625): Webflow (published to staging) and the prototype. At 1728 × 960: lede to arc 39 px, arc 1216 px, headline 68 px (was 76). Unchanged at 1440 × 900, 1728 × 1117, 2240 × 1260. Staging equals the prototype at 1440 × 900, 1728 × 960, 1920 × 1080, 1440 × 700; `pnpm ratios` passes. Not checked: the eras section and the hero on the same screens.

2026-12-04 (/reduced-animation, on the person's request) — A copy of Home (page `6b12eb10d02fa56c88b2bc8f`, duplicated through the API) with lighter motion, chosen by the person: no background motion (the leaf shades draw one still frame; no photo drift, no light along the dots, no parallax, tilt or shimmer), no 4 s intro (the hero fades in and the arch rises at once), and headlines fade up whole instead of letter by letter or line by line. Kept: the pinned scenes (hero opening, eras, the arc), the other entrances, hovers, the nav and the page transition. Switch: `data-motion="light"` on the copy's hero section; `lightMotion()` in core.ts, read by reveal.ts, scroll.ts (parallax, bg-shift), components.ts (tilt, shimmer), leaf-shade.ts and hero-intro.ts (src and prototype; prototype page `reduced-animation/index.html`). The first Embed in G | Components gives the copy Home's colour before the first paint and never starts the intro there. The copy is a separate page: later changes to Home must be made on it too, or it is duplicated again. Checked on staging with the local bundle at 1440 and 390: Home unchanged (intro, moving shade, drift, letter reveal); the copy has none of those, the pins and the eras work, no console errors. Page search and sitemap exclusion: MANUAL-TODO N.

2026-12-04 (/reduced-animation, motion chosen one by one by the person) — On top of the first pass: hero comes in as one quick fade (0.7 s, text and arch together, dotted line already drawn); no pinned hero opening; eras kept; the arc no longer pins and draws once in 2 s when it comes into view; headlines simply there; paragraphs, buttons, cards and the Two Models photo a plain 0.5 s fade (no rise, blur or stagger); service icons not drawn; service cards kept; buttons swap colour on hover; the menu bar hides on scroll down as on Home (put back 2026-12-04 at the person's request); no page-change panel to or from the copy (a plain page load); footer scrolls in normally and the menu opens with one quick fade. How: `html.is-motion-light` (set before the first paint by the first Embed in G | Components on /reduced-animation, and by the bundle) for the CSS (tracks height auto, button and menu rules in styles.css), `lightMotion()` in reveal, components (menu motion, hover-dir, icon draw), scroll (nav hide, footer parallax), transition and sections (arc), hero-intro. Checked on staging with the local bundle at 1440 and 390, and Home unchanged at both.

2026-12-04 (desktop scaling, the person's rule) — The site grows with the screen up to 1440 wide, holds the 1440 size from 1440 to 1920, grows gradually from 1920 to 2240 (1440 → 1680 size, so no jump) and holds the 1680 size beyond (body 16 px up to 1920, 18.67 px from 2240; was 21.3 px at 1920). Screens shorter than 16:9 still size by their height. `--size-container` in src/styles.css §01 and prototype.css: `clamp(992px, min(max(min(100vw, 1440px), min(75vw, 1680px)), 100svh × 16/9), 1680px)`. Checked on staging with the local stylesheet and in the prototype at nine widths from 1200 to 3000 (same sizes on both), no sideways scroll on the eight pages at 1680, 2000, 2240 and 2560, `pnpm ratios` passes.

2026-12-04 (menu bar slides again) — The nav hid and came back with a snap on staging: G | Nav W kept the old hero's opacity transition, so its slide had none (GOTCHAS). G | Nav W now transitions translate over 0.9 s (Webflow, published to staging). Checked live on Home and /reduced-animation at 1440 and 390: hiding and showing each take about 0.9 s; the Home intro still brings the bar in.

## Ground rules for this project

- Webflow writes only after the person's go-ahead in the session, one batch
  at a time (variables, then classes, then pages). Only through the MCP
  server `webflow-wf-ponta`; check the site ID first (AGENTS.md).
- About and Contact: not built in Webflow until Figma is final. Links to
  them follow the open decision below.
- `prototype/` is the reference during the build: don't change it to match
  Webflow; a change of design goes into the prototype first.
- Desktop design frame 1440; the site holds the 1440 size from 1440 to 1920
  wide, grows to the 1680 size by 2240 and is capped there (2026-12-04,
  replaces P1's 1920 cap); pinned stages scale with the screen height (GOTCHAS).

## Pages

| URL | Design source | Webflow page | Notes |
| --- | --- | --- | --- |
| `/` | `prototype/index.html` · Figma 367:2047 (FINAL Home Page) | Home | Built 2026-11-30, awaiting approval. Sections: hero (a preloader intro after the client's final animation, Assets/reference/bridge-animation-final.mp4, timed 1:1 with it: the scene is modelled in 3D in three.js (src/modules/hero-bridge/: the bridge, piers, rock banks, wooded hills and a mirror water with streaked reflections, each a named object), with the camera dolly and depth parallax measured from the video; the motion button pauses it; the PONTA lockup fades in over the bridge, the camera pushes in, the lockup goes to the nav; three.js is a new dependency, to bundle in the repo at the build; plays on every load for now; Andy's note (less detail, more cloud) still open), eras (pinned), the bridge (pinned arc), two models, what we do, partners (CMS), our home, contact. |
| `/about` | `prototype/about/index.html` · Figma 367:2659 (FINAL About Page) | About | **Not in this build** (not final in Figma). Built 2026-12-01, awaiting approval. Sections: hero (cream, leaf shade; the stone bridge over the lit canal in the arch (client photo, 2026-12-01: `photos/about-hero-bridge.webp`, 2000 px, framed to show the railing and deck in the small arch and the whole bridge when open), which turns ∩ → ∪ while the hero is pinned, on the model of savor.it's second section (their BubbleScroll WebGL shader, read 2026-12-01): the edge is two curves to a level centre point that rides up the stage; the ends swing from below the centre to above it (eased in-out cubic, a straight line exactly halfway), drawn in at the start (the Figma arch) and at the end (a pill); so the arch rises as a dome, flattens a third of the way down, turns into a cream cap hanging into the photo and pulls up until the photo is full-bleed. One ScrollTrigger progress writes the clip-path path() each frame (initArchExpand in `src/modules/motion/sections.ts`, About only); reduced motion: the photo full-width under the text, no pin), our story (navy; title, three photos and the story text on the grid, scrolling normally (not sticky, 2026-12-01); photos unveil), partners (Home's section: one section component for both pages), track record (aerial parallax under the fade and fog; $4 billion and 4 count up; Barron's and Forbes press rows), contact (Home's section). Desktop frame only: tablet and phone follow Home. Classes in `new-classes-about.css`. |
| `/contact` | `prototype/contact/index.html` · Figma 367:3037 (FINAL Contact Page) | Contact | **Not in this build** (not final in Figma). Built 2026-12-01, awaiting approval. Sections: hero split in halves (interior photo with grade and the title, unveiling and settling as the frame's "slow zoom"; the contact form on cream: I am… chips, name, email, phone, message, consent, success state), visit us (the client's styled map as a static image with the Ponta pin on the office, and the Contact Card with a heading). Stacks on tablet and phone (map becomes a band above the card). Classes in `new-classes-contact.css`. |
| `/<collection>/<item>` | | <Collection> template | CMS template |
| `/design/style-guide` | | Style guide (folder `design`) | first page built; excluded from search |
| `/design/media` | | Media (folder `design`) | only when a page plays a video; excluded from search |

Breakpoints: 991 (tablet), 767 (mobile landscape), 479 (mobile). Checked at
1440, 820, 667 and 390 (`pnpm screens`: every width 2560–360; `pnpm ratios`: 14 screen shapes).

## Variables and classes

- Variable changes: `prototype/design/variables.json` (shown at
  /design/variables) against the Webflow snapshot: 67 new, 12 changed, 37 in
  the snapshot that the design no longer uses (renamed or dropped). Style and
  element changes are `prototype/src/css/proposed.css`, lettered P1–P16.
  Propose them to the person in batches at the start of the build.
- Outfit sizes (2026-12-01): every heading role is 0.75× its Instrument
  Serif size, and its line height rises by 1/0.75, so each heading keeps the
  width, line count and height it had in Instrument Serif. Measured on every
  page at 1440, 820 and 390: all headings keep their line count. New scale
  variables: Size 165, 120, 54, 45, 42, 33, 30, 26, 21; Line Height 133,
  140, 147. Role aliases (desktop / tablet / mobile): Display 165/120/72,
  H1 60/45/33, H2 54/42/30, H3 42/33/26, H4 30/26/21, H5 21/18/17; line
  height Display and H1 133, H2 and H3 140, H4 147, H5 160 (155 on
  mobile). Letter spacing unchanged. Heading widths set in em were scaled
  by 1/0.75 (`.home-hero-title`, `.home-bridge-title`,
  `.home-bridge-earned`, `.home-models-vs`, `.about-hero-title`), and
  `.nav-anchor-title` on mobile uses Size/30.
- Renamed: **Typography Scale › Family/Serif → Family/Display** (in Webflow and the prototype, 2026-12-01). It
  now holds Outfit, a sans (2026-12-01). `rename_variable` keeps every
  reference.
- New classes: `new-classes.css` (shared) and `new-classes-home.css`,
  written as the Designer holds them. `pnpm wf:styles` sorts them: 1,356
  declarations through the connector, the by-hand steps (MANUAL-TODO A–I),
  162 rules for repo CSS (each with its `repo-css:` tag), and 248 to check
  first (mostly variables to create before the class that reads them).
  `new-classes-about.css` and `new-classes-contact.css` are not in this
  build.
- Classes that only name an element, with no styles of their own, are kept
  on purpose: `footer-link`, `home-contact-cta`. Classes inside inline SVGs
  (`ic-*`, `is-planning`, `is-portfolio`, `is-risk`, `is-tax`,
  `transition__logo-*`) go in with the SVG as an embed. They aren't Designer
  classes.
- Approval state: pending (the person approves each batch at the build).
- 2026-12-01 build: variables (batch 1), tag styles and text classes (batch 2) and the 199 classes from `wf:styles` (batch 3) are in Webflow and published to staging; every planned selector is in the published CSS. Button colours are a **Button** variable collection (Bg, Border, Color, Hover, Hover Color, Focus; modes Primary = base, Outline, Nav, Nav Outline, Bio) set on Pill Button, its Is Outline combo, Nav Button, its Is Outline combo and Bio Pill; the inner layers bind to it. `repeat(var(--grid-n), …)` and the stages' `--stage-h` / `--hero-h` clamps are written as plain values per breakpoint. The Outfit retune (new scale steps, role sizes and line heights, five heading widths) is in Webflow too: on staging, all 187 design variables match the prototype at every breakpoint.
- Repo port (2026-12-01): the modules are in `src/modules/` (copied from the prototype; the style guide's own tools stay prototype-only), with GSAP 3.13 and three.js 0.170 bundled. three.js is its own file, `dist/hero-bridge.js`, which `hero-bridge-loader` (main bundle) adds next to itself only when `[data-hero-bridge]` is on the page: no loader.html change. `src/styles.css` §05 holds the prototype's repo-CSS rules (new-classes.css, new-classes-home.css, motion.css: only what the Designer can't hold, with tags) and the nine properties moved out of batch 3; the focus ring reads the Button collection's Focus. Webflow variable names in repo CSS are approved (2026-12-01) and guarded by `scripts/check-webflow-vars.mjs` in `pnpm check`. The shimmer's mask is `src/assets/office-drawing.svg`, shipped with the bundle; keep it the same file as the drawing's image in Webflow. The leaf shade's `data-leaf-shade` attribute must carry the texture's Webflow asset URL (the module's default is the prototype path). Motion classes (2026-12-01): the 83 classes of `prototype/src/css/motion.css` are in Webflow and published to staging (the Button collection got a **Cream** mode for `.pill-button.is-cream`); `.arc-path` and `.g-nav-w.is-hidden` stay in repo CSS (SVG stroke, JS state), with a few motion.css properties the Designer can't hold (`will-change`, the starting `clip-path`/`scale`/`rotate` of tweened elements, the tilt glare gradient). By-hand values: MANUAL-TODO C and F. Webflow keeps only the last of two `height` values, so the `100vh` fallback before `100svh` is gone.

## CMS

| Collection | Fields | Used on |
| --- | --- | --- |
| Partners | Name (plain text), Position (plain text), Bio (plain text, long), Headshot (image) | Home › Our team: all items, manual order, 4 now; each item a C \| Partner Card (the bio opens on its pill: bio-cards module). Placeholder content [TBC]. Created in Webflow 2026-12-01 (4 draft items; Bio multi-line is MANUAL-TODO L). |

## Components to make

| Component | Used on | Props | Behaviour inside |
| --- | --- | --- | --- |
| G \| Nav W | every page | — | nav-menu (open/close, `data-nav-anchor` list), menu-motion, nav-hide; the menu's leaf shade |
| G \| Footer W | every page | — | footer-parallax |
| C \| Partner Card | Home (Our team list) | — (CMS-bound) | bio-cards |
| S \| Partners (section) | Home, About | — | the Partners CMS list; bio-cards |
| S \| Contact (section) | Home, About | — | shimmer on the office drawing |
| C \| Contact Card | Home, About, Contact | heading (Contact page only) | — |

## Modules

| Module | `data-*` hooks | What it does |
| --- | --- | --- |
| hero-intro | `data-intro`, `data-intro-stage`, `data-intro-clouds`, `data-hero-arch`, `data-hero-arch-frame`, `data-hero-arch-media`, `data-ring-*` | The home hero since 2026-12-03: clouds, line bridge to logo, nav, photo arch; once per visit |
| hero-bridge (not run since 2026-12-03) | `data-hero-bridge`, `data-motion-target` | The three.js bridge scene (`src/modules/hero-bridge/`); renders only while on screen; reads `--bridge-ink`. three.js is bundled in the repo (decision below) |
| hero-scene | `data-hero-scene`, `data-hero-wordmark`, `data-reveal-delay` | The 6 s preloader intro: camera dolly and fade, the lockup fades in and flies to the nav logo; skipped when the page opens at a `#section`; the pause button ends it |
| cloud-veil | `data-cloud-veil`, `data-cloud-cover`, `data-cloud-band` | WebGL mist over the hero (cover 0 for now) |
| video-toggle | `data-video-toggle`, `aria-controls`, `data-toggle-label` | Pause / play for the hero's motion (`data-user-paused` on the target) |
| leaf-shade | `data-leaf-shade`, `data-shade-*` | WebGL leaf shadows on S \| Shade; holds a WebGL context only near the screen |
| era-scroll | `data-era-scroll`, `data-era-*` | Eras: the pinned stage steps through the four eras on scroll |
| arc | `data-arc`, `data-arc-*` | The bridge arc (pinned): the coin travels the arc, steps light up |
| nav-menu / menu-motion / nav-hide | `data-nav`, `data-nav-root`, `data-nav-menu`, `data-nav-toggle`, `data-nav-close`, `data-nav-anchor`, `data-menu-item`, `data-nav-hide` | Nav menu open/close and its motion; the nav hides on scroll down |
| page-transition | `data-transition-*`, `data-no-transition` | The panel and logo between pages |
| footer-parallax | `data-footer-parallax*` | The footer rises from under the page |
| reveals (line-reveal, char-reveal, fade-up, blur-in, rise, grow, unveil, line-card) | `data-reveal`, `data-reveal-delay`, `data-char`, … | Entrances on scroll (see the Motion page) |
| counters, parallax, bg-shift, marquee, hover-dir, tilt, expand, icon-draw, shimmer | `data-count`, `data-parallax`, `data-marquee`, `data-hover-dir`, `data-tilt`, `data-expand*`, `data-icon-draw`, `data-shimmer` | Smaller motion components (see the Motion page) |
| bio-cards, chip-groups, form-demo | `data-bio*`, `data-chip*`, `data-form-demo` | Partner bios; chips; the prototype's form success state (Webflow's form block does this) |
| scroll-to, scroll-cue | `data-scroll-to`, `data-scroll-cue` | Smooth jumps; the hero's scroll cue |

Prototype-only (not ported): grid-overlay, style-guide-nav, sg-tabs, sg-tools, sg-stages, sg-bleed, sg-replay (the style guide's own tools; in Webflow the style guide is plain pages).

## Decisions

- 2026-12-01 · Display font: **Outfit** replaces Instrument Serif for headings and display (the client's final choice). Inter stays for body, labels and buttons. The prototype is updated; the Figma file still shows Instrument Serif.
- 2026-12-01 · About and Contact are left out of the Webflow build until they are final in Figma.
- 2026-12-01 · The home hero is a three.js scene modelled after the client's final animation (not a video). Replaced on staging 2026-12-03 by the designer's "Ponta Intro" (the person's decision; client approval pending).
- 2026-12-01 · Links to About and Contact go to **simple placeholder pages** at `/about` and `/contact` in Webflow (title and a short line, excluded from search) until the real pages are final in Figma and built.
- 2026-12-01 · **three.js is bundled in the repo and loaded on Home only**: a separate chunk the loader adds when `[data-hero-bridge]` is on the page.
- 2026-12-01 · A page opened at a `#section` skips the home intro. The nav's "On this page" links point to Home when the section isn't on the current page.

## Open decisions

| Item | Now | Options |
| --- | --- | --- |
| Figma: display font | Text styles are Outfit since 2026-12-03; some style guide titles and menu samples still show Instrument Serif | The designer updates the leftovers |
| Home hero refinement | The 3D scene is close to the final animation, not identical (trees, rocks, reflections) | Approve as is, or another refinement round before the build |
| About › Partners "Meet the partners" pill | Links to `#our-team` (its own section; Home's links to /about) | Keep, drop on About, or point elsewhere |
| About › Track record fog | Static (the Figma layer says "drifts away on scroll"; no such pattern on the Motion page yet) | Designer adds a fog pattern to the Motion page, or it stays still |
| About › hero arch | ∩ → ∪ while pinned (after savor.it, 2026-12-01; Figma: "expands to full-bleed on scroll") | Approve the motion; then a row on the Motion page (the designer's page) before the build |
| Contact › map | Static image of the client's styled map (Figma export, 2456 px) | Keep static, or embed a live styled map (Google Maps / Mapbox: a key and a cookie notice) |
| Contact › Hours row | Not a link and no ↗ (Figma shows ↗, but it has nowhere to go) | Confirm |
| Contact › form | Prototype shows the success state locally (form-demo); in Webflow it is a Form Block with name "Contact" | Notification address, error message and consent wording from the client |
| Nav › menu "On this page" | The anchor list is Home's on every page (one partial) | A prop list per page in Webflow: About → Our story, Our team, Track record, Contact; Contact → Visit us |

## Stand-in assets and placeholders

- Home: the new hero's arch photo (2026-12-03, prototype): photo or video, and which bridge, to confirm. Owner: client.

- Home: hero intro line; eras 2–4 subtitle/copy, eras 3–4 titles and the era 4 photo (stand-in: contact interior); "Your Partnership Units" supporting line; partner names, positions, bios and headshots; Our home headline, copy and the building render; contact intro line. All marked [TBC] on the page. Owner: client.
- Home: the facade photo exports at 1024 px wide (soft on large screens): a larger original is needed.
- Home: "Get directions" and the office row open a Google Maps search for 300 Garfield Ave. Suite 200: confirm the link.
- About: meta description; Our story subheading and headline; the office / team photo (stand-in: era-1, the boardroom) and the building render (from Figma, 768 px wide: a larger original needed); the detail photo is the facade (1024 px); photo captions are the designer's notes, marked [TBC]; partner names, positions, bios and headshots (as Home). All marked [TBC] on the page. Owner: client.
- About: the Track record figures and press rows are Figma's copy: confirm the figures and the award wording before launch.
- Contact: meta description; hero intro line; hours; the reply address (info@[domain TBC]); the success message; the consent wording (legal). Owner: client.
- Contact: the map is a static export of Figma's styled map (`public/images/brand/winter-park-map.webp`); the pin sits on the office by its place in the image (41.42% across, 51.22% down): re-place it if the map is re-exported.

## Video list

| Video | Where | Source | Delivered as |
| --- | --- | --- | --- |
| Hero, steel bridge over the river (15 s loop, no audio) | Style guide › Media and Motion demos (no longer on Home since 2026-12-01: the hero is now the line bridge and cloud) | Client, `Assets/video/hero-video-original.mp4` (4K) | `prototype/public/videos/hero-bridge.mp4` (1920, H.264, 4.7 MB, muted loop) + first-frame poster `hero-bridge-poster.webp` |
