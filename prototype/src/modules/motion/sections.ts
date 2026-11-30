// Section-level patterns that need their own geometry.
import { gsap, ease, $$, reducedMotion } from './core';

// The model arc, pinned and driven by the scroll.
//
// [data-arc-scroll] on the section, which is taller than the screen; its
// stage (.motion-model-stage, position: sticky, one screen tall) stays put
// while the page scrolls through the section. Inside, [data-arc] holds an
// <svg> with one path [data-arc-path] (the arc, in the svg's viewBox;
// preserveAspectRatio="none" and vector-effect="non-scaling-stroke" keep the
// line 1px), steps [data-arc-step="0.3"] (where on the line, 0–1; placed by
// script), an end [data-arc-end] and a glowing head [data-arc-head] that
// rides the tip of the line.
//
// The scroll through the section sets how far the line is drawn (no easing:
// the scroll sets the pace, smoothed a little so a wheel's steps don't
// show). Each step switches on (is-on: its dot grows, its text fades up, on
// the Ponta curve, in CSS) as the line reaches it, and off again when
// scrolling back. Reduced motion: no pin effect; the whole diagram shows.
export function initArc(root: ParentNode = document) {
  $$('[data-arc]', root).forEach((arc) => {
    const svg = arc.querySelector<SVGSVGElement>('svg');
    const path = arc.querySelector<SVGPathElement>('[data-arc-path]');
    if (!svg || !path) return;
    const steps = $$('[data-arc-step]', arc);
    const end = arc.querySelector<HTMLElement>('[data-arc-end]');
    const head = arc.querySelector<HTMLElement>('[data-arc-head]');
    const section = arc.closest<HTMLElement>('[data-arc-scroll]');
    const len = path.getTotalLength();
    const vb = svg.viewBox.baseVal;
    const place = (el: HTMLElement, at: number) => {
      const p = path.getPointAtLength(Math.max(0, Math.min(1, at)) * len);
      el.style.left = `${((p.x - vb.x) / vb.width) * 100}%`;
      el.style.top = `${((p.y - vb.y) / vb.height) * 100}%`;
    };
    const marks = [...steps.map((el) => ({ el, at: Number(el.dataset.arcStep) })), ...(end ? [{ el: end, at: 0.995 }] : [])];
    steps.forEach((s) => place(s, Number(s.dataset.arcStep)));
    if (end) place(end, 1);

    // With vector-effect: non-scaling-stroke, dashes are measured on screen,
    // not in the path's own units, so the line's on-screen length is
    // measured (200 samples, again on resize) to draw it to an exact point.
    const N = 200;
    let screen: number[] = [];
    const measure = () => {
      const sx = svg.clientWidth / vb.width, sy = svg.clientHeight / vb.height;
      screen = [0];
      let prev = path.getPointAtLength(0);
      for (let i = 1; i <= N; i++) {
        const pt = path.getPointAtLength((i / N) * len);
        screen.push(screen[i - 1] + Math.hypot((pt.x - prev.x) * sx, (pt.y - prev.y) * sy));
        prev = pt;
      }
    };
    measure();
    new ResizeObserver(() => { measure(); show(drawnNow); }).observe(svg);
    const at = (f: number) => { const i = Math.max(0, Math.min(N, f * N)); const lo = Math.floor(i); return screen[lo] + (screen[Math.min(N, lo + 1)] - screen[lo]) * (i - lo); };
    let drawnNow = 0;
    const show = (drawn: number) => {
      drawnNow = drawn;
      const total = screen[N] || 1;
      path.style.strokeDasharray = `${total} ${total}`;
      path.style.strokeDashoffset = `${total - at(drawn)}`;
      marks.forEach(({ el, at }) => el.classList.toggle('is-on', drawn >= at));
      if (head) { place(head, drawn); head.classList.toggle('is-on', drawn > 0.002 && drawn < 0.995); }
    };
    if (reducedMotion() || !section) { show(1); return; }

    // Scroll → progress through the section → how much of the line is drawn
    // (the first and last 10% of the scroll hold the start and end).
    let target = 0, drawn = 0, visible = false;
    const read = () => {
      const r = section.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      const p = travel > 0 ? Math.max(0, Math.min(1, -r.top / travel)) : 1;
      target = Math.max(0, Math.min(1, (p - 0.1) / 0.8));
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) read(); }).observe(section);
    window.addEventListener('scroll', () => { if (visible) read(); }, { passive: true });
    window.addEventListener('resize', read);
    show(0);
    gsap.ticker.add((_t, deltaMs) => {
      if (!visible && Math.abs(target - drawn) < 0.0005) return;
      drawn += (target - drawn) * (1 - Math.exp(-(Math.min(deltaMs, 64) / 1000) * 10));
      if (Math.abs(target - drawn) < 0.0005) drawn = target;
      show(drawn);
    });
  });
}

