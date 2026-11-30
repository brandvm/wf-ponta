// Motion page helpers (style guide only; nothing here goes to Webflow).
import { initLineReveal, initCharReveal, initFadeUp, initUnveil, initCounters, initBlurIn, initRise, initGrow, initLineCard } from './motion/reveal';
import { initParallax } from './motion/scroll';
import { initHoverDir, initTilt } from './motion/components';
import { initLeafShade } from './leaf-shade';

// Stage: a page shown whole inside the column. [data-sg-stage] holds an
// <iframe> laid out at the desktop frame (1440 × 810) and scaled to the
// column's width, so the demo is the real layout at any screen size.
// The page loads (data-src) only near the screen and unloads when far, so
// the stages' shaders never add up past the browser's WebGL limit.
export function initSgStages() {
  document.querySelectorAll<HTMLElement>('[data-sg-stage]').forEach((stage) => {
    const fit = () => stage.style.setProperty('--stage-scale', String(stage.clientWidth / 1440));
    new ResizeObserver(fit).observe(stage);
    fit();
    const frame = stage.querySelector<HTMLIFrameElement>('iframe[data-src]');
    if (!frame) return;
    new IntersectionObserver(([e]) => {
      const src = frame.dataset.src ?? '';
      if (e.isIntersecting && !frame.src.endsWith(src)) frame.src = src;
      if (!e.isIntersecting && frame.src && frame.src !== 'about:blank') frame.src = 'about:blank';
    }, { rootMargin: '150px 0px' }).observe(stage);
  });
}

// Bleed: [data-sg-bleed] spans the full window width from inside the
// content column (full-section demos, placed after their heading).
export function initSgBleed() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-sg-bleed]'));
  if (!els.length) return;
  const fit = () => els.forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    el.style.width = `${document.documentElement.clientWidth}px`;
    el.style.marginLeft = `${-(parent.getBoundingClientRect().left + window.scrollX)}px`;
  });
  window.addEventListener('resize', fit);
  new ResizeObserver(fit).observe(document.body);
  fit();
}

// Replay: [data-replay] buttons swap their demo ([data-replay-target] in
// the same [data-replay-scope]) for a fresh copy and run its entrances.
export function initSgReplay() {
  document.querySelectorAll<HTMLElement>('[data-replay-scope]').forEach((scope) => {
    const target = scope.querySelector<HTMLElement>('[data-replay-target]');
    const btn = scope.querySelector<HTMLButtonElement>('[data-replay]');
    if (!target || !btn) return;
    const pristine = target.cloneNode(true) as HTMLElement;
    let current = target;
    btn.addEventListener('click', () => {
      const fresh = pristine.cloneNode(true) as HTMLElement;
      current.replaceWith(fresh);
      current = fresh;
      [initLeafShade, initParallax, initHoverDir, initTilt, initLineReveal, initCharReveal, initFadeUp, initBlurIn, initRise, initGrow, initUnveil, initLineCard, initCounters].forEach((init) => init(fresh));
    });
  });
}
