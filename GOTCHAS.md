# Gotchas

A running log of things that cost time on this project. Agents read it at
the start of every session and add to it when they hit something new (see
the Session protocol in `AGENTS.md`). Never delete an entry — update its
`Status` instead.

Lessons from earlier builds are in the skill, not here:
`.claude/skills/webflow-build/lessons/` (one file per area). Read the file
for the area you work in. Entries tagged `Scope: template-candidate` are
collected from client repos into those files.

## Entry format

```md
### YYYY-MM-DD · Short title
- Area: designer | css | loader | release | mcp | ci | js | perf
- Scope: project | template-candidate
- Symptom: what was observed
- Cause: why it happened
- Fix: what was done, or the workaround
- Status: open | fixed <sha> | upstreamed wf-template <sha>
- Found by: claude | codex | human
```

## This project

<!-- Add new entries here, newest first. -->

### 2026-11-30 · Bespoke style guide: five design-reference pages
- Area: designer
- Scope: template-candidate
- Symptom: The client wanted the style guide in the site's own look, plus a media page, a motion catalogue and an overview of every page; the fixed neutral layout covers none of that, and `pnpm style-guide` would overwrite a hand-made page.
- Cause: The template has one fixed style-guide layout and no motion or canvas page.
- Fix: Foundations / Components / Media / Motion / Canvas under /design/style-guide/, sharing the site's nav. Rules and harvest checklist in docs/design-system/design-reference-pages.md; motion rules in docs/design-system/motion-rules.md. Motion page left empty for the designer to fill.
- Status: open
- Found by: human

### 2026-11-30 · Fluid scaling shrinks small UI text below the design frame
- Area: css
- Scope: template-candidate
- Symptom: The design-system nav links (12px in Figma) rendered at ~10px on a 1200px screen.
- Cause: Every em size follows the body scaling between --size-container-min and the design frame; a nav meant to stay at its design size scales too.
- Fix: Hold such a component at a fixed base: font-size: 1rem on its wrapper, em inside. Use only where the person asks for a fixed size.
- Status: open
- Found by: human


### 2026-11-30 · IntersectionObserver never fires on a clip-path reveal
- Area: js
- Scope: template-candidate
- Symptom: Image unveil and line-to-card demos stayed hidden; their tweens never started.
- Cause: The element starts at clip-path inset(100% …). Chrome counts an element fully hidden by its own clip-path as not intersecting, so the observer on it never reports it.
- Fix: Observe the parent frame and reveal every clipped child of it (onEnter(…, byParent) in the prototype motion core).
- Status: open
- Found by: claude

### 2026-11-30 · em padding on display-size type explodes
- Area: css
- Scope: template-candidate
- Symptom: The "Winter Park" wordmark rendered 2,900px wide with its text pushed off screen.
- Cause: Its padding used the section padding variable (in em) on the same element as a 17em font size, so 40px of padding became 1,450px.
- Fix: Spacing on a wrapper at the normal font size; only the font size on the type element.
- Status: open
- Found by: claude

### 2026-11-30 · Tweening clip-path strings makes the shape lurch
- Area: js
- Scope: template-candidate
- Symptom: The hero arch reveal started as a thin rounded strip and shifted sideways as it grew.
- Cause: GSAP tweens clip-path by pairing the numbers in the start and end strings. The browser shortened the start inset() to three values, so they paired with the wrong sides of the four-value end. An inset() with round corners is also not an arch at small sizes.
- Fix: Tween one number and write the whole clip-path each frame (onUpdate). For an arch, clip with ellipse(50%·s 100%·s at 50% 100%): the same shape at every size. Hold the start clip in CSS under html.is-loading so the first paint never shows the full image.
- Status: open
- Found by: human

### 2026-11-30 · pnpm screens times out once a page has a looping video
- Area: ci
- Scope: template-candidate
- Symptom: `pnpm screens` failed with a 30 s TimeoutError on the canvas page (which embeds every page) after the home hero got an autoplaying, looping video.
- Cause: the script waited for `networkidle`; a looping video keeps requesting ranges, so the network never goes idle.
- Fix: wait for `load`, then give `networkidle` up to 5 s and carry on without it (prototype/scripts/screens.mjs). The starter's screens.mjs and check-states.mjs have the same wait.
- Status: open
- Found by: claude

