// Motion on components: menu, era timeline, marquee, button direction,
// form feedback, card tilt, column expand. Each finds its elements by
// data-* hooks and is a no-op when they are absent.
import { gsap, ease, $$, within, reducedMotion, onEnter, lightMotion } from './core';

// Menu open. Listens to the nav:toggle event G | Nav W sends (nav-menu.ts):
// the menu's [data-menu-item]s rise in one after another. The panel's fade
// and the icon morph are CSS (is-open).
export function initMenuMotion() {
  const wrap = document.querySelector<HTMLElement>('[data-nav]');
  if (!wrap || reducedMotion() || lightMotion()) return;
  const items = $$('[data-menu-item]', wrap);
  wrap.addEventListener('nav:toggle', (e) => {
    if (!(e as CustomEvent<{ open: boolean }>).detail.open) return;
    gsap.fromTo(items, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.9, ease, stagger: 0.045, delay: 0.12, overwrite: true });
  });
}

// Era timeline. [data-era] holding tabs [data-era-tab] (role=tab, one per
// era, in order), panels [data-era-panel] (stacked in one grid cell) and
// a progress line [data-era-progress]. A new era slides in from the side
// it lies on; the progress grows to its dot. Arrow keys move between tabs.
export function initEra() {
  $$('[data-era]').forEach((era) => {
    const tabs = $$<HTMLButtonElement>('[data-era-tab]', era);
    const panels = $$('[data-era-panel]', era);
    const bar = era.querySelector<HTMLElement>('[data-era-progress]');
    let current = Math.max(0, tabs.findIndex((t) => t.classList.contains('is-active')));
    // The line grows to the active dot; dots it has passed fill (is-past).
    const progress = () => {
      if (bar) bar.style.transform = `scaleY(${tabs.length > 1 ? current / (tabs.length - 1) : 1})`;
      tabs.forEach((t, i) => t.classList.toggle('is-past', i < current));
    };
    panels.forEach((p, i) => { if (i !== current) gsap.set(p, { autoAlpha: 0 }); });
    progress();
    const go = (next: number, focus = false) => {
      if (next === current || next < 0 || next >= tabs.length) return;
      const dir = next > current ? 1 : -1;
      const [out, inn] = [panels[current], panels[next]];
      tabs.forEach((t, i) => { t.classList.toggle('is-active', i === next); t.setAttribute('aria-selected', String(i === next)); t.tabIndex = i === next ? 0 : -1; });
      if (focus) tabs[next].focus();
      current = next;
      progress();
      if (reducedMotion()) { gsap.set(out, { autoAlpha: 0 }); gsap.set(inn, { autoAlpha: 1 }); return; }
      gsap.to(out, { autoAlpha: 0, x: -dir * 24, duration: 0.6, ease, overwrite: true });
      gsap.fromTo(inn, { autoAlpha: 0, x: dir * 48 }, { autoAlpha: 1, x: 0, duration: 1.1, ease, delay: 0.1, overwrite: true });
      gsap.fromTo($$('[data-era-media]', inn), { scale: 1.06 }, { scale: 1, duration: 1.4, ease, delay: 0.1 });
    };
    tabs.forEach((t, i) => {
      t.tabIndex = i === current ? 0 : -1;
      t.addEventListener('click', () => go(i));
      t.addEventListener('keydown', (e) => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (step) { e.preventDefault(); go(current + step, true); }
      });
    });
  });
}