// Hero arch: grows in on load, then opens out to the full width as the hero
// scrolls away (Figma layer: "Arch window — bridge (expands to full-bleed on
// scroll)"). [data-arch-expand] on the arch box, inside a wrapper at the
// hero's foot; [data-arch-media] the video or photo filling it;
// [data-arch-ring] the outline around it; [data-arch-frame] the content
// box whose width the arch takes (1200 at 1440: data-arch-width ×
// data-arch-height = 1200 × 545); data-arch-crop the share of the arch
// below the fold (173/545 in the design).
//
// The box is anchored at its base and sized by script. Scrolling the hero
// away (over 60% of its height) grows it from the arch's size to the full
// window width at the same proportions; its rounded top stays a full arch
// for the first half and eases flat over the second (border radius 50% /
// 100% → 0), so it reads as an arch growing, then a full-bleed band; the media fills it (object-fit cover) and the ring fades.
// On load the arch grows in from a fifth of its size: an ellipse clip on the
// base (rx 50% × ry 100% is the arch itself), removed when done. Reduced
// motion: the arch, still; a video shows its poster.
export function initArchExpand() {
  document.querySelectorAll<HTMLElement>('[data-arch-expand]').forEach((box) => {
    const wrap = box.parentElement;
    if (!wrap) return;
    const ring = wrap.querySelector<HTMLElement>('[data-arch-ring]');
    const media = box.querySelector<HTMLElement>('[data-arch-media]');
    const frame = box.closest('section')?.querySelector<HTMLElement>('[data-arch-frame]');
    const ratio = (Number(box.dataset.archHeight) || 545) / (Number(box.dataset.archWidth) || 1200);
    const crop = Number(box.dataset.archCrop) || 0;
    const delay = Number(box.dataset.revealDelay) || 0;
    const state = { s: reducedMotion() ? 1 : 0.2, e: 0 };
    const draw = () => {
      const full = wrap.clientWidth;
      const archW = frame?.clientWidth ?? full;
      // --arch-ratio (height / width) can change per breakpoint, so a
      // portrait screen gets a taller arch; else data-arch-height / -width.
      const r = parseFloat(getComputedStyle(box).getPropertyValue('--arch-ratio')) || ratio;
      const archH = archW * r;
      const e = state.e;
      const w = archW + (full - archW) * e;
      const h = w * r;
      wrap.style.height = `${archH * (1 - crop)}px`;
      box.style.width = `${w}px`;
      box.style.height = `${h}px`;
      box.style.bottom = `${-archH * crop}px`;
      // The top stays a full arch for the first half, then eases flat.
      const f = Math.max(0, Math.min(1, (e - 0.5) / 0.5));
      const k = 1 - f * f * (3 - 2 * f);
      box.style.borderRadius = `${50 * k}% ${50 * k}% 0 0 / ${100 * k}% ${100 * k}% 0 0`;
      box.style.clipPath = state.s < 1 ? `ellipse(${((w / 2) * state.s).toFixed(1)}px ${(h * state.s).toFixed(1)}px at 50% 100%)` : '';
      if (ring) {
        ring.style.width = `${w * (1306 / 1200)}px`;
        ring.style.bottom = `${-archH * crop - w * (24 / 1200)}px`;
        ring.style.opacity = String(Math.max(0, 1 - e * 2.5));
      }
    };
    draw();
    new ResizeObserver(draw).observe(wrap);
    // A video plays only while on screen; with reduced motion its poster
    // (the first frame) shows instead.
    if (media instanceof HTMLVideoElement) {
      if (reducedMotion()) { media.removeAttribute('autoplay'); media.pause(); }
      else new IntersectionObserver(([en]) => { if (en.isIntersecting) media.play().catch(() => {}); else media.pause(); }).observe(box);
    }
    if (reducedMotion()) return;
    const zoom = media ? gsap.fromTo(media, { scale: 1.12 }, { scale: 1, duration: 2.4, ease, delay, transformOrigin: '50% 100%' }) : null;
    const grow = gsap.to(state, { s: 1, duration: 2, ease, delay, onUpdate: draw, onComplete: draw });
    const hero = box.closest<HTMLElement>('section') ?? box;
    let queued = false;
    const read = () => {
      queued = false;
      const r = hero.getBoundingClientRect();
      state.e = Math.max(0, Math.min(1, -r.top / (r.height * 0.6)));
      draw();
    };
    window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(read); } }, { passive: true });
    // A page can open already scrolled (reload, back, an anchor): read the
    // position now, and again once the browser has restored it, so the arch
    // starts where it should instead of snapping on the first scroll.
    // Opened past the top: no grow-in on an arch that is already opening.
    const settle = () => { read(); if (state.e > 0.02 && state.s < 1) { grow.progress(1); zoom?.progress(1); draw(); } };
    settle();
    window.addEventListener('load', settle);
    window.addEventListener('pageshow', settle);
  });
}

