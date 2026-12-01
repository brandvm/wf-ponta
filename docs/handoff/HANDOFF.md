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
| `/` | `prototype/index.html` · Figma 367:2047 (FINAL Home Page) | Home | Built 2026-11-30, awaiting approval. Sections: hero (a preloader intro after the client's final animation, Assets/reference/bridge-animation-final.mp4, timed 1:1 with it: the scene is modelled in 3D in three.js (src/modules/hero-bridge/: the bridge, piers, rock banks, wooded hills and a mirror water with streaked reflections, each a named object), with the camera dolly and depth parallax measured from the video; the motion button pauses it; the PONTA lockup fades in over the bridge, the camera pushes in, the lockup goes to the nav; three.js is a new dependency, to bundle in the repo at the build; plays on every load for now; Andy's note (less detail, more cloud) still open), eras (pinned), the bridge (pinned arc), two models, what we do, partners (CMS), our home, contact. |
| `/about` | `prototype/about/index.html` · Figma 367:2659 (FINAL About Page) | About | Built 2026-12-01, awaiting approval. Sections: hero (cream, leaf shade; the bridge photo in the arch, which opens to full-bleed while the hero is pinned: arch-expand module, the pattern Home's hero used before 2026-12-01), our story (navy; the title holds, sticky, while the photos scroll up over it; photos unveil), partners (Home's section: one section component for both pages), track record (aerial parallax under the fade and fog; $4 billion and 4 count up; Barron's and Forbes press rows), contact (Home's section). Desktop frame only: tablet and phone follow Home. Classes in `new-classes-about.css`. |
| `/contact` | `prototype/contact/index.html` · Figma 367:3037 (FINAL Contact Page) | Contact | Built 2026-12-01, awaiting approval. Sections: hero split in halves (interior photo with grade and the title, unveiling and settling as the frame's "slow zoom"; the contact form on cream: I am… chips, name, email, phone, message, consent, success state), visit us (the client's styled map as a static image with the Ponta pin on the office, and the Contact Card with a heading). Stacks on tablet and phone (map becomes a band above the card). Classes in `new-classes-contact.css`. |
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
| S \| Partners (section) | Home, About | — | the Partners CMS list; bio-cards |
| S \| Contact (section) | Home, About | — | shimmer on the office drawing |
| C \| Contact Card | Home, About, Contact | heading (Contact page only) | — |

## Modules

| Module | `data-*` hooks | What it does |
| --- | --- | --- |
| <name> | `data-…` | |

## Decisions

- <Date> · <decision and why.>

## Open decisions

| Item | Now | Options |
| --- | --- | --- |
| About › Partners "Meet the partners" pill | Links to `#our-team` (its own section; Home's links to /about) | Keep, drop on About, or point elsewhere |
| About › Track record fog | Static (the Figma layer says "drifts away on scroll"; no such pattern on the Motion page yet) | Designer adds a fog pattern to the Motion page, or it stays still |
| About › hero arch | Opens to full-bleed while pinned (the Home hero's former arch-expand pattern; Figma: "expands to full-bleed on scroll") | Keep the pin, or grow in only |
| Contact › map | Static image of the client's styled map (Figma export, 2456 px) | Keep static, or embed a live styled map (Google Maps / Mapbox: a key and a cookie notice) |
| Contact › Hours row | Not a link and no ↗ (Figma shows ↗, but it has nowhere to go) | Confirm |
| Contact › form | Prototype shows the success state locally (form-demo); in Webflow it is a Form Block with name "Contact" | Notification address, error message and consent wording from the client |
| Nav › menu "On this page" | The anchor list is Home's on every page (one partial) | A prop list per page in Webflow: About → Our story, Our team, Track record, Contact; Contact → Visit us |

## Stand-in assets and placeholders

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
