// Entry point. Keep this file a manifest: one run() call per module.
// Feature code lives in src/modules/<name>.ts and exports an init
// function that no-ops when its selector is absent from the page.
import { initAriaRoles } from './modules/aria-roles';
import { initPlaceholders } from './modules/placeholders';
import { initUniqueFormIds } from './modules/unique-form-ids';
// Ponta, ported from prototype/src/modules (the prototype is the reference;
// change a module there first). Motion rules: docs/design-system/motion-rules.md.
import { initNavMenu } from './modules/nav-menu';
import { initLeafShade } from './modules/leaf-shade';
import { initScrollTo } from './modules/motion/core';
import { initChipGroups, initBioCards } from './modules/motion/ui';
import { initPageTransition } from './modules/motion/transition';
import { initLineReveal, initCharReveal, initFadeUp, initUnveil, initCounters, initBlurIn, initRise, initGrow, initLineCard } from './modules/motion/reveal';
import { initParallax, initBgShift, initNavHide, initScrollCue, initFooterParallax } from './modules/motion/scroll';
import { initMenuMotion, initEra, initMarquee, initHoverDir, initFormDemo, initTilt, initExpand, initIconDraw, initShimmer, initVideoToggle } from './modules/motion/components';
import { initArc, initArchExpand, initEraScroll, initHeroScene } from './modules/motion/sections';
import { initCloudVeil } from './modules/cloud-veil';
import { initHeroBridgeLoader } from './modules/hero-bridge-loader';

// Each module runs in isolation: one that throws is logged and skipped,
// and every module after it still initializes.
function run(name: string, init: () => void) {
  try {
    init();
  } catch (error) {
    console.error(`[wfc] ${name} failed to initialize`, error);
  }
}

function boot() {
  // Release the pre-paint scroll lock set by loader.html first, before any
  // module measures the page — smooth-scroll libraries such as Lenis read
  // the scroll height at init and get ~0 while body is still locked. The
  // head snippet also has a fallback timeout.
  document.documentElement.classList.remove('is-loading');

  // Starter fixes for markup Webflow publishes (conventions.md §9–11).
  run('aria-roles', initAriaRoles);
  run('placeholders', initPlaceholders);
  run('unique-form-ids', initUniqueFormIds);

  // Ponta. Same order as the prototype's main.ts.
  run('year', () => document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear()))));
  run('nav-menu', initNavMenu);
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
  run('cloud-veil', () => initCloudVeil());
  // three.js on Home only: a separate chunk (dist/hero-bridge.js).
  run('hero-bridge', initHeroBridgeLoader);
  run('hero-scene', initHeroScene);
  run('era-scroll', initEraScroll);
  run('scroll-to', initScrollTo);
  run('chip-groups', initChipGroups);
  run('bio-cards', initBioCards);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
