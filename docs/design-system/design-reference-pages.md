# Design reference pages: a bespoke style guide in five pages

> **Harvest status:** written generically for wf-template (no client names,
> URLs or copy). Proposed home in the template:
> `.claude/skills/webflow-style-guide/bespoke.md`, linked from that skill's
> SKILL.md as an alternative to the fixed layout. Ponta is the first project
> using it (`prototype/design/style-guide/*`).

## When to use it

The template's style guide has one fixed, neutral layout (`webflow-style-guide`
skill). Use these bespoke pages instead when the person asks for a style guide
**in the site's own look**, or when the design leans on motion, photography
treatment or textures that a neutral row-and-swatch page can't show.

Decide it at the start of the prototype and record it in the workspace
`CLAUDE.md` (Design line) and in `docs/handoff/HANDOFF.md`. Once the project
uses bespoke pages, **never run `pnpm style-guide`** in that prototype: it
overwrites `design/style-guide/index.html` with the fixed layout.

## The five pages

All live under `/design/style-guide/` (prototype folder = Webflow folder), are
`noindex, nofollow`, and share one nav: **the site's own nav component**
(same classes, same look) with a link per page, held at a fixed 16px base
(`font-size: 1rem` on its wrapper) so its links keep the design's size at
every width instead of following the fluid scaling.

| Page | URL | Holds |
| --- | --- | --- |
| Foundations | `/design/style-guide` | How to use the set, colour (brand + tints), section themes with the roles-per-mode table, type roles with sizes per breakpoint, text styles, spacing and radius, layout and breakpoints |
| Components | `/design/style-guide/components` | Every reusable block, live (buttons, nav, forms, cards, lists, figures, footer), each row naming its classes and its Webflow component |
| Media | `/design/style-guide/media` | Logo files, icon families, every photo with where it goes and its status, the frames photos sit in, grades, textures, line art, the video list, export rules |
| Motion | `/design/style-guide/motion` | Every animation and interaction, running on the real modules, each with a spec. **Filled by the designer**: Claude ships the empty page and its row template only, and never adds a pattern without the designer |
| Variables | `/design/variables` | Every variable as Webflow will hold it (collections, modes, aliases) in kit's Variables panel; edits save `design/variables.json` and regenerate the CSS |
| Canvas | `/design/canvas` | Prototype-only: the template's canvas (every page at 1440 / 820 / 390, live or full page, All pages, Inspect, presence), built on kit in `prototype/vendor/kit` |

The Motion page is the one people return to: **look there before designing or
building any section**, and **add a pattern there before using it on a page**.
It is the designer's page: Claude builds the modules a pattern needs once the
designer has written its row, and does not seed it with its own proposals.

## Rules

1. **Bespoke look, fixed anatomy.** The frame (top bar, hero, sticky numbered
   index, numbered sections, rows) is the same on every page and every
   project; colours, fonts and decoration come from the site's own variables.
   Frame classes start with `Sg` so they never collide with site classes.
2. **Every row names what it becomes.** Left: name, class chips (outline =
   js-state), a note in plain words. The pages show the system as it is —
   no proposed / approved markers; approvals live in the prototype's
   `proposed.css` and `HANDOFF.md`.
   Right: the live specimen. A specimen uses the site's real classes only.
3. **No inline styles.** Swatches, spacing bars and radius boxes use one Sg
   combo per variable (`.sg-bar.is-24`), as the template's generator does, so
   the page imports into Webflow cleanly.
4. **Every class on the site appears on these pages,** so Webflow's *Clean up
   unused styles* stays safe. Check it before the build handoff (list the
   classes in `new-classes*.css` and grep the five pages).
5. **Each fact lives in one place.** Typography is a specimen list (style
   name + specimen only), then one spec table (style, class, font, desktop
   size / line height / tracking, tablet, mobile). No "used for" columns or
   usage lines: the pages say what a thing is, not every place it appears,
   so adding a style is one row and nothing goes stale.
