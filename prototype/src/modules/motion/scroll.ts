// Scroll-linked patterns. Native scroll events, read in one rAF; no
// ScrollTrigger. With reduced motion: no parallax, no hiding nav; colour
// shifts and the cue still work but without transitions (CSS).
import { $$, reducedMotion, gsap, lightMotion } from './core';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Gentle parallax. [data-parallax="8"] on the media inside a frame with
// overflow hidden: it drifts up to 8% of its height against the scroll and
// is scaled just enough never to show an edge.
export function initParallax(root: ParentNode = document) {
  if (lightMotion()) return;
  const els = $$('[data-parallax]', root);
  if (!els.length || reducedMotion()) return;
  const live = new Set<HTMLElement>();
  const io = new IntersectionObserver((entries) => entries.forEach((e) => (e.isIntersecting ? live.add(e.target as HTMLElement) : live.delete(e.target as HTMLElement))));
  els.forEach((el) => io.observe(el.parentElement ?? el));
  let queued = false;
  const update = () => {
    queued = false;
    const vh = window.innerHeight;
    els.forEach((el) => {
      const frame = el.parentElement ?? el;
      if (!live.has(frame)) return;
      const r = frame.getBoundingClientRect();
      const amount = Number(el.dataset.parallax) || 8;
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)));
      el.style.transform = `translate3d(0, ${(p * amount).toFixed(3)}%, 0) scale(${1 + (2 * amount) / 100})`;
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
}

// Section colour shift. [data-bg-shift] on a wrapper whose children carry
// data-bg="navy" | "cream" | "white": the wrapper gets the combo class
// is-<value> of the child crossing the middle of the screen, and its
// background and text colour ease there (transition set on the class).
export function initBgShift(root: ParentNode = document) {
  if (lightMotion()) return;
  $$('[data-bg-shift]', root).forEach((wrap) => {
    const parts = $$('[data-bg]', wrap);
    const names = [...new Set(parts.map((p) => `is-${p.dataset.bg}`))];
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      wrap.classList.remove(...names);
      wrap.classList.add(`is-${(e.target as HTMLElement).dataset.bg}`);
    }), { rootMargin: '-50% 0px -50% 0px' });
    parts.forEach((p) => io.observe(p));
  });
}

// Nav hide and show. [data-nav-hide] on G | Nav W: scrolling down past
// twice the nav's height hides it (is-hidden), scrolling up brings it back;
// past 40px it gets is-scrolled (solid pill over light content). Never hides
// while the menu is open.
export function initNavHide() {
  const nav = document.querySelector<HTMLElement>('[data-nav-hide]');
  if (!nav) return;
  let last = window.scrollY;
  let queued = false;
  const update = () => {
    queued = false;
    const y = window.scrollY;
    const delta = y - last;
    nav.classList.toggle('is-scrolled', y > 40);
    if (!reducedMotion() && !lightMotion() && !nav.classList.contains('is-open') && Math.abs(delta) > 6) {
      nav.classList.toggle('is-hidden', delta > 0 && y > nav.offsetHeight * 2);
    }
    if (Math.abs(delta) > 6) last = y;
  };
  window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

// Scroll cue. [data-scroll-cue]: a thin line that draws down on a loop
// (CSS keyframes); it fades out (is-gone) after the first 40px of scroll.
export function initScrollCue() {
  const cues = $$('[data-scroll-cue]');
  if (!cues.length) return;
  const update = () => cues.forEach((c) => c.classList.toggle('is-gone', window.scrollY > 40));
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// Footer parallax (Osmo Supply, "Footer Parallax Effect"). [data-footer-parallax]
// on the footer's wrapper (overflow hidden); [data-footer-parallax-inner] on
// what moves (here the footer and its texture): it starts 25% of its height
// higher and settles as the wrapper's top travels from the bottom of the
// screen to the top; [data-footer-parallax-dark] starts at 50% and fades
// out over the same scroll. ScrollTrigger, as in the resource (the one
// pattern here that uses it). Reduced motion: nothing moves.
export function initFooterParallax() {
  if (reducedMotion() || lightMotion()) return;
  gsap.registerPlugin(ScrollTrigger);
  document.querySelectorAll<HTMLElement>('[data-footer-parallax]').forEach((el) => {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start: 'clamp(top bottom)', end: 'clamp(top top)', scrub: true },
    });
    const inner = el.querySelectorAll('[data-footer-parallax-inner]');
    const dark = el.querySelector('[data-footer-parallax-dark]');
    if (inner.length) tl.from(inner, { yPercent: -25, ease: 'linear' });
    if (dark) tl.from(dark, { opacity: 0.5, ease: 'linear' }, '<');
  });
  // Pinned sections above change the page's height as they lay out (fonts,
  // the hero track): measure again once everything has loaded.
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

