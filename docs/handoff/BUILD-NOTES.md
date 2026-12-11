# Build notes

What the build handoff needs (see the skill's `checklists.md` › Build
handoff). Kept current during the build, not written at the end. No
credentials here: name the vault entry instead.

## CMS notes

How to edit what: each collection and its fields, which sections are
conditional on which field, and each component's props.

| Collection / component | How to edit | Notes |
| --- | --- | --- |
| Partners (`partners`, id `6b0f4b7551baf4515be320a3`) | CMS › Partners: Name, Position, Bio, Headshot. One item per partner; the Home › Our team list shows every published item. | Sorted by Name (A–Z) on Home since 2026-12-02: to choose the order, change the list's sort, or add a number field. Created 2026-12-01 with 4 placeholders (published on staging 2026-12-02) (`partner-1` … `partner-4`, copy marked [TBC], no headshots). Replace with the client's partners, then publish the items. Order: decide at the Home build (curated list, or a sort field). |
| | | |

## Integrations

| Service | What it does | Where it's configured | Vault entry |
| --- | --- | --- | --- |
| OpenFreeMap (tiles.openfreemap.org) | Map tiles, fonts and the base style for the live map on Contact (MapLibre GL, bundled as dist/contact-map.js). No key, no account, no cookies; OpenStreetMap attribution must stay visible | `STYLE` in src/modules/contact-map-mount.ts | none needed |

## Changes log

Changes made during the build that differ from the approved design, and
who approved them.

- 2026-12-01 · Button colour variants are a Button variable collection with modes, instead of custom properties on each class (no visual change) · approved by the person in the build session
- 2026-12-01 · Links to About and Contact go to placeholder pages until those pages are built · approved by the person
- 2026-12-11 · About and Contact built in Webflow, replacing the placeholders (staging) · task from the build session
- 2026-12-11 · Contact form: Webflow's own success state, without the prototype's "Send another" button (Webflow has no form reset) · open, for the person to confirm
- 2026-12-11 · Partners on About is its own Collection List, not a shared component (Webflow can't make a section with a bound list a component); S | Contact is a shared component · no visual change
- 2026-12-11 · No load animation in the heroes (About, Contact, style guide pages), Home's intro kept; Contact hero full screen height (photo half on tablet and phone) · the person
- 2026-12-11 · Contact › Visit us: a live, draggable map (MapLibre + OpenFreeMap, recoloured to the styled map's navy) over the static image, which stays as the first paint and without a graphics chip; Ctrl/Cmd + scroll zooms, the wheel scrolls the page. No POI icons or road shields, unlike the Figma map · the person ("Styled map, no key")
- <Date> · <change> · <approved by>

## Redirect map

Every old URL → its closest new page, from the crawl saved in discovery.

| Old URL | New URL | Status |
| --- | --- | --- |
| | | 301 |

## Known issues

### Fix before launch

- Placeholder links with no destination yet (link check 2026-12-11): **Client Login** (`#client-login`: nav menu, footer, Contact card, S | Contact), **Form CRS** (`#form-crs`: nav, menu, footer; the nav and footer had `/form-crs`, a 404, changed to `#form-crs` on 2026-12-11) and **Form ADV** (`#form-adv`: menu, footer, About's "View our Form ADV"). Real addresses from the client (the portal login; the Form CRS and Form ADV PDFs or their SEC pages) · client
- No privacy policy page or link (the footer has none; the contact form's consent text names it) · client
- /design/motion › "Open the stage full size" links to /design/motion/stage, which exists only in the prototype · claude
- About at 667×375 (a phone on its side): in-page links ("Our story", "Contact") stop 60–290 px off their section, in the prototype too, and by a different amount each run; the other widths land exactly · claude
- <issue> · <owner>

### Fix after launch

- <issue> · <owner>