6. **Questions are shown, not hidden.** Anything the design leaves open
   (missing breakpoint frames, inconsistent values, unknown behaviour) gets a
   `Question` flag on the row it affects, and the same question in
   `HANDOFF.md`.
7. **Motion rows follow one spec format:** Figma source (layer name), Trigger,
   Animates (properties, values, duration, ease), Hooks (`data-*` attributes
   and the module function), Reduced (what reduced motion shows), Open
   (questions). Patterns the design doesn't show are marked **Proposed** and
   approved or dropped by the person.
8. **UI icons come from Phosphor** (the bundled icon font, `pnpm phosphor`
   with the weights used), as `<i class="icon-glyph ph ph-<name>">`. Only
   icons the library doesn't have stay as the design's SVGs (e.g. a custom
   menu mark, timeline dots); the Media page lists both groups. Illustrations
   (service icons, line art) are not UI icons and stay SVG.
9. **Assets are named by what and where,** and the Media page lists every one
   with its size and status (ok / need full size / from client). Figma exports
   are capped at 1x; ask for originals.
10. **The Canvas is the template's** (`/design/canvas`, prototype-only, never
   built in Webflow). Its UI is kit, kept in the project at
   `prototype/vendor/kit`; nothing outside the project folder is read.

## Files (prototype)

| Path | What |
| --- | --- |
| `design/style-guide/index.html`, `components/`, `media/`, `motion/`, `canvas/` | The five pages |
| `partials/sg-top.html` | The shared nav: the site's G | Nav markup with the five page links |
| `src/css/sg-ponta.css` → rename `sg-bespoke.css` in the template | The Sg frame, bound to the site's variables |
| `src/modules/style-guide-nav.ts` | `initStyleGuideNav` (index highlight) + `initSgTabs` (current tab) |
| `src/canvas/`, `design/canvas/`, `vendor/kit/` | The canvas (from wf-template) and the kit source it is built on |
| `src/modules/motion/*` | The motion modules the Motion page runs (core, scroll, timeline, enter, ui) |
| `vite.config.js` › `pages` | All five pages registered |

## Variables like Webflow

The prototype's variables are `prototype/design/variables.json`: the
collections, modes, names, values and aliases Webflow will hold once the
variable batch is built, in the snapshot's format. Webflow's CSS names
come from collection + name (`Colors` + `Brand/Navy` →
`--_colors---brand--navy`). `scripts/gen-variables.mjs` publishes
it to `src/css/variables.css` as Webflow does: Base values on `:root`,
breakpoint modes in `@media` on `:root, body`, and a class that sets a
mode (`modeClasses`: `.section.is-dark` → Dark, `.d1` → H1) redeclaring
that collection on the class. Classes bind variables by those names only;
no raw values a variable holds. Edit at `/design/variables` (the dev
server saves and regenerates; every open page restyles) or in the JSON
(`pnpm variables`). `webflow-snapshot/` stays what Webflow has now, for
`check:drift`.

## In Webflow

Foundations, Components, Media and Motion are built in the `design` folder
like the template's style guide (the Sg classes first, then sections; component
rows are component instances). The Motion page needs the repo bundle that holds
the motion modules. The Canvas stays in the prototype.

## Harvest checklist (for the template maintainer)

- [ ] Strip project names, copy, photos and colours; keep the anatomy and the
      Sg class set.
- [ ] Generalise `sg-ponta.css` to `sg-bespoke.css` (it only reads the
      standard variable names, so it works on any site).
- [ ] Move `canvas.ts`, `initSgTabs` and the motion core (`core.ts`: easing
      tokens, reduced motion, Lenis on GSAP's ticker) into `prototype-starter`.
- [ ] Add a guard to `gen-style-guide.mjs`: refuse to overwrite a page that
      carries `<!-- BESPOKE -->`.
- [ ] Link this file and `motion-rules.md` from the `webflow-style-guide` and
      `webflow-prototype` skills.
