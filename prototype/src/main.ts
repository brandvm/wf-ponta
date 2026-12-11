// Prototype entry. Mirrors the repo's src/index.ts: a manifest of run()
// calls, one module per file in src/modules/, each a no-op when its markup
// is absent, so modules move into the Webflow repo unchanged. Modules find
// their elements by data-* attributes, never by class.

import { initStyleGuideNav, initSgTabs, initSgTools } from './modules/style-guide-nav';
import { initNavMenu } from './modules/nav-menu';
import { initLeafShade } from './modules/leaf-shade';
import { initGridOverlay } from './modules/grid-overlay';
import { initScrollTo } from './modules/motion/core';
import { initChipGroups, initBioCards } from './modules/motion/ui';
import { initPageTransition } from './modules/motion/transition';
import { initLineReveal, initCharReveal, initFadeUp, initUnveil, initCounters, initBlurIn, initRise, initGrow, initLineCard } from './modules/motion/reveal';
import { initParallax, initBgShift, initNavHide, initScrollCue, initFooterParallax } from './modules/motion/scroll';
import { initMenuMotion, initEra, initMarquee, initHoverDir, initFormDemo, initTilt, initExpand, initIconDraw, initShimmer, initVideoToggle } from './modules/motion/components';
import { initArc, initArchExpand, initEraScroll } from './modules/motion/sections';
import { initHeroIntro } from './modules/hero-intro';
import { initContactMap } from './modules/contact-map';
import { initSgStages, initSgBleed, initSgReplay } from './modules/style-guide-motion';

function run(name: string, init: () => void) {
  try {
    init();
  } catch (error) {
    console.error(`[prototype] ${name} failed to initialize`, error);
  }
}

function boot() {
  document.documentElement.classList.remove('is-loading');
  if (document.querySelector('[data-motion="light"]')) document.documentElement.classList.add('is-motion-light');
  run('year', () => document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear()))));
  run('grid-overlay', initGridOverlay);
  run('style-guide-nav', initStyleGuideNav);
  run('sg-tabs', initSgTabs);
  run('sg-tools', initSgTools);
  run('sg-stages', initSgStages);
  run('sg-bleed', initSgBleed);
  run('sg-replay', initSgReplay);
  run('nav-menu', initNavMenu);
  // Interactions (wf-ponta/docs/design-system/motion-rules.md)
  // Page transition first: it tells the reveals to wait for the panel.
  run('page-transition', initPageTransition);
  run('leaf-shade', initLeafShade);
  run('line-reveal', () => initLineReveal());
  run('char-reveal', () => initCharReveal());
  run('fade-up', () => initFadeUp());
  run('blur-in', () => initBlurIn());
  run('rise', () => initRise());
  run('grow', () => initGrow());
  run('unveil', () => initUnveil());
  run('line-card', () => initLineCard());
  run('counters', () => initCounters());
  run('parallax', () => initParallax());
  run('bg-shift', () => initBgShift());
  run('nav-hide', initNavHide);
  run('scroll-cue', initScrollCue);
  run('footer-parallax', initFooterParallax);
  run('menu-motion', initMenuMotion);
  run('era', initEra);
  run('marquee', initMarquee);
  run('hover-dir', initHoverDir);
  run('form-demo', initFormDemo);
  run('tilt', initTilt);
  run('expand', initExpand);
  run('icon-draw', () => initIconDraw());
  run('shimmer', initShimmer);
  run('video-toggle', initVideoToggle);
  run('arc', initArc);
  run('arch-expand', initArchExpand);
  run('hero-intro', initHeroIntro);
  run('era-scroll', initEraScroll);
  run('scroll-to', initScrollTo);
  run('chip-groups', initChipGroups);
  run('bio-cards', initBioCards);
  run('contact-map', initContactMap);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