// Marquee. [data-marquee="40"] on the frame (seconds per loop at rest)
// holding one [data-marquee-track]: the track's items are cloned once
// (aria-hidden) so it loops seamlessly. It drifts left at rest; scrolling
// pushes it with inertia (faster while scrolling, coasting back to its rest
// speed) and sets its direction: down → left, up → right. Hovering eases it
// to a stop. Runs only while on screen. Reduced motion: no clone, no
// movement (the items wrap).
export function initMarquee() {
  $$('[data-marquee]').forEach((m) => {
    const track = m.querySelector<HTMLElement>('[data-marquee-track]');
    if (!track || reducedMotion() || track.dataset.cloned) return;
    const originals = Array.from(track.children);
    originals.forEach((c) => {
      const copy = c.cloneNode(true) as HTMLElement;
      copy.setAttribute('aria-hidden', 'true');
      track.appendChild(copy);
    });
    track.dataset.cloned = 'true';
    m.classList.add('is-running');

    let setWidth = track.scrollWidth / 2;
    new ResizeObserver(() => { setWidth = track.scrollWidth / 2; }).observe(track);
    const rest = () => setWidth / (Number(m.dataset.marquee) || 40); // px per second
    let x = 0, v = 0, dir = -1, push = 0, hold = 1, holdTarget = 1, visible = false;
    let lastY = window.scrollY;
    window.addEventListener('scroll', () => {
      const d = window.scrollY - lastY;
      lastY = window.scrollY;
      if (!visible || !d) return;
      dir = d > 0 ? -1 : 1;
      push = Math.min(push + Math.abs(d) * 4, 500); // px/s added by the scroll (subtle)
    }, { passive: true });
    m.addEventListener('pointerenter', () => { holdTarget = 0; });
    m.addEventListener('pointerleave', () => { holdTarget = 1; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(m);

    gsap.ticker.add((_t, deltaMs) => {
      if (!visible || !setWidth) return;
      const dt = Math.min(deltaMs, 64) / 1000;
      push *= Math.exp(-dt * 3); // inertia: the push coasts out
      hold += (holdTarget - hold) * (1 - Math.exp(-dt * 4));
      const target = dir * (rest() + push) * hold;
      v += (target - v) * (1 - Math.exp(-dt * 5)); // turning round eases too
      x += v * dt;
      if (x <= -setWidth) x += setWidth;
      if (x > 0) x -= setWidth;
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    });
  });
}

// Cursor-aware buttons. [data-hover-dir] on a Button 020 (pill, nav or bio
// pill): the hover fill enters from the edge the cursor came in by (top or
// bottom) and leaves by the edge it went out of. Web Animations override the
// CSS transition only while they run; at rest the CSS state holds.
export function initHoverDir(root: ParentNode = document) {
  if (reducedMotion() || lightMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const opts = { duration: 450, easing: 'cubic-bezier(0.64, 0.05, 0, 1)' };
  within('[data-hover-dir]', root).forEach((btn) => {
    const layer = btn.querySelector<HTMLElement>('.button-hover');
    const label = layer?.querySelector<HTMLElement>('.button-label');
    if (!layer || !label) return;
    const side = (e: PointerEvent) => { const r = btn.getBoundingClientRect(); return e.clientY < r.top + r.height / 2 ? -1 : 1; };
    btn.addEventListener('pointerenter', (e) => {
      const s = side(e);
      layer.animate([{ translate: `0 ${s * 101}% 0` }, { translate: '0 0 0' }], { ...opts, delay: 50 });
      label.animate([{ translate: `0 ${s * 25}% 0` }, { translate: '0 0 0' }], { ...opts, delay: 65 });
    });
    btn.addEventListener('pointerleave', (e) => {
      const s = side(e);
      layer.animate([{ translate: '0 0 0' }, { translate: `0 ${s * 101}% 0` }], opts);
    });
  });
}

// Form feedback (demo of the success state). [data-form-demo] on a form
// with a sibling [data-form-done]: submitting fades the form out and the
// message settles in; [data-form-reset] brings the form back. In Webflow
// the same look comes from CSS keyframes on .w-form-done, which webflow.js
// shows after a real submission.
export function initFormDemo() {
  $$<HTMLFormElement>('form[data-form-demo]').forEach((form) => {
    const done = form.parentElement?.querySelector<HTMLElement>('[data-form-done]');
    if (!done) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const show = () => { form.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); if (!reducedMotion()) gsap.fromTo(done.children, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, ease, stagger: 0.08 }); };
      if (reducedMotion()) show(); else gsap.to(form, { autoAlpha: 0, y: -8, duration: 0.5, ease, onComplete: show });
    });
    done.querySelector('[data-form-reset]')?.addEventListener('click', () => {
      done.hidden = true; form.hidden = false; form.reset();
      gsap.fromTo(form, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: reducedMotion() ? 0 : 0.8, ease });
    });
  });
}