// Era timeline, pinned and driven by the scroll (Figma "02 Timeline —
// pinned"). [data-era-scroll] on a tall track (one screen per era); its
// stage is sticky. Inside: the eras' text blocks [data-era-panel] in a list
// [data-era-list]; the photos [data-era-photo]; the index buttons
// [data-era-tab]; [data-era-count] ("01"…); [data-era-progress] (the line
// down the index) and [data-era-bar] (progress bars).
//
// Everything follows the scroll continuously, smoothed a little: each era
// rests for the first part of its share of the scroll, then the next one
// glides in (an eased step, so it settles rather than drifts). The list
// slides so the active era's block is at the top; its label, subtitle and
// text fade in as it arrives, the next era's title peeks in below at 40%.
// The photos stay in a fan: the active one flat, the next two behind at 7°
// and 14° (55% and 30%), each turning flat and coming forward as its era
// arrives; a past one lifts away. The index, counter and line change at
// the midpoint. A click on an era scrolls to it. Reduced motion: no
// smoothing, the eras swap at their thresholds.
export function initEraScroll() {
  document.querySelectorAll<HTMLElement>('[data-era-scroll]').forEach((track) => {
    const panels = $$('[data-era-panel]', track);
    const photos = $$('[data-era-photo]', track);
    const tabs = $$<HTMLButtonElement>('[data-era-tab]', track);
    const list = track.querySelector<HTMLElement>('[data-era-list]');
    const count = track.querySelector<HTMLElement>('[data-era-count]');
    const line = track.querySelector<HTMLElement>('[data-era-progress]');
    const bars = $$('[data-era-bar]', track.closest('section') ?? track);
    const n = panels.length;
    if (!n || !list) return;
    const reduced = reducedMotion();
    const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    // Hold the first 35% of each era's share, then ease to the next.
    const stepped = (u: number) => {
      const i = Math.floor(u), x = clamp((u - i - 0.35) / 0.65);
      return Math.min(n - 1, i + x * x * (3 - 2 * x));
    };
    let target = 0, f = 0, active = -1, visible = false;
    const render = () => {
      const block = panels[0].offsetHeight;
      list.style.transform = `translate3d(0, ${(-f * block).toFixed(2)}px, 0)`;
      panels.forEach((p, k) => {
        const d = k - f;
        const title = p.querySelector<HTMLElement>('.home-era-title, [data-era-title]');
        const rest = Array.from(p.children).filter((c) => c !== title) as HTMLElement[];
        const detail = clamp(1 - Math.abs(d) * 2.5);
        rest.forEach((c) => { c.style.opacity = detail.toFixed(3); });
        if (title) title.style.opacity = (d >= 0 ? (d <= 1 ? 1 - 0.6 * d : clamp(0.4 - (d - 1) * 0.8)) : clamp(1 + d * 2.5)).toFixed(3);
      });
      photos.forEach((ph, k) => {
        const d = k - f;
        if (d >= 0) {
          const o = d <= 1 ? 1 - 0.45 * d : d <= 2 ? 0.55 - 0.25 * (d - 1) : clamp(0.3 - (d - 2) * 0.3);
          gsap.set(ph, { yPercent: 0, rotation: Math.min(d, 2) * 7, autoAlpha: o, zIndex: 100 - Math.round(d * 10) });
        } else {
          gsap.set(ph, { yPercent: d * 22, rotation: d * 8, autoAlpha: clamp(1 + d * 1.6), zIndex: 100 });
        }
      });
      const i = Math.round(f);
      if (i !== active) {
        active = i;
        panels.forEach((p, k) => { p.classList.toggle('is-active', k === i); p.classList.toggle('is-next', k === i + 1); });
        tabs.forEach((t, k) => { t.classList.toggle('is-active', k === i); t.classList.toggle('is-past', k < i); t.setAttribute('aria-current', k === i ? 'step' : 'false'); });
        if (line) line.style.transform = `scaleY(${n > 1 ? i / (n - 1) : 1})`;
        if (count) count.textContent = String(i + 1).padStart(2, '0');
      }
      bars.forEach((b) => { b.style.transform = `scaleX(${((1 + f) / n).toFixed(4)})`; });
    };
    const read = () => {
      const r = track.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      const p = travel > 0 ? clamp(-r.top / travel) : 0;
      target = reduced ? Math.min(n - 1, Math.floor(p * n)) : stepped(p * (n - 1) * 1.08);
    };
    tabs.forEach((t, k) => t.addEventListener('click', () => {
      const r = track.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      window.scrollTo({ top: window.scrollY + r.top + travel * clamp(k / ((n - 1) * 1.08)), behavior: reduced ? 'auto' : 'smooth' });
    }));
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) read(); }).observe(track);
    window.addEventListener('scroll', () => { if (visible) read(); }, { passive: true });
    window.addEventListener('resize', () => { read(); f = target; render(); });
    read();
    f = target;
    render();
    gsap.ticker.add((_t, deltaMs) => {
      if (!visible && Math.abs(target - f) < 0.0005) return;
      f = reduced ? target : f + (target - f) * (1 - Math.exp(-(Math.min(deltaMs, 64) / 1000) * 9));
      if (Math.abs(target - f) < 0.0005) f = target;
      render();
    });
  });
}