### 2026-12-01 · A sticky child inside an overflow: hidden layer never sticks
- Area: css
- Scope: template-candidate
- Symptom: The leaf shade on a pinned section needed its canvas held on screen (position: sticky) while the section scrolled; it scrolled away instead.
- Cause: The shade layer (absolute, inset 0) had overflow: hidden, which makes it a scroll container: a sticky child sticks inside it, not the page.
- Fix: overflow: clip on the layer (clips the same, but is not a scroll container). Same for any S Bg layer that should hold a sticky child.
- Status: open
- Found by: claude

### 2026-12-01 · A page class loses to `.section.is-hero` (two classes)
- Area: css
- Scope: template-candidate
- Symptom: The pinned home hero had a plain 163 px band above it (no leaf shade) at every size; on a short window the arch ran off the bottom.
- Cause: `.home-hero { padding: 0 }` (one class) lost to the starter's `.section.is-hero` (padding-top: nav height + section padding, min-height 100svh), so the section kept its padding above the sticky stage.
- Fix: write the override as the same combo, `.section.is-hero.home-hero`. In Webflow this is a combo class on Section + Is Hero, which is how the Designer would hold it anyway.
- Status: open
- Found by: human

### 2026-12-01 · Pinned stages break on screen shapes the width checks never try
- Area: css
- Scope: template-candidate
- Symptom: On a short landscape window (986×520) the hero's arch ran off the bottom; the eras text and the model arc spilled past the screen on 1440×700, 2560×1080 and rotated phones. `pnpm screens` passed, because it checks widths at one height.
- Cause: A pinned (sticky, 100svh) stage has a fixed height, but its content is sized in em, which follows the width only; a min-height on the stage then pushes it taller than the screen.
- Fix: Each pinned stage scales its type and spacing with the screen's height when shorter than the design's: `font-size: clamp(0.62em, calc(100svh / var(--stage-h)), 1em)` with `--stage-h` = design height ÷ 16 (56.25 for 900; 52.75 on phones); no min-height on the stage. The hero arch is fitted by script into the space left. Landscape phones under 450 px tall unpin (track height auto, stage relative), since nothing pinned is readable there. New check: `pnpm ratios` (prototype/scripts/ratio-audit.mjs) loads 14 screen shapes and reports any pinned stage whose content spills past the screen.
- Status: open
- Found by: human

### 2026-12-01 · A sticky grid item travels the whole grid, not its own rows
- Area: css
- Scope: template-candidate
- Symptom: About › Our story: the sticky title (grid-row 1 / span 2) kept sliding down past the office photo and came to rest beside the detail photo in row 3, half covered.
- Cause: In Chrome a sticky grid item is held inside the grid container, not inside its own grid area, so spanning rows does not limit how far it travels.
- Fix: Wrap the sticky element and what should cover it in their own block (a div placed on the grid); the block's foot is where it stops. Hang anything below the cover (a caption) out of the block with position: absolute; top: 100%, so the block ends at the cover's foot.
- Status: open (About › Our story is no longer sticky since 2026-12-01; the lesson stands)
- Found by: claude

### 2026-12-01 · Spacing in em on a 12 px label comes out 25% short
- Area: css
- Scope: project
- Symptom: About › Track record: the "Third-party validation" label sat 60 px higher than the frame, its rule 14 px too close.
- Cause: Spacing variables are in em, and an em margin on a Label text element (12 px) resolves against 12 px, not 16 px.
- Fix: Divide by the text's size, as the shared classes do: calc(var(--_spacing---26) / 0.75) on 12 px labels, / 0.875 on 14 px links.
- Status: open
- Found by: claude

