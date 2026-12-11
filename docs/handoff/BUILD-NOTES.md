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
| | | | |

## Changes log

Changes made during the build that differ from the approved design, and
who approved them.

- 2026-12-01 · Button colour variants are a Button variable collection with modes, instead of custom properties on each class (no visual change) · approved by the person in the build session
- 2026-12-01 · Links to About and Contact go to placeholder pages until those pages are built · approved by the person
- 2026-12-11 · About and Contact built in Webflow, replacing the placeholders (staging) · task from the build session
- 2026-12-11 · Contact form: Webflow's own success state, without the prototype's "Send another" button (Webflow has no form reset) · open, for the person to confirm
- 2026-12-11 · Partners on About is its own Collection List, not a shared component (Webflow can't make a section with a bound list a component); S | Contact is a shared component · no visual change
- 2026-12-11 · No load animation in the heroes (About, Contact, style guide pages), Home's intro kept; Contact hero full screen height (photo half on tablet and phone) · the person
- <Date> · <change> · <approved by>

## Redirect map

Every old URL → its closest new page, from the crawl saved in discovery.

| Old URL | New URL | Status |
| --- | --- | --- |
| | | 301 |

## Known issues

### Fix before launch

- <issue> · <owner>

### Fix after launch

- <issue> · <owner>
