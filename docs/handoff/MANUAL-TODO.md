# Manual Designer steps

Everything the Webflow MCP can't do, for a person to do in the Designer.
Claude adds a row the moment it hits a limit, with *why* the API can't;
the person marks it done; Claude then reads the result back (or checks it on
the canvas when the API can't read it) and says so.

Common reasons, so they don't need re-explaining (see the skill's
`lessons/mcp.md`):
- a value mixing a variable with `calc()`, a gradient or a shadow;
- conditional visibility on a CMS field; a list sourced from a
  multi-reference or multi-image field; "exclude current item";
- a link to the current CMS item, in a list or a component prop;
- tag styles that have never been set; reserved class names;
- placeholders, slot names, variant props exposed from nested instances.

How to enter a value with variables: select the class, switch to the
breakpoint, type `calc(` in the field and insert variables with the
variable picker. Gradients: Backgrounds → gradient, pick each stop from the
variables.

Letters run A, B, C… then AA, AB… and are never reused, so a letter
mentioned in GOTCHAS or a commit stays unambiguous. The next free letter is
also kept in `REVIEW.md` once the review phase starts.

Rows that change something visible on a page also get a marker there, so
the step is found on the canvas and nobody mistakes the unfinished state
for the design: a small Caption next to the element (on the style guide,
next to its specimen) with the attribute `data-manual-todo="<letter>"` and
the text "Manual step <letter>: <what>". When the row is done, Claude
removes the marker in the same batch that ticks the row. Before the build
handoff and before launch, no `data-manual-todo` may be left on any
published page (search the published HTML for it).

Categories to expect on every build. Go through them at the start and
again at each gate, so the steps are found early and not at the end:

1. **Values with variables in a calc, gradient or shadow** (negative
   section padding, nav height + padding, gradient stops).
2. **Reserved class names** (Label, Form) and **tag styles** never set
   before (All H1–H6 Headings, All Paragraphs, All Links): one property
   set by hand, then the API can do the rest.
3. **CMS bindings:** lists from a multi-reference or multi-image field,
   "exclude current item", links to the current item, conditional
   visibility, decimal number formats, date bindings.
4. **Component wiring:** slots made and named, variant props exposed from
   a nested instance, variant styles on an element with a combo class,
   conditional classes (typed text: check the published class list).
5. **Forms:** field names (type a value that differs from the one shown),
   placeholders, the notification address, the success and error states.