### 2026-12-01 · The canvas's All pages view runs out of WebGL contexts
- Area: js
- Scope: template-candidate
- Symptom: /design/canvas › Full page › All pages showed only some frames; the rest stayed blank, and the console said "Too many active WebGL contexts. Oldest context will be lost." (281 times).
- Cause: Two things. (1) `pnpm canvas:shots` had never worked: `fetch(…).json()` was called on the promise before awaiting it, so there were no pictures and only the live frames (at most 4) drew. (2) Chrome keeps about 16 WebGL contexts per page, iframes included; Home alone opened 6 (four leaf shades, the three.js hero, the cloud), so three Home frames already lost contexts.
- Fix: canvas-shots.mjs awaits the response before `.json()`. The leaf shade holds a context only within half a screen of the viewport and gives it back further away; with reduced motion (the canvas's `?static`) it copies its one still frame to a 2D canvas and gives the context back at once. Any new WebGL module should do the same.
- Status: open
- Found by: human

### 2026-12-01 · `wf:styles` split calc() shorthands and :is() selectors at the wrong place
- Area: ci
- Scope: template-candidate
- Symptom: The styles plan had `padding-right: +`, `padding-left: )`, `grid-column-gap: /` (11 values) for shorthands like `padding: calc(var(--a) + var(--b)) var(--c) var(--d)`, and repo-CSS rules cut in half at the comma inside `:is(.a, .b)`.
- Cause: styles.mjs split shorthand values with a regex that handles only one level of nested parentheses, and split selectors on every comma.
- Fix: a parenthesis-aware `splitTop()` for both (.claude/skills/webflow-build/scripts/styles.mjs). Contribute upstream; `pnpm update-skills` would overwrite the local fix until then.
- Status: open (fixed locally, not upstreamed)
- Found by: claude

### 2026-12-01 · Variable creates can come back suffixed although no variable has that name
- Area: mcp
- Scope: template-candidate
- Symptom: `create_size_variable` "Size/22" returned "Size/22-2" and Spacing "6" returned "6-5"; `get_variables` listed no variable with either name.
- Cause: not confirmed; probably Webflow keeps the names of deleted variables reserved in the collection.
- Fix: check the `name` in every create result and `rename_variable` it back (worked at once, ids kept).
- Status: worked around
- Found by: claude

### 2026-12-01 · `wf:styles` misses classes that only hold by-hand values, and motion.css
- Area: designer
- Scope: template-candidate
- Symptom: After batch 3, four planned classes (`.home-era-subtitle`, `.compare-label`, `.label-head`, `.s-shade.is-dark`) were missing from the published CSS, and `.arc.home-arc` could not be created: its parent `.arc` was never planned.
- Cause: A class whose every value is a by-hand step (calc with variables, custom properties) gets no connector rule, so nothing creates it. `wf:styles` reads only `src/css/new-classes*.css`, not the motion components' `motion.css`.
- Fix: Create such classes empty so the Designer steps have a target; compare every planned selector with the published CSS after a class batch. Plan motion.css classes as their own batch.
- Status: open
- Found by: claude

### 2026-12-01 · Unquoted heredoc ate the Markdown code spans
- Area: ci
- Scope: template-candidate
- Symptom: A docs edit written with `python3 - <<EOF` lost every backtick span; zsh ran each one as a command (all "not found").
- Cause: An unquoted heredoc does command substitution on backticks.
- Fix: Always quote the delimiter (`<<'EOF'`) when the text holds Markdown.
- Status: fixed (same session)
- Found by: claude

### 2026-12-01 · esbuild fails the build on a root-relative url() in styles.css
- Area: css
- Scope: template-candidate
- Symptom: `pnpm build` stopped with `Could not resolve "/images/brand/office-drawing.svg"` after a prototype rule with a mask image was ported.
- Cause: esbuild bundles every url() in the stylesheet; a prototype path (`/images/…`) exists only in the Vite dev server.
- Fix: copy the file to `src/assets/` and give esbuild a `file` loader for it (build.mjs), so it ships next to the bundle; or use the Webflow asset URL.
- Status: fixed (same session)
- Found by: claude

### 2026-12-01 · A rushed WHTML import left stray combo classes and the wrong tags
- Area: mcp
- Scope: project
- Symptom: After Home was imported as raw prototype HTML, Webflow had new combo classes (`.icon-glyph.ph`, `.ph-play`, `.section.is-hero.is-dark`, `.section.is-white.home-partners`, `.button-label.is-icon-end`, …), every `<button>` was a Link, images had no asset, and the sections sat outside the main slot.
- Cause: The importer lessons were not followed: no `<i data-wftag>` stand-ins, no image placeholders, no check of class chains against existing combos before the import. A class chain that doesn't exist as a combo is created.
- Fix: Not done yet. Re-import Home with the lessons' steps (mcp.md: "Importing buttons and form controls", "Building a page in a slot"), then remove the stray combos. Compare the style list before and after every import.
- Status: fixed in Webflow 2026-12-02 (re-imported; the stray combos are still to clean up)
- Found by: claude

### 2026-12-02 · Filled buttons kept the light theme's colour on dark sections
- Area: designer
- Scope: template-candidate
- Symptom: A filled Pill Button on navy had a navy fill, so only its label showed.
- Cause: `--_button---bg` (an alias of a Colors Semantic variable) was declared only on :root, so it resolved there, before a dark section changes the semantic colours.
- Fix: a Primary mode in the Button collection, same aliases as base, set on Pill Button: the alias is then declared, and resolved, on the button. Any collection that aliases themed variables needs its base mode set on the class too.
- Status: fixed in Webflow
- Found by: claude

### 2026-12-02 · Typing calc(var(--…)) in a Designer padding field wrote 0 on all four sides
- Area: designer
- Scope: template-candidate
- Symptom: `calc(var(--_spacing---26) / 0.75)` typed in Button Label's right padding became 0px on every side, including a correct top value.
- Cause: not confirmed; the typed variable name was not accepted.
- Fix: values restored through the API as plain em. Read a class back after every Designer edit; insert variables with the picker.
- Status: worked around
- Found by: claude

### 2026-12-02 · The leaf shade failed with the texture on Webflow's CDN
- Area: js
- Scope: template-candidate
- Symptom: `texImage2D … cross-origin data`; the shade stayed empty on staging.
- Cause: the image is on another origin; the prototype served it from its own.
- Fix: `img.crossOrigin = 'anonymous'` before `src` (the CDN sends access-control-allow-origin: *).
- Status: fixed fb04ad0
- Found by: claude

### 2026-12-02 · Import preparation: what broke, what worked
- Area: mcp
- Scope: template-candidate
- Symptom: paragraphs came in split; images had no asset even with their CDN URL; image data-* attributes and some note texts were altered.
- Cause: spans turned into divs inside `<p>` (a div closes a p); the importer never links an asset; a preparation script rewrote `<img>` without its data-* attributes, and its attribute fix also hit text.
- Fix: keep paragraphs free of blocks; after the import set_image_asset per Image; carry data-* over; only rewrite inside tags. `insert_in_slot` with an `element_schema` seeds an empty slot (no helper component needed). `asset_tool` needs the MCP Bridge app open in the Designer.
- Status: worked around
- Found by: claude

### 2026-12-02 · Layout in repo CSS broke the style guide wherever that CSS wasn't loaded
- Area: css
- Scope: template-candidate
- Symptom: published style guide pages (before the push) and the canvas showed specimen boxes one column wide.
- Cause: `wf:styles` sorts every child or structural selector into repo CSS, and it was ported as is. Nearly all of it was Designer-expressible: a class or combo on the child, `first-child`, hover and `::before` through the API, calc() with cqw and no variables.
- Fix: moved into Webflow classes (Sg Th, Sg Td, Sg Spec Term, Sg Spec Text, Sg Media Img, Sg Icon Img, Is Radius, Is Link, Is Light); one rule left (the Current dot). Check every page with the repo stylesheet blocked before calling it done.
- Status: fixed in Webflow and src
- Found by: human

### 2026-12-02 · The Designer canvas breaks grids that staging shows correctly
- Area: designer
- Scope: template-candidate
- Symptom: style guide columns collapsed to one and buttons showed both layers with empty space, on the canvas only.
- Cause: the canvas reads `repeat(12, …)` as one column; a grid class without columns or rows gets Webflow's default (2 columns, 2 rows, 16px gaps).
- Fix: every grid and inline-grid class sets columns and rows as full track lists (never `repeat()`) and both gaps. After a class batch, query styles with `display: grid` and check all four, then look at the canvas.
- Status: fixed in Webflow
- Found by: human

### 2026-12-02 · The Motion page's full-width demos were 0px wide
- Area: designer
- Scope: project
- Symptom: six `.sg-bleed` demos on /design/motion were not visible on staging; the width checks passed (nothing overflowed).
- Cause: a prototype-only script (sg-bleed) sets their width.
- Fix: Sg Bleed is 100vw wide with a calc margin-left (per breakpoint) in Webflow. Check for zero-width blocks, not only overflow.
- Status: fixed in Webflow
- Found by: claude

### 2026-12-02 · The pixel comparison counted the prototype's grid overlay
- Area: ci
- Scope: template-candidate
- Symptom: the first per-section pixel comparison showed differences in sections that match.
- Cause: the prototype's layout grid (`[data-grid-overlay]`) is on by default and was in the screenshots.
- Fix: hide it, the fixed bars and the Webflow badge first; compare section by section (one height difference shifts everything below); check the method by comparing the prototype with itself (0%).
- Status: fixed (same session)
- Found by: claude

### 2026-12-02 · Webflow's label default made form fields bold
- Area: designer
- Scope: template-candidate
- Symptom: inputs and the consent text were semibold or bold and each field 5px taller than the prototype.
- Cause: webflow.css styles `label` as bold with a 5px bottom margin; Field and Consent are labels.
- Fix: font-weight inherit and margin-bottom 0 on Field and Consent.
- Status: fixed in Webflow
- Found by: claude

### 2026-12-02 · The hero intro never moved the bridge in Webflow
- Area: js
- Scope: project
- Symptom: on staging the camera stayed still and the bridge never dimmed; a still-picture comparison (reduced motion) showed 0%.
- Cause: the intro keeps the loader's stand-in `heroBridge`; when hero-bridge.js arrived it replaced the object, so the intro kept setting the old one.
- Fix: the chunk reuses the stand-in's state object and forwards its set(). Compare animations with motion on as well as still pictures.
- Status: fixed in src
- Found by: claude

### 2026-12-02 · Setting unset grid gaps to 0 removed a gap the element got from another class
- Area: designer
- Scope: template-candidate
- Symptom: four Home grids lost a 32px row gap.
- Cause: they also carry S Wrapper, which sets the gap; the second class's 0 won.
- Fix: removed the 0. Before filling an unset grid property, check every class the element has.
- Status: fixed in Webflow
- Found by: claude

### 2026-12-02 · A drag on the Designer canvas moves elements
- Area: designer
- Scope: template-candidate
- Symptom: dragging where the canvas scrollbar should be, through browser automation, moved the hero into a paragraph on /design/components.
- Cause: the pointer was over the page, not the scrollbar; a drag there is an edit and saves at once.
- Fix: undone with cmd+z and read back through the API (nothing was published). Scroll the canvas with the wheel only; never drag on it.
- Status: fixed (same session)
- Found by: claude

### 2026-12-02 · The phone menu covers only the top 144px
- Area: css
- Scope: project
- Symptom: at 390 the open menu is 390 by 144, not the full screen, in the prototype and on staging.
- Cause: `backdrop-filter` on G | Nav makes it the containing block of the fixed Nav Menu (with it off the menu is 844px tall).
- Fix: at Mobile Landscape the blur is on G | Nav's ::before (z-index -1) and off the bar; Sg Nav Stage Is Open has a transform so the Components sample stays in its box. Prototype, Webflow and src/styles.css (-webkit-).
- Status: fixed in Webflow, prototype and src
- Found by: claude

### 2026-12-02 · A lazy image below a clipped section's edge never loaded
- Area: designer
- Scope: template-candidate
- Symptom: the office drawing in Home › Contact was missing on staging; the pixel comparison showed no difference.
- Cause: the Image publishes lazy and without width/height, so it had no height until loaded; it hangs from a negative bottom offset inside overflow: clip, so it never came on screen and was never requested. The comparison script set every image to eager, which hid it.
- Fix: aspect-ratio 1 / 1 on Home Contact Drawing Img. Check images by scrolling normally, without forcing them to load.
- Status: fixed in Webflow
- Found by: human

### 2026-12-02 · A page opened at a #section landed 225px off under the page transition
- Area: js
- Scope: project
- Symptom: from About's menu to Home › Our team, the section's top was at -225 instead of 0.
- Cause: the enter animation starts the page 25dvh low; the browser jumps to the section while it is there, then the page rises.
- Fix: no page drift when the URL has a hash (src and prototype transition.ts).
- Status: fixed in src
- Found by: claude

### 2026-12-02 · G | Components can't hold anything visible
- Area: designer
- Scope: template-candidate
- Symptom: the page transition was planned inside G | Components.
- Cause: the class is a hidden box (0 by 0, opacity 0, overflow hidden).
- Fix: the panel is in G | Page W; only the arriving script is an Embed in G | Components.
- Status: fixed in Webflow
- Found by: claude

### 2026-12-02 · Home stayed locked while the bridge drew slowly
- Area: js
- Scope: template-candidate
- Symptom: Home could not be scrolled on staging; reproduced without a GPU, where it stayed locked for over 40 s.
- Cause: the scroll lock (`html.is-intro`) was removed only by a step in the GSAP intro timeline; GSAP's lag smoothing slows that timeline when frames are slow.
- Fix: the intro jumps to its end after 8 s of real time with the page on screen (src and prototype motion/sections.ts). A scroll lock must never depend only on an animation finishing. Test with and without a GPU.
- Status: fixed in src
- Found by: human

### 2026-12-02 · Changing a variable's base value also changed smaller screens
- Area: mcp
- Scope: template-candidate
- Symptom: after H2 and H5 letter spacing got new base values, tablet and phone had them too, although those modes were meant to keep the old value and `query_variables` had listed it under each mode.
- Cause: a mode without its own value follows the base; `query_variables` lists the inherited value under that mode, so it looks set.
- Fix: set every mode explicitly, also the ones that don't change, then compare the published variables at all four breakpoints.
- Status: fixed in Webflow
- Found by: claude

### 2026-12-02 · The hero's 3D scene ruined the PageSpeed score
- Area: perf
- Scope: template-candidate
- Symptom: without a graphics chip, Home scored 36–55 on phone (TBT 160 s); with one it looked fine.
- Cause: the browser drew three.js on the processor. Chrome ignores `failIfMajorPerformanceCaveat` with its software renderer (SwiftShader).
- Fix: `src/modules/gpu.ts` reads the renderer's name too; without a chip Home keeps a still picture and plays the intro on it, and the leaf shade draws one small still frame. Run Lighthouse with `--disable-gpu` as well as without.
- Status: fixed in src
- Found by: human

### 2026-12-02 · Chrome does not count a full-screen picture as LCP
- Area: perf
- Scope: template-candidate
- Symptom: the hero's still picture painted first, but LCP waited for the headline (after the bundle).
- Cause: an image covering the whole viewport is treated as a background.
- Fix: the picture ends 2px above the hero's bottom edge.
- Status: fixed in Webflow
- Found by: claude

### 2026-12-02 · Home showed its title and nav, hid them, then the bridge popped in
- Area: js
- Scope: project
- Symptom: a flicker on load.
- Cause: the intro hid the hero's text and nav only once the bundle ran, the 3D scene arrived at full strength, and its blue differs from the section's navy.
- Fix: both stay hidden while html.is-loading (styles.css), the still picture (an Embed in Home Hero Bridge) shows from the first paint, the 3D fades in over it, Home Hero Scene has the drawing's blue. The pictures are the scene's first frame: export them again if the scene changes.
- Status: fixed in src and Webflow
- Found by: human

### 2026-12-02 · Water ripples in the hero's sky
- Area: js
- Scope: project
- Symptom: ripples above the hills.
- Cause: the water plane ran on past the far shore to the horizon, behind the hills.
- Fix: the shader ends the water at the far shore (src and prototype hero-bridge/index.ts).
- Status: fixed in src
- Found by: human

### 2026-12-03 · set_style fails on a class pair that has no combo yet
- Area: mcp
- Scope: template-candidate
- Symptom: `set_style` with ["D1", "Home Era Title"] answered "styles not found", although both classes exist.
- Cause: a second class after D1 is a combo of D1, and that combo did not exist.
- Fix: `create_style` for the combo first (parent D1, no properties), then `set_style`.
- Status: worked around
- Found by: claude

### 2026-12-03 · "No sideways scroll" missed cut-off and covered text
- Area: css
- Scope: template-candidate
- Symptom: after the type update the width checks passed, but at 390 an era title ran under a photo and the arc's end label was cut off.
- Cause: the sections clip sideways, so nothing scrolls; full-page pictures don't show the pinned states.
- Fix: scroll through pinned stages at each width; compare the text's right edge with the photo beside it and with the screen.
- Status: fixed in Webflow and prototype (2026-12-03)
- Found by: claude

### 2026-12-03 · A new first-paint state can break staging before the push
- Area: loader
- Scope: template-candidate
- Symptom: none (avoided): the Webflow part of the new hero went live before its code; the old bundle's rules for `is-intro` would have locked the page and hidden the nav for 6 s.
- Cause: Webflow publishes at once, the bundle only after a push.
- Fix: a new state class (`is-hero-intro`) that the old bundle and stylesheet do not know; test with the local dist/ swapped in for the staging files.
- Status: fixed
- Found by: claude

### 2026-12-03 · "id" is a reserved attribute name in the element builder
- Area: mcp
- Scope: template-candidate
- Symptom: a nested element with `set_attributes` id was not created; its siblings were (partial success).
- Cause: the API takes ids only as a setting.
- Fix: `settings: [{key: "domId", …}]`; read the tree back after a nested build.
- Status: worked around
- Found by: claude

### 2026-12-03 · A script resizing a visible box cost the phone score 20 points
- Area: perf
- Scope: template-candidate
- Symptom: phone score 95 on a local copy of the page, 70–76 live, with CLS 0.25; nothing visibly moved.
- Cause: the hero script changed the arch frame's left, top, width and height after the first paint. On the local copy it ran before the first paint, so nothing counted.
- Fix: keep the box; change only transforms and clip-path (which may reach outside the box). Measure with the code arriving late (delay the bundle), not only from localhost.
- Status: fixed in src
- Found by: claude

### 2026-12-11 · Webflow's spam-protection block made the form card 28 px taller
- Area: css
- Scope: template-candidate
- Symptom: Contact's hero was 20–28 px taller than the prototype at every width; the form card held an extra empty div after the button row.
- Cause: on published pages Webflow appends a Cloudflare Turnstile block (a div holding a hidden `cf-turnstile-response` input) as the form's last child; in a flex or grid form with a gap it takes a gap of its own.
- Fix: `.form-card > div:has(> div > input[name="cf-turnstile-response"]) { position: absolute; }` in src/styles.css (third-party). Compare a form's children on the published page, not the canvas.
- Status: fixed in src (not pushed)
- Found by: claude

### 2026-12-11 · A success class with display: flex would show the form's success state at once
- Area: designer
- Scope: template-candidate
- Symptom: none (caught before publishing): Form Done had display: flex as its base.
- Cause: Webflow hides `.w-form-done` with its own display: none and webflow.js shows it with an inline display: block; a class that sets display wins over the default and shows the success text under the form from the start, and the inline block then drops the flex gap.
- Fix: display: none on the success class (Contact Form Done) and spacing as a margin on the text inside (Body M + Contact Done Text).
- Status: fixed in Webflow
- Found by: claude

### 2026-12-11 · A section holding a bound Collection List can't become a component
- Area: mcp
- Scope: template-candidate
- Symptom: `transform_element_to_component` on Home's Partners section failed.
- Cause: Webflow doesn't allow a CMS-bound list inside a component.
- Fix: build the list on each page (CMSCollection at Body level, source and sort in one set_settings call, bind, then move it into the slot). The component plan named S | Partners: it stays a per-page section.
- Status: worked around
- Found by: claude

### 2026-12-11 · MapLibre's own CSS overrode the map box's position
- Area: css
- Scope: template-candidate
- Symptom: the live map was loaded and "ready" but nothing showed; its box was 0 px tall.
- Cause: maplibre-gl.css sets `.maplibregl-map { position: relative }` on the container, injected after the site stylesheet, so a one-class `position: absolute; inset: 0` lost.
- Fix: two classes on the rule (`.contact-map-media .contact-map-live`). Any library that styles its container: check the container's computed position and size first.
- Status: fixed in src
- Found by: claude

### 2026-12-11 · Headless Chrome has no graphics chip, so GPU-gated features never run in checks
- Area: ci
- Scope: template-candidate
- Symptom: the live map never loaded in Playwright; gpu.ts reported no chip (SwiftShader), correctly.
- Cause: headless Chromium renders WebGL in software by default.
- Fix: launch with `--enable-gpu --use-angle=metal --ignore-gpu-blocklist` on a Mac to test the real path; keep the default launch to test the fallback.
- Status: worked around
- Found by: claude

### 2026-12-11 · macOS `._` files on the external drive broke `pnpm check`
- Area: ci
- Scope: template-candidate
- Symptom: `pnpm check` failed: "._build.mjs: does not parse".
- Cause: the drive's file system stores macOS metadata as `._<name>` files next to every edited file; check-repo parses every .mjs it finds.
- Fix: delete the untracked `._*` files (they are only metadata). Worth adding `._*` to .gitignore and skipping them in check-repo.mjs.
- Status: worked around
- Found by: claude
