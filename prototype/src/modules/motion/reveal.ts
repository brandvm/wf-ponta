// Entrances: things that appear once, the first time they enter the screen.
// Each init takes a root so a demo can be replayed (style guide › Replay).
// Visible-at-load elements: gsap.set() then gsap.to(), never gsap.from().
// With reduced motion nothing is hidden and nothing moves.
import { gsap, ease, $$, within as all, reducedMotion, onEnter, wait, heroStill, lightMotion } from './core';

// Heroes don't animate on load (the person's call, 2026-12-11: the page
// transition is the entrance), except Home's, whose intro is a preloader: a
// hero is the page's #top section; Home's holds [data-hero-content].
const inPlainHero = (el: HTMLElement) => {
  const hero = el.closest('#top');
  return !!hero && !hero.querySelector('[data-hero-content]');
};
const within = (sel: string, root: ParentNode = document) =>
  all(sel, root).filter((el) => !(el.closest('[data-hero-content]') && heroStill()) && !inPlainHero(el));

// Headline line reveal. [data-reveal="lines"] on a heading whose lines are
// written in the markup, each a .line-mask holding a [data-line] span (so
// the text stays editable in the Designer; never split by script). Lines
// rise from behind their mask one after another.
export function initLineReveal(root: ParentNode = document) {
  const els = within('[data-reveal="lines"]', root);
  if (!els.length || reducedMotion()) return;
  if (lightMotion()) return fadeInstead(els);
  els.forEach((el) => gsap.set($$('[data-line]', el), { yPercent: 110 }));
  onEnter(els, (el) => gsap.to($$('[data-line]', el), { yPercent: 0, duration: 1.2, ease, stagger: 0.09, delay: wait() }), 0.3);
}

// Letter reveal. [data-reveal="chars"] on a heading of plain text: each
// letter rises from behind its word's lower edge, one after another. The
// stagger is a fixed amount spread across all the letters (0.3s), so a long
// title takes the same 1.2s as a short one, the same as a line reveal.
// The split happens here, in the browser, so the Designer keeps plain,
// editable text; the heading keeps its words for screen readers
// (aria-label) and the letters are hidden from them. data-reveal-delay
// (seconds) holds it back, e.g. behind a hero eyebrow.
export function initCharReveal(root: ParentNode = document) {
  const els = within('[data-reveal="chars"]', root);
  if (!els.length || reducedMotion()) return;
  if (lightMotion()) return fadeInstead(els);
  els.forEach((el) => {
    if (el.dataset.split) return;
    const text = el.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    el.setAttribute('aria-label', text);
    el.textContent = '';
    text.split(' ').forEach((word, i) => {
      if (i) el.append(' ');
      const w = document.createElement('span');
      w.className = 'char-word';
      w.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const c = document.createElement('span');
        c.className = 'char';
        c.dataset.char = '';
        c.textContent = ch;
        w.append(c);
      }
      el.append(w);
    });
    el.dataset.split = 'true';
    gsap.set($$('[data-char]', el), { yPercent: 110 });
  });
  onEnter(els, (el) => gsap.to($$('[data-char]', el), { yPercent: 0, duration: 0.9, ease, stagger: { amount: 0.3 }, delay: wait() + (Number(el.dataset.revealDelay) || 0) }), 0.3);
}

// Light motion: headlines are simply there (the hero's fades with the hero).
function fadeInstead(_els: HTMLElement[]) { /* nothing moves */ }

// Light motion: a plain, quick fade, nothing rises, blurs or follows another.
function plainFade(els: HTMLElement[]) {
  els.forEach((el) => gsap.set(el, { autoAlpha: 0 }));
  onEnter(els, (el) => gsap.to(el, { autoAlpha: 1, duration: 0.5, ease: 'power1.out', delay: wait() }), 0.2);
}

// Fade-up. [data-reveal="up"]: the element rises 16px and fades in.
// [data-reveal="stagger"]: its children do, one after another.
export function initFadeUp(root: ParentNode = document) {
  if (reducedMotion()) return;
  const singles = within('[data-reveal="up"]', root);
  const groups = within('[data-reveal="stagger"]', root);
  if (lightMotion()) return plainFade([...singles, ...groups]);
  singles.forEach((el) => gsap.set(el, { autoAlpha: 0, y: 16 }));
  groups.forEach((g) => gsap.set(g.children, { autoAlpha: 0, y: 16 }));
  onEnter(singles, (el) => gsap.to(el, { autoAlpha: 1, y: 0, duration: 1, ease, delay: wait() }));
  onEnter(groups, (g) => gsap.to(g.children, { autoAlpha: 1, y: 0, duration: 1, ease, stagger: 0.08, delay: wait() }));
}

// Image unveil. [data-reveal="unveil"] on the frame (overflow hidden), with
// the image inside as [data-unveil-media]: the frame opens bottom to top
// while the image settles from 1.08 to 1.
export function initUnveil(root: ParentNode = document) {
  const els = within('[data-reveal="unveil"]', root);
  if (!els.length || reducedMotion()) return;
  if (lightMotion()) return plainFade(els);
  els.forEach((el) => {
    gsap.set(el, { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set($$('[data-unveil-media]', el), { scale: 1.08 });
  });
  onEnter(els, (el) => {
    gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease, delay: wait() });
    gsap.to($$('[data-unveil-media]', el), { scale: 1, duration: 1.8, ease, delay: wait() });
  }, 0.25, true);
}