6. **Page settings:** sitemap and search exclusion, the 404 and password
   pages (the API can't reach utility pages), Open Graph images for CMS
   templates.
7. **Site settings:** fonts uploaded, head and footer code pasted, the
   staging password.

| ID | Where (page › element or class) | Breakpoint | Set | Why the API can't | Done |
| --- | --- | --- | --- | --- | --- |
| A | Site settings › Fonts | — | Google Fonts: Outfit 300–600 (display and headings, the client's final choice, replaces Instrument Serif) and Inter 300–600 (body, labels, buttons) | Site fonts can't be added through the API | ☑ 2026-12-02: added as Google Fonts (latin; 300, 400, 500, 600), seen loading on staging. Replaced 2026-12-03 by uploaded font files (the API can add those; HANDOFF) |
| B | Classes `.pill-button`, `.pill-button.is-outline`, `.nav-button`, `.nav-button.is-outline`, `.bio-pill` | Desktop | The button colour properties as variable modes on each class: `--btn-bg`, `--btn-border`, `--btn-color`, `--btn-hover`, `--btn-hover-color`, `--btn-focus` (values per class in `prototype/src/css/new-classes.css`; full list: `pnpm wf:styles`) | A variable declared on a class is a variable mode, set in the Designer (Variable modes); the API can't create class-level custom properties | Not needed (2026-12-01): replaced by the Button variable collection (modes Primary, Outline, Nav, Nav Outline, Bio), set on each class through the API |
| C | Classes `.s-shade`, `.s-shade.is-dark`, `.section.is-white` | Desktop | `.s-shade`: `--shade-light` Cream, `--shade-ink` Navy, `--shade-amount` 0.16; `.s-shade.is-dark`: Navy 600 / Navy / 1; `.section.is-white`: Background/Page → White; `.s-shade.is-menu` at Mobile Landscape (motion batch): Navy 600 / Navy / 1 | Same: variable modes on a class | Shade part not needed (2026-12-02): replaced by the Shade variable collection (Light, Ink, Amount; mode Dark) on S Shade Is Dark and Is Menu at Mobile Landscape, through the API. `.section.is-white` still ☐ |
| D | Classes `.home-hero-stage` (`--hero-h`), `.home-eras-stage` and `.home-bridge-stage` (`--stage-h`) | Desktop / Tablet / Mobile Landscape | 50.625 / 56.25 / 52.75 on each (the design height ÷ 16, so a pinned stage scales with a short screen; GOTCHAS 2026-12-01) | Same: variable modes on a class, per breakpoint | Not needed (2026-12-01): the font-size clamp is written per breakpoint with the number filled in, e.g. `clamp(0.62em, calc(100svh / 50.625), 1em)` |
| E | Classes `.home-hero-bridge` (`--bridge-ink` #D9E1EA), `.home-hero-clouds` (`--cloud-dark` Navy 600, `--cloud-light` Cream) | Desktop | As listed: the colours the three.js bridge and the cloud read from CSS | Same: variable modes on a class | ☐ |
| F | Classes `.home-hero-stage` (padding-top), `.home-bridge-stage` (row and column gap: a clamp), `.home-eras-count` (padding-bottom), `.home-era-label` (gap, margin-bottom), `.home-era-subtitle` and `.home-era-text` (margin-top), `.home-partners` (padding-top, padding-bottom), `.home-contact` (padding-top), `.home-contact-drawing` (width), `.home-bridge-arc` (padding-bottom), `.button-label` (height, padding-right, padding-left, gap), `.text-link` (gap), `.nav-link` (padding-top, padding-bottom), `.nav-menu` (top; padding-top at Mobile Landscape), `.compare-label` and `.label-head` (padding-bottom), `.form-input.is-area` (padding-top); from proposed.css P13–P14: `.form-input` (height `calc(Spacing/56 / 0.9375)`, padding-left and -right `calc(Spacing/16 / 0.9375)`) and `.chip` (height `calc(Spacing/40 / 0.75)`, padding-right `calc(Spacing/18 / 0.75)`, padding-left `calc(Spacing/18 / 0.75 + Typography Role/Letter Spacing/Button)`); until then they keep the starter's values; from the motion classes (2026-12-01): `.motion-hero` padding-top `calc(Layout/Nav/Top + Layout/Nav/Height + Spacing/48)`, `.motion-model-stage` padding-top `calc(Layout/Nav/Top + Layout/Nav/Height + Spacing/24)`, `.motion-model-inner` width `calc((min(100%, Layout/Container/Max Width) - 11 * Layout/Grid/Gap) / 12 * 10 + 9 * Layout/Grid/Gap)` (now 100%), and the box-shadows on `.arc-dot`, `.arc-photo` (Cream Tint/Cream 10) and `.arc-head` (Cream 30), which went in with the same colour as hex: swap in the variable. Full list with values: `pnpm wf:styles` › by hand | as listed | Each value as written in `new-classes.css` / `new-classes-home.css`: type `calc(` and insert the variables with the picker (e.g. `calc(Spacing/48 / 0.75)`) | A value mixing variables with calc(): the API stores only the first variable | ☐ (2026-12-02: `.button-label` has the right size in plain em, not linked to variables; typing `calc(var(--…))` in the Designer sets 0); same plain em for `.compare-label`, `.label-head`, `.motion-hero`, `.motion-model-stage` and `.motion-model-inner`; 2026-12-02: the Home classes in this row hold plain em values too) |
| G | Pages in folder `design` (style guide, components, media, motion) | — | Page settings: exclude from search and the sitemap | Page SEO settings for search exclusion aren't writable through the API | ☑ 2026-12-02: sitemap indexing off and excluded from site search on all four pages, published |
| H | Site settings › Custom code; G \| Components Embeds 2a/2b | — | Check the loader from `loader.html` is pasted (head and footer code) and the two Embeds are filled in; `RELEASE` stays `null` until the first release | Site custom code can't be written through the API; confirm before the first build session relies on the bundle | Part checked 2026-12-02: head code is in place with RELEASE null, the staging bundle and stylesheet load; footer code and Embeds not read line by line |
| I | Site settings › General / SEO | — | Staging password and noindex on until launch | Site-level settings; not exposed through the API | Half: staging indexing is off (seen 2026-12-02). The password needs a paid site plan |
| J | Tag styles All List Items (`li`) and table cells (`td`, `th`) | Desktop | font-size Typography Role/Size/Body; Typography › Text wrap: pretty (proposed.css P11, P12) | Tag styles nobody has set yet don't exist for the API: set one property in the Designer, then the rest can go through the API | ☐ |
| K | Class `.nav-anchor`, state Current | Desktop | opacity 1 (the nav menu's link to the current page) | The API has no Current (`w--current`) state | ☐ |
| L | CMS › Partners › field Bio | — | Field settings: Multi-line on (and a sensible max length) | The API creates Plain text fields as single-line and can't change that setting | ☑ 2026-12-02: Multiple line set and saved; no max length chosen yet |
| M | Style guide classes: `.sg-hero` (padding-top), `.sg-index` (top), `.sg-section` (scroll-margin-top), `.sg-class`, `.sg-index-link`, `.sg-index-label` (paddings), `.sg-type-meta`, `.sg-bar-row`, `.sg-radius`, `.sg-index-link` (gaps), `.sg-swatch-chip` tints (shadow and gradient colours); `.sg-index-link` Current | as listed | The values work but are plain numbers or hex, not linked to variables: swap in the calc or variable from `prototype/src/css/sg-ponta.css`. Current: Text/Primary, Semibold | calc, shadows and gradients with variables; no Current state in the API | ☐ |
| N | Page Home (reduced animation), /reduced-animation | — | Page settings: exclude from search and the sitemap (it copies Home's content) | Page SEO settings for search exclusion aren't writable through the API | ☐ |
| O | Contact › Form Block "Contact"; Site settings › Forms | — | Notification address, the error message text and style (still Webflow's default "Oops!…"), and the consent wording, from the client; then a real test submission on staging | The notification address is a site setting; the texts wait for the client | ☐ |
| P | Pages About and Contact | — | Page settings: turn search and sitemap indexing back on (they kept the placeholders' noindex and sitemap exclusion) once the pages are approved | Page SEO settings for search exclusion aren't writable through the API | ☐ |

Scope (2026-12-01): Home, the style guide pages and the shared parts (nav, footer, page transition). About and Contact are not in this build (not final in Figma); their steps get rows when they are. About and Contact rows from 2026-12-11. Next free letter: Q.
