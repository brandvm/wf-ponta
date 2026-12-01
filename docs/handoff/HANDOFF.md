# Ponta — design handoff → Webflow build

The brief every build session starts from. Written when the design is
approved (by the designer, or at the end of the prototype phase) and kept
current during the build. Agents read it after `AGENTS.md` and `GOTCHAS.md`.

## Read first

1. `AGENTS.md`, `GOTCHAS.md`, and the skill's `conventions.md`.
2. This file, then `MANUAL-TODO.md` and `BUILD-NOTES.md` in this folder;
   after the build handoff, `REVIEW.md` (feedback rounds until launch) and
   `SEO-PLAN.md`.
3. The approved design: <prototype folder and its URL>, built from <Figma file link>.

## Status

<Date> — <what is approved, what is built, what is next.>

## Ground rules for this project

- <Who gives the go-ahead for Webflow writes, and how.>
- <Anything that differs from conventions.md, agreed with the designer.>
- <Which repo or folders are read-only, if any.>

## Pages

| URL | Design source | Webflow page | Notes |
| --- | --- | --- | --- |
| `/` | `prototype/index.html` · Figma 367:2047 (FINAL Home Page) | Home | Built 2026-11-30, awaiting approval. Sections: hero (a preloader intro after the client's reference, Assets/reference/: timed 1:1 with the video, assets remade: the Ponta bridge drawing (public/images/brand/ponta-bridge.svg, designed as a two-hinged trussed arch by scripts/bridge-blueprint.py, with glinting water and an SVG ripple), inline so the motion button pauses it, WebGL mist that clears and then drifts thin left to right; the PONTA lockup fades in over the bridge, the camera pushes in, the lockup goes to the nav; plays on every load for now; Andy's note (less detail, more cloud) still open), eras (pinned), the bridge (pinned arc), two models, what we do, partners (CMS), our home, contact. |
| `/<page>` | | | |
| `/<collection>/<item>` | | <Collection> template | CMS template |
| `/design/style-guide` | | Style guide (folder `design`) | first page built; excluded from search |
| `/design/media` | | Media (folder `design`) | only when a page plays a video; excluded from search |

Breakpoints: 991 (tablet), 767 (mobile landscape), 479 (mobile). Checked at
<widths>.

## Variables and classes

- Variable changes, as old → new, grouped for approval: <file or list>.
- New classes, with what each is for: <CLASSES.md or list>.
- Approval state: <approved / pending, by whom, when>.

## CMS

| Collection | Fields | Used on |
| --- | --- | --- |
| <Name> | <field (type)…> | <pages, lists, limits and sort> |

## Components to make

| Component | Used on | Props | Behaviour inside |
| --- | --- | --- | --- |
| Nav | every page | — | <modules> |
| Footer | every page | — | — |
| <Name> | | | |

## Modules

| Module | `data-*` hooks | What it does |
| --- | --- | --- |
| <name> | `data-…` | |

## Decisions

- <Date> · <decision and why.>

## Open decisions

| Item | Now | Options |
| --- | --- | --- |
| | | |

## Stand-in assets and placeholders

- Home: hero intro line; eras 2–4 subtitle/copy, eras 3–4 titles and the era 4 photo (stand-in: contact interior); "Your Partnership Units" supporting line; partner names, positions, bios and headshots; Our home headline, copy and the building render; contact intro line. All marked [TBC] on the page. Owner: client.
- Home: the facade photo exports at 1024 px wide (soft on large screens): a larger original is needed.
- Home: "Get directions" and the office row open a Google Maps search for 300 Garfield Ave. Suite 200: confirm the link.

## Video list

| Video | Where | Source | Delivered as |
| --- | --- | --- | --- |
| Hero, steel bridge over the river (15 s loop, no audio) | Style guide › Media and Motion demos (no longer on Home since 2026-12-01: the hero is now the line bridge and cloud) | Client, `Assets/video/hero-video-original.mp4` (4K) | `prototype/public/videos/hero-bridge.mp4` (1920, H.264, 4.7 MB, muted loop) + first-frame poster `hero-bridge-poster.webp` |
