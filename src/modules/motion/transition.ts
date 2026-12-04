// Page transition: Osmo "Curved Wipe", kept as Osmo built it (structure,
// data-* hooks, timings, the expo eases on the logo), with two changes:
//   - the site's one curve replaces Osmo's default ease (0.625,0.05,0,1 →
//     0.64,0.05,0,1, near identical);
//   - no Barba: every page is a normal page load, so Webflow interactions,
//     forms and analytics keep working. The leave animation runs on the old
//     page, then the browser loads the next one; the enter animation runs on
//     the new page, which starts covered.
//
// Leaving: a click on a link to another page of the site. The panel rises
// from below to cover the screen while its curved top edge flattens, the
// page drifts up 15dvh, the logo letters rise in; then the next page loads.
// Arriving: the head script has added .is-arriving to <html> before the first
// paint (CSS holds the panel over the page with the logo shown); the panel
// carries on upwards, its curved bottom edge flattening, the letters leave
// upwards and the page rises 25dvh into place. Entrances already in view wait
// for it (arrival).
//
// Head code (before any stylesheet):
//   <script>try{sessionStorage.getItem('ponta-transition')&&document.documentElement.classList.add('is-arriving')}catch(e){}</script>
//
// Markup: [data-transition-wrap] › [data-transition-panel] ›
// [data-transition-panel-top], [data-transition-panel-bottom];
// [data-transition-logo] holding the logo, one <path> per letter, left to
// right. [data-transition-page] on the page wrapper that drifts.
// Skipped for: #anchors on the same page, other sites, new tabs (target,
// modifier keys), downloads, [data-no-transition], reduced motion.
import { gsap, ease, arrival, reducedMotion, lightMotion } from './core';

const KEY = 'ponta-transition';
const START_ENTER = 0.35; // s after the new page boots (Osmo: 1.35 after the leave began)

export function initPageTransition() {
  const wrap = document.querySelector<HTMLElement>('[data-transition-wrap]');
  const html = document.documentElement;
  if (!wrap) { html.classList.remove('is-arriving'); return; }
  const panel = wrap.querySelector<HTMLElement>('[data-transition-panel]');
  const top = wrap.querySelector<HTMLElement>('[data-transition-panel-top]');
  const bottom = wrap.querySelector<HTMLElement>('[data-transition-panel-bottom]');
  const logo = wrap.querySelector<HTMLElement>('[data-transition-logo]');
  const paths = wrap.querySelectorAll('path');
  const page = document.querySelector<HTMLElement>('[data-transition-page]');
  if (!panel || !top || !bottom || !logo) return;
  const store = {
    get: () => { try { return sessionStorage.getItem(KEY); } catch { return null; } },
    set: (v: string | null) => { try { if (v) sessionStorage.setItem(KEY, v); else sessionStorage.removeItem(KEY); } catch { /* storage blocked: no transition */ } },
  };

  // Enter (Osmo runPageEnterAnimation)
  if (store.get()) {
    store.set(null);
    if (reducedMotion()) {
      html.classList.remove('is-arriving');
    } else {
      arrival.until = performance.now() + (START_ENTER + 0.7) * 1000;
      // y: 0 drops the CSS translate the head class used, so only yPercent moves it.
      gsap.set(panel, { autoAlpha: 1, y: 0, yPercent: -100 });
      gsap.set(bottom, { scaleY: 1, height: '20vw' });
      gsap.set(logo, { autoAlpha: 1 });
      gsap.set(paths, { yPercent: 0 });
      html.classList.remove('is-arriving');
      const tl = gsap.timeline({ defaults: { ease } });
      tl.add('startEnter', START_ENTER);
      tl.fromTo(panel, { yPercent: -100 }, { yPercent: -200, duration: 1, overwrite: 'auto', immediateRender: false, onComplete: () => { gsap.set(panel, { autoAlpha: 0 }); } }, 'startEnter');
      tl.fromTo(bottom, { scaleY: 1 }, { scaleY: 0, duration: 1 }, '<');
      tl.to(paths, { yPercent: -130, duration: 1.2, ease: 'expo.inOut', stagger: { amount: -0.06 } }, 'startEnter-=0.4');
      tl.set(logo, { autoAlpha: 0 });
      // Not when opened at a #section: the browser measures it while the page
      // is 25dvh low, and lands that much too far down.
      if (page && !location.hash) tl.from(page, { y: '25dvh', duration: 1, clearProps: 'transform' }, 'startEnter');
    }
  }
  html.classList.remove('is-arriving');

  // Back/forward cache: the page comes back as it was left (covered).
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    gsap.set(panel, { autoAlpha: 0, yPercent: 0 });
    gsap.set(logo, { autoAlpha: 0 });
    if (page) gsap.set(page, { clearProps: 'transform' });
  });

  // Leave (Osmo runPageLeaveAnimation)
  let leaving = false;
  document.addEventListener('click', (e) => {
    if (leaving || reducedMotion() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download') || a.closest('[data-no-transition]')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page (anchors)
    // Light motion: no panel to or from /reduced-animation, a plain page load.
    if (lightMotion() || url.pathname.replace(/\/$/, '') === '/reduced-animation') return;
    e.preventDefault();
    leaving = true;
    store.set('1');
    const tl = gsap.timeline({ defaults: { ease }, onComplete: () => { location.href = url.href; } });
    tl.set(panel, { autoAlpha: 1 }, 0);
    tl.set(top, { scaleY: 0, height: '15vw' }, 0);
    tl.set(bottom, { scaleY: 1, height: '20vw' }, 0);
    tl.set(logo, { autoAlpha: 1 });
    tl.set(paths, { yPercent: 105 });
    tl.fromTo(panel, { yPercent: 0 }, { yPercent: -100, duration: 1 }, 0);
    tl.fromTo(top, { scaleY: 0 }, { scaleY: 1, duration: 1 }, '<');
    tl.fromTo(paths, { yPercent: 105 }, { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: { amount: 0.06 } }, '<+=0.4');
    if (page) tl.fromTo(page, { y: '0vh' }, { y: '-15dvh', duration: 1 }, 0);
  });
}
