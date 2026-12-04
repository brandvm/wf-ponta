// Ponta motion core: GSAP and the shared easing, for the interaction
// modules. Rules: wf-ponta/docs/design-system/motion-rules.md.
// - Modules find elements by data-* hooks, never by class.
// - Visible-at-load elements use gsap.set() + gsap.to(), never gsap.from().
// - prefers-reduced-motion: modules leave the final state and add no scroll
//   effects.
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);
export { gsap };

// Ponta's one curve, cubic-bezier(0.64, 0.05, 0, 1): every transition and
// tween uses it (the template's --ease-bbs).
export const ease = CustomEase.create('ponta', '0.64,0.05,0,1');

export const dur = { fast: 0.4, base: 0.8, slow: 1.4 } as const;

// A page with [data-motion="light"] (Home's /reduced-animation copy) keeps
// the entrances and pinned scenes but drops the background motion (leaf
// shade, photo drift, parallax, tilt, shimmer), the long hero intro and the
// letter and line reveals, which fade up instead.
export const lightMotion = () => !!document.querySelector('[data-motion="light"]');

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Phones (the 767 breakpoint): Home's hero shows from the first paint, with no
// intro and no entrance (the CSS only hides it above 767), so it is fast.
export const heroStill = () => window.matchMedia('(max-width: 767px)').matches;

// Set by the page transition when a page is arrived at behind the panel:
// reveals already in view wait until the panel has gone.
export const arrival = { until: 0 };
export const wait = () => Math.max(0, arrival.until - performance.now()) / 1000;

// Runs fn once per element, the first time it enters the screen. With
// byParent, the parent is watched instead: an element hidden by its own
// clip-path counts as not intersecting, so clip reveals watch their frame.
export function onEnter(els: Element[], fn: (el: HTMLElement) => void, threshold = 0.2, byParent = false) {
  if (!els.length) return;
  const of = new Map<Element, HTMLElement[]>();
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    (of.get(e.target) ?? []).forEach(fn);
  }), { threshold, rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => {
    const watched = byParent && el.parentElement ? el.parentElement : el;
    of.set(watched, [...(of.get(watched) ?? []), el as HTMLElement]);
    io.observe(watched);
  });
}

// Like $$, but includes root itself when it matches (a replayed demo whose
// outer element carries the hook).
export const within = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  [...(root instanceof Element && root.matches(sel) ? [root as unknown as T] : []), ...Array.from(root.querySelectorAll<T>(sel))];

export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

// [data-scroll-to="#id" | "top"]: a smooth jump (instant with reduced motion).
export function initScrollTo() {
  $$('[data-scroll-to]').forEach((el) =>
    el.addEventListener('click', (e) => {
      const value = el.dataset.scrollTo ?? '';
      const target = value === 'top' ? 0 : document.querySelector<HTMLElement>(value);
      if (target === null) return;
      e.preventDefault();
      const top = target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' });
    }),
  );
}