// Soft focus. [data-reveal="blur"]: the element sharpens out of a 12px blur
// while it fades in (hero headlines and their intro). [data-reveal-delay]
// (seconds) staggers siblings by hand.
export function initBlurIn(root: ParentNode = document) {
  const els = within('[data-reveal="blur"]', root);
  if (!els.length || reducedMotion()) return;
  if (lightMotion()) return plainFade(els.filter((el) => !el.closest('[data-hero-content]')));
  els.forEach((el) => gsap.set(el, { autoAlpha: 0, filter: 'blur(12px)', y: 8 }));
  onEnter(els, (el) => gsap.to(el, { autoAlpha: 1, filter: 'blur(0px)', y: 0, duration: 1.4, ease, delay: wait() + (Number(el.dataset.revealDelay) || 0), clearProps: 'filter' }));
}

// Rise. [data-reveal="rise"]: the element rises a third of its height into
// place from behind the section's lower edge (the hero arch).
export function initRise(root: ParentNode = document) {
  const els = within('[data-reveal="rise"]', root);
  if (!els.length || reducedMotion()) return;
  els.forEach((el) => gsap.set(el, { yPercent: 35, autoAlpha: 0 }));
  onEnter(els, (el) => gsap.to(el, { yPercent: 0, autoAlpha: 1, duration: 1.8, ease, delay: wait() + (Number(el.dataset.revealDelay) || 0) }), 0);
}

// Grow. [data-reveal="grow"] on an arch, with the image inside as
// [data-grow-media]: the arch grows from a small arch at the middle of its
// base to its full size, like a dome rising, while the image settles from
// 1.12 to 1. The clip is an ellipse centred on the middle of the base
// (rx 50% × ry 100% is exactly the arch's own shape), so every frame is an
// arch, only smaller. It is driven by one number (the share of full size) and
// written as a whole string each frame: tweening clip-path strings directly
// pairs the wrong values when the browser shortens one of them, and the
// shape lurched sideways. html.is-loading holds the small arch in CSS until
// this runs, so the first paint never shows the full photo.
const archClip = (s: number) => `ellipse(${(50 * s).toFixed(3)}% ${(100 * s).toFixed(3)}% at 50% 100%)`;
export function initGrow(root: ParentNode = document) {
  const els = within('[data-reveal="grow"]', root);
  if (!els.length || reducedMotion()) return;
  const START = 0.2;
  els.forEach((el) => {
    el.style.clipPath = archClip(START);
    gsap.set($$('[data-grow-media]', el), { scale: 1.12, transformOrigin: '50% 100%' });
  });
  onEnter(els, (el) => {
    const delay = wait() + (Number(el.dataset.revealDelay) || 0);
    const p = { s: START };
    gsap.to(p, { s: 1, duration: 2, ease, delay, onUpdate: () => { el.style.clipPath = archClip(p.s); }, onComplete: () => { el.style.clipPath = ''; } });
    gsap.to($$('[data-grow-media]', el), { scale: 1, duration: 2.4, ease, delay });
  }, 0.1, true);
}

// Line to card. [data-reveal="line-card"]: the card first draws as a thin
// line along its lower edge, left to right, then rises from it into the
// full card; its content fades up after.
export function initLineCard(root: ParentNode = document) {
  const els = within('[data-reveal="line-card"]', root);
  if (!els.length || reducedMotion()) return;
  els.forEach((el) => { gsap.set(el, { clipPath: 'inset(calc(100% - 2px) 100% 0% 0%)' }); gsap.set(el.children, { autoAlpha: 0, y: 12 }); });
  onEnter(els, (el) => gsap.timeline({ delay: wait() })
    .to(el, { clipPath: 'inset(calc(100% - 2px) 0% 0% 0%)', duration: 0.9, ease })
    .to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease }, '-=0.1')
    .to(el.children, { autoAlpha: 1, y: 0, duration: 0.9, ease, stagger: 0.08 }, '-=0.5'), 0.4, true);
}

// Stat counter. [data-count] on the figure: the final text stays in the
// HTML ("$4 billion"); just before counting the number in it is set to 0,
// then counts up once. Prefix, suffix and decimals are kept; screen readers
// get the final text from aria-label.
export function initCounters(root: ParentNode = document) {
  const els = within('[data-count]', root);
  if (!els.length || reducedMotion()) return;
  onEnter(els, (el) => {
    const text = el.textContent ?? '';
    const m = text.match(/\d[\d,]*(\.\d+)?/);
    if (!m || m.index === undefined) return;
    const end = Number(m[0].replace(/,/g, ''));
    const decimals = m[1] ? m[1].length - 1 : 0;
    const comma = m[0].includes(',');
    const before = text.slice(0, m.index);
    const after = text.slice(m.index + m[0].length);
    el.setAttribute('aria-label', text.trim());
    const n = { v: 0 };
    const show = () => {
      const v = comma ? n.v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : n.v.toFixed(decimals);
      el.textContent = before + v + after;
    };
    show();
    gsap.to(n, { v: end, duration: 1.8, ease, delay: wait(), onUpdate: show, onComplete: () => { el.textContent = text; } });
  }, 0.5);
}
