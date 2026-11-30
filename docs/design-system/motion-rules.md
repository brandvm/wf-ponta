# Motion rules

> **Harvest status:** generic, ready for wf-template
> (`.claude/skills/webflow-build/lessons/motion.md` or a `motion.md` beside
> `media.md`). Project-specific values (the easing set, the pattern list)
> live on the prototype's Motion page, not here.

These rules apply to every animation and interaction on a wf-template site.
The prototype's **Motion page** (`/design/style-guide/motion`) is the
catalogue; this file is the law the catalogue follows.

## Before you animate

1. **Look at the Motion page first.** If a pattern exists, use it with its
   hook; don't write a second version of the same effect.
2. **A new pattern goes on the Motion page before it goes on a page:** a live
   demo, the spec (Figma source, Trigger, Animates, Hooks, Reduced, Open) and,
   if the design doesn't show it, the **Proposed** flag until the person
   approves it.
3. **Name the source.** Figma layer names often carry the motion ("expands to
   full-bleed on scroll", "scale 1.15→1"); quote them in the spec.

## Building

- **Hooks, not classes.** Modules find elements by `data-*` attributes
  (`[data-parallax="12"]`), never by class names, so the Designer can rename
  classes freely. Options are the attribute's value.
- **One module per pattern family**, a no-op when its markup is absent, one
  `run()` line in the manifest. Modules move from the prototype to the repo
  unchanged.
- **Visible at load → `gsap.set()` + `gsap.to()`,** never `gsap.from()` (the
  first paint must already be the start state, or it flickers).
- **Scroll effects are scrubbed with ease `none`;** the scroll sets the pace.
  Entrances run once.
- **Animate transform and opacity only** (and `clip-path`, `border-radius`,
  `max-width` for the few reveal effects that need them, scrubbed).
- **One easing curve per site** where the design allows it: the same
  `cubic-bezier()` in every CSS transition (Designer: Transitions › Custom)
  and in GSAP through `CustomEase.create()`; only durations differ. List
  it at the top of the Motion page.
- **Smooth scroll is optional.** If a site uses one (Lenis), it runs on
  GSAP's ticker with `lenis.on('scroll', ScrollTrigger.update)` and
  `lagSmoothing(0)`, and a page can opt out with `<html data-no-smooth>`.
- **Shader backgrounds** (WebGL on a `<canvas>` the module adds to an empty
  hook element): the texture is an HD image whose URL is the hook's value;
  colours come from custom properties on a Designer class, so a combo class
  recolours it; draw at `devicePixelRatio` up to 2; pause off screen and
  in a background tab; one still frame with reduced motion; without WebGL
  the section's own background shows. Low-contrast textures hide movement:
  judge the motion at the real opacity, not at full contrast.
- **Refresh ScrollTrigger on `load`** (fonts and images change heights).
- **Pinned sections** pin an inner stage, not the section; the scroll length
  is a multiple of `innerHeight`, and they snap to their steps. With page
  transitions, kill and rebuild them on leave/enter.
- **Never put `transform`, `filter` or `backdrop-filter` on a parent of
  `position: fixed` children** (it breaks fixed positioning and pins).
- **Text split for line reveals is written in the markup** (a mask span per
  line), never split by script, so the text stays editable in the Designer.
- **Counters** keep the final text in the HTML; the script resets it to 0 just
  before counting, so no-JS and screen readers get the real figure.
- **Clip reveals watch their parent.** An element hidden by its own
  `clip-path` (an unveil from `inset(100% 0 0 0)`) never counts as
  intersecting, so an IntersectionObserver on it never fires. Observe the
  frame's parent and reveal every clipped child of it.
- **Huge type gets its own wrapper.** Padding or gaps in em on an element
  with a display-size font scale with that font (a 17em wordmark turned 40px
  of padding into 1,450px). Put the spacing on a wrapper at the normal size.
- **Page transitions without a router:** a fixed panel covers the page on
  leaving, then the next page loads normally and the panel lifts away. A
  one-line head script adds a class to `<html>` before the first paint when
  arriving, so the page never flashes. Webflow interactions, forms and
  analytics keep working because every page is a real page load. Entrances
  already in view wait until the panel has gone.
- **WebGL contexts are limited** (about 16 per page, iframes included).
  Pages showing many shaders (a style guide with embedded stages) load their
  iframes only near the screen and unload them when far.
- **Continuous follows and loops are the exception to the one curve:** a
  marquee is linear (an eased loop pulses), a cursor follow uses a soft
  ease-out (power2.out); returning to rest uses the site curve again.

## Accessibility

- **`prefers-reduced-motion: reduce`:** no smooth scroll, no scrub, no pin,
  no ambient loops; every element shows its final state. CSS transitions are
  switched off in the same media query.
- **Interactive state is announced:** toggles set `aria-pressed` or
  `aria-expanded`, steppers set `aria-current`.
- **Nothing important only on hover;** touch devices get the content without
  it.
- **Ambient motion (loops) is transform-only and stops off-screen;** drop it
  if it costs frames on a mid-range phone.

## Checking

- Run the page's motion after a direct load **and** after arriving by page
  transition.
- `pnpm wf:film` after touching anything visible at load (healthy: hidden → 0 →
  rising, no full-opacity frame before the animation).
- Check reduced motion (DevTools › Rendering › Emulate prefers-reduced-motion).
- A hidden or background browser tab runs at about one frame a second, and
  GSAP's lag smoothing then stretches every tween many times over. Judge
  timing in a visible tab; when checking end states in a hidden one, call
  `gsap.ticker.lagSmoothing(0)` from the console first.