// Card tilt. [data-tilt="8"] (degrees): the card leans towards the cursor
// in 3D, lifts slightly, and a soft reflection ([data-tilt-glare], added
// if the card has none) slides across it opposite the lean, as light on a
// glossy card would; everything settles back flat when the cursor leaves.
// Mouse and trackpad only.
export function initTilt(root: ParentNode = document) {
  if (reducedMotion() || lightMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  within('[data-tilt]', root).forEach((card) => {
    const max = Number(card.dataset.tilt) || 8;
    let glare = card.querySelector<HTMLElement>('[data-tilt-glare]');
    if (!glare) {
      glare = document.createElement('div');
      glare.className = 'tilt-glare';
      glare.dataset.tiltGlare = '';
      glare.setAttribute('aria-hidden', 'true');
      card.appendChild(glare);
    }
    const g = glare;
    gsap.set(card, { transformPerspective: 1000 });
    card.addEventListener('pointerenter', () => {
      gsap.to(card, { scale: 1.02, duration: 0.8, ease });
      gsap.to(g, { opacity: 1, duration: 0.6, ease });
    });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(card, { rotationY: x * max * 2, rotationX: -y * max * 2, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
      gsap.to(g, { '--glare-x': `${50 - x * 90}%`, '--glare-y': `${50 - y * 90}%`, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
    });
    card.addEventListener('pointerleave', () => {
      gsap.to(card, { rotationX: 0, rotationY: 0, scale: 1, duration: 1.2, ease, overwrite: 'auto' });
      gsap.to(g, { opacity: 0, duration: 0.8, ease, overwrite: 'auto' });
    });
  });
}

// Column expand. [data-expand-group] holding columns [data-expand], each
// with a toggle [data-expand-toggle] (aria-expanded, aria-controls → its
// [data-expand-more]) and a fill [data-expand-fill]. Opening: a navy circle
// grows from the toggle to cover the column (is-open turns the text cream)
// and the extra content rises in; the column open before closes back into
// its own toggle.
export function initExpand() {
  $$('[data-expand-group]').forEach((group) => {
    const cols = $$('[data-expand]', group);
    const circle = (col: HTMLElement, btn: HTMLElement, open: boolean) => {
      const fill = col.querySelector<HTMLElement>('[data-expand-fill]');
      if (!fill) return;
      const c = fill.getBoundingClientRect(); // the fill may reach past the column (half a gap each side)
      const b = btn.getBoundingClientRect();
      const x = b.left + b.width / 2 - c.left;
      const y = b.top + b.height / 2 - c.top;
      const r = Math.hypot(Math.max(x, c.width - x), Math.max(y, c.height - y));
      const small = `circle(0px at ${x}px ${y}px)`, big = `circle(${r}px at ${x}px ${y}px)`;
      if (reducedMotion()) { gsap.set(fill, { clipPath: open ? big : small }); return; }
      // From wherever it is now, so a click mid-animation turns it round smoothly.
      if (!fill.style.clipPath) gsap.set(fill, { clipPath: small });
      gsap.to(fill, { clipPath: open ? big : small, duration: open ? 1.1 : 0.9, ease, overwrite: true });
    };
    // The detail opens by height (no jump: the title above it glides up) and
    // its lines rise in; closing folds it back before hiding it.
    const reveal = (more: HTMLElement, open: boolean) => {
      if (reducedMotion()) { more.hidden = !open; return; }
      if (open) {
        more.hidden = false;
        gsap.fromTo(more, { height: 0 }, { height: 'auto', duration: 1, ease, overwrite: true, clearProps: 'height' });
        gsap.fromTo(more.children, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.9, ease, stagger: 0.06, delay: 0.3 });
      } else {
        gsap.to(more.children, { autoAlpha: 0, duration: 0.3, ease });
        gsap.to(more, { height: 0, duration: 0.8, ease, overwrite: true, onComplete: () => { more.hidden = true; gsap.set(more, { clearProps: 'height' }); } });
      }
    };
    const set = (col: HTMLElement, open: boolean) => {
      const btn = col.querySelector<HTMLElement>('[data-expand-toggle]');
      const more = col.querySelector<HTMLElement>('[data-expand-more]');
      if (!btn) return;
      if (open === col.classList.contains('is-open')) return;
      col.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      circle(col, btn, open);
      if (more) reveal(more, open);
    };
    cols.forEach((col) => col.querySelector('[data-expand-toggle]')?.addEventListener('click', () => {
      const open = !col.classList.contains('is-open');
      cols.forEach((c) => { if (c !== col) set(c, false); });
      set(col, open);
    }));
  });
}

// Service icons. [data-icon-draw] on an inline <svg> (stroke currentColor,
// so it follows the column's colour): its parts draw or appear in a set
// order the first time it comes into view. Lines with data-draw are drawn
// along their length (pathLength="1"); marks with data-pop grow from
// data-origin ("x y" in the icon's 64 × 64 box, else their own centre);
// data-at is when each starts, in seconds. The hover moves are CSS on the
// icon's groups (.ic-*). Reduced motion: the icon shows as it is.
export function initIconDraw(root: ParentNode = document) {
  const icons = within<SVGSVGElement>('[data-icon-draw]', root);
  if (!icons.length || reducedMotion() || lightMotion()) return;
  icons.forEach((svg) => {
    gsap.set(svg.querySelectorAll('[data-draw]'), { strokeDasharray: 1, strokeDashoffset: 1 });
    svg.querySelectorAll<SVGElement>('[data-pop]').forEach((el) => {
      gsap.set(el, { scale: 0, autoAlpha: 0, ...(el.dataset.origin ? { svgOrigin: el.dataset.origin } : { transformOrigin: '50% 50%' }) });
    });
  });
  onEnter(icons as unknown as HTMLElement[], (svg) => {
    svg.querySelectorAll<SVGElement>('[data-draw]').forEach((el) => gsap.to(el, { strokeDashoffset: 0, duration: 1.3, ease, delay: Number(el.dataset.at) || 0 }));
    svg.querySelectorAll<SVGElement>('[data-pop]').forEach((el) => gsap.to(el, { scale: 1, autoAlpha: 1, duration: 0.9, ease, delay: Number(el.dataset.at) || 0 }));
  }, 0.5);
}

// Shimmer. [data-shimmer] on a drawing with a .shimmer layer inside: the
// glint (CSS keyframes: 2.4 s across, 3.6 s still) runs only while on screen
// (is-shimmering), so it costs nothing off screen. Reduced motion: none.
export function initShimmer() {
  if (reducedMotion() || lightMotion()) return;
  $$('[data-shimmer]').forEach((el) => {
    new IntersectionObserver(([e]) => el.classList.toggle('is-shimmering', e.isIntersecting), { threshold: 0.1 }).observe(el);
  });
}

// Motion pause / play. [data-video-toggle] on a button with aria-controls
// set to what moves: a video (paused and played), or anything else that
// animates on its own (the hero's cloud), which reads data-user-paused. The
// glyph swaps (is-paused) and the label says what the next press does
// ("Pause video"; data-toggle-label names something else, e.g. "motion").
// Required for an autoplaying loop longer than 5 s (WCAG 2.2.2); reduced
// motion does not replace it. A paused video is marked (data-user-paused)
// so scripts that play it when it scrolls into view leave it alone. With
// reduced motion it starts paused, so the button starts on play.
export function initVideoToggle() {
  $$<HTMLButtonElement>('[data-video-toggle]').forEach((btn) => {
    const target = document.getElementById(btn.getAttribute('aria-controls') ?? '');
    if (!target) return;
    const video = target instanceof HTMLVideoElement ? target : null;
    const what = btn.dataset.toggleLabel ?? 'video';
    const show = (paused: boolean) => {
      btn.classList.toggle('is-paused', paused);
      btn.setAttribute('aria-label', `${paused ? 'Play' : 'Pause'} ${what}`);
    };
    if (reducedMotion()) target.dataset.userPaused = 'true';
    show(reducedMotion());
    btn.addEventListener('click', () => {
      const pause = target.dataset.userPaused !== 'true';
      if (pause) { target.dataset.userPaused = 'true'; video?.pause(); }
      else { delete target.dataset.userPaused; video?.play().catch(() => {}); }
      show(pause);
    });
  });
}

