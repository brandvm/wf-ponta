// Section-level patterns that need their own geometry.
import { gsap, ease, $$, reducedMotion, wait } from './core';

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

// Hero arch: grows in on load, then opens like a round window coming closer
// while the hero is pinned (Figma layer: "Arch window — bridge (expands to
// full-bleed on scroll)"). [data-arch-expand] on the arch box, inside a
// wrapper at the hero's foot; [data-arch-media] the video or photo filling
// it; [data-arch-ring] the outline around it; [data-arch-frame] the content
// box whose width the arch takes (1200 at 1440: data-arch-width ×
// data-arch-height = 1200 × 545); data-arch-crop the share of the arch
// below the fold (173/545 in the design).
//
// [data-hero-pin] is a track a screen taller than the window with a sticky
// stage inside: its scroll drives the opening (done at 85% of it, then a
// short hold). Without a track the hero's own scroll-away (60% of it) does.
//
// The box is the full window width and reaches the stage's top, anchored
// at the arch's base; the media fills it (object-fit cover). What shows is
// an ellipse clip on the base (rx 50% × ry 100% of the arch is the arch
// itself). The opening scales that ellipse, keeping its shape, until it
// covers the whole box: the window stays round as it grows, eased so it
// starts and lands gently. Behind it the media's top rides just above the
// window's top (so the arch frames the bridge, never the picture's edge)
// and rises with it into place, zooming in a little (1 → 1.08) (depth);
// the hero text lifts and fades as the window passes it; the ring grows
// with the window and fades. Once the hero scrolls on, the media trails
// the page at a third of its speed (parallax). On load the arch grows in from a fifth of its size
// with the media settling from 1.12. Reduced motion: the arch, still; a
// video shows its poster.
export function initArchExpand() {
  document.querySelectorAll<HTMLElement>('[data-arch-expand]').forEach((box) => {
    const wrap = box.parentElement;
    if (!wrap) return;
    const ring = wrap.querySelector<HTMLElement>('[data-arch-ring]');
    const media = box.querySelector<HTMLElement>('[data-arch-media]');
    const section = box.closest<HTMLElement>('section') ?? box;
    const track = section.querySelector<HTMLElement>('[data-hero-pin]');
    const frame = section.querySelector<HTMLElement>('[data-arch-frame]');
    const ratio = (Number(box.dataset.archHeight) || 545) / (Number(box.dataset.archWidth) || 1200);
    const crop = Number(box.dataset.archCrop) || 0;
    const delay = Number(box.dataset.revealDelay) || 0;
    const reduced = reducedMotion();
    const state = { s: reduced ? 1 : 0.2, z: reduced ? 1 : 1.12, e: 0, after: 0 };
    const draw = () => {
      const full = wrap.clientWidth;
      let archW = frame?.clientWidth ?? full;
      // --arch-ratio (height / width) can change per breakpoint, so a
      // portrait screen gets a taller arch; else data-arch-height / -width.
      let r = parseFloat(getComputedStyle(box).getPropertyValue('--arch-ratio')) || ratio;
      // Fit the arch's visible part into the space under the content (any
      // screen shape): narrower on a short screen; on a tall one, up to 40%
      // taller so it fills most of the space instead of leaving a gap.
      const stage = wrap.parentElement;
      if (frame && stage && frame.offsetParent === stage) {
        const gap = parseFloat(getComputedStyle(frame).rowGap) || 24;
        // Measured from the stage's top padding, not the content's current
        // place (on a tall screen the content moves down to centre itself).
        const room = stage.clientHeight - parseFloat(getComputedStyle(stage).paddingTop) - frame.offsetHeight - gap;
        const shown = 1 - crop;
        if (room > 0 && archW * r * shown > room) archW = room / (r * shown);
        // Grow only into room beyond a 10% margin, so a screen close to the
        // design keeps the design's arch exactly.
        else if (room > archW * r * shown * 1.1) r = Math.min(r * 1.4, (room - archW * r * shown * 0.1) / (archW * shown));
      }
      const archH = archW * r;
      const stageH = wrap.parentElement?.clientHeight ?? window.innerHeight;
      // Tall enough to reach the stage's top from the arch's base.
      const boxH = Math.max(archH, wrap.offsetTop + wrap.offsetHeight + archH * crop);
      wrap.style.height = `${archH * (1 - crop)}px`;
      box.style.width = `${full}px`;
      box.style.height = `${boxH}px`;
      box.style.bottom = `${-archH * crop}px`;
      box.style.borderRadius = '0';
      // The scale at which the ellipse reaches the box's top corners.
      const cover = Math.hypot(full / archW, boxH / archH) * 1.02;
      const e = state.e;
      const eased = e * e * (3 - 2 * e);
      const g = state.s * (1 + (cover - 1) * eased);
      box.style.clipPath = `ellipse(${((archW / 2) * g).toFixed(1)}px ${(archH * g).toFixed(1)}px at 50% 100%)`;
      if (media) {
        media.style.transformOrigin = '50% 100%';
        // The picture's top rides just above the window's top, so the arch
        // always frames the bridge (never the picture's edge); as the window
        // opens the picture rises with it into place and zooms in a little.
        const pan = Math.max(0, boxH - archH * Math.max(g, 1)) * 0.94;
        media.style.transform = `translate3d(0, ${(pan + state.after / 3).toFixed(1)}px, 0) scale(${(state.z * (1 + 0.08 * eased)).toFixed(4)})`;
      }
      if (frame && !reduced) {
        const t = Math.min(1, e * 1.6);
        frame.style.opacity = (1 - t).toFixed(3);
        frame.style.transform = t ? `translate3d(0, ${(-t * stageH * 0.06).toFixed(1)}px, 0)` : '';
      }
      if (ring) {
        ring.style.width = `${archW * (1306 / 1200) * g}px`;
        ring.style.bottom = `${-archH * crop - archW * (24 / 1200) * g}px`;
        ring.style.opacity = String(Math.max(0, 1 - e * 2.5) * Math.min(1, state.s));
      }
    };
    draw();
    new ResizeObserver(draw).observe(wrap);
    window.addEventListener('resize', draw);
    // A video plays only while on screen; with reduced motion its poster
    // (the first frame) shows instead.
    if (media instanceof HTMLVideoElement) {
      if (reduced) { media.removeAttribute('autoplay'); media.pause(); }
      // Not when the visitor paused it (the video-toggle module).
      else new IntersectionObserver(([en]) => { if (en.isIntersecting && media.dataset.userPaused !== 'true') media.play().catch(() => {}); else media.pause(); }).observe(box);
    }
    if (reduced) return;
    const grow = gsap.to(state, { s: 1, duration: 2, ease, delay, onUpdate: draw, onComplete: draw });
    const zoom = gsap.to(state, { z: 1, duration: 2.4, ease, delay, onUpdate: draw });
    // The video's pause control fades in as the arch finishes growing (it
    // sits at the fold, below where scroll reveals start).
    const control = wrap.querySelector<HTMLElement>('[data-video-toggle]');
    if (control) gsap.fromTo(control, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease, delay: delay + 1.4 });
    let queued = false;
    const read = () => {
      queued = false;
      if (track) {
        const r = track.getBoundingClientRect();
        const travel = r.height - window.innerHeight;
        state.e = travel > 0 ? Math.max(0, Math.min(1, -r.top / (travel * 0.85))) : 0;
        state.after = Math.max(0, -r.top - travel);
      } else {
        const r = section.getBoundingClientRect();
        state.e = Math.max(0, Math.min(1, -r.top / (r.height * 0.6)));
      }
      draw();
    };
    window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(read); } }, { passive: true });
    // A page can open already scrolled (reload, back, an anchor): read the
    // position now, and again once the browser has restored it, so the arch
    // starts where it should instead of snapping on the first scroll.
    // Opened past the top: no grow-in on an arch that is already opening.
    const settle = () => { read(); if (state.e > 0.02 && state.s < 1) { grow.progress(1); zoom.progress(1); draw(); } };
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
      if (travel <= 0) { target = Math.max(0, picked); return; }
      target = reduced ? Math.min(n - 1, Math.floor(p * n)) : stepped(p * (n - 1) * 1.08);
    };
    // Not pinned (a phone on its side: no scroll travel), the click picks
    // the era itself.
    let picked = -1;
    tabs.forEach((t, k) => t.addEventListener('click', () => {
      const r = track.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      if (travel <= 0) { picked = k; target = k; return; }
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

// Home hero intro (a preloader) and scroll, 1:1 with the client's concept
// video (Assets/reference/hero-reference-2026-11-27.mp4), its assets
// remade: [data-hero-scene] holds the code-drawn bridge [data-hero-bridge],
// the cloud [data-cloud-veil] and the PONTA lockup [data-hero-wordmark].
// Every load starts at the top with the page held (no scroll) and the nav
// hidden (html.is-intro). The video's beats:
//   0–1.6 mist over the bridge clears (the cloud parts) while the camera
//         pushes in slowly (100% → 106% by 4 s; never below 100%, so the
//         drawing's edges never show)
//   1.6–4 the clean bridge
//   4.1   the bridge dims (to 50%) and the lockup fades in over it, centred
//   4.6–6.2 the camera keeps pushing in (to 130%, the hero's framing) and
//         the bridge dims further (to 35%) behind the lockup
//   6.2   the lockup goes to the nav's logo, the nav returns, the page is
//         free; the title, intro and button come in (their reveal delays,
//         6.6 s on); the cloud drifts on, thin, left to right.
// Reduced motion: no intro, the settled hero. On scroll the scene trails
// the page at a third of its speed.
export function initHeroScene() {
  const scene = document.querySelector<HTMLElement>('[data-hero-scene]');
  if (!scene) return;
  const B = scene.querySelector<HTMLElement>('[data-hero-bridge]')?.heroBridge;
  const veil = scene.querySelector<HTMLElement>('[data-cloud-veil]');
  const mark = scene.querySelector<HTMLElement>('[data-hero-wordmark]');
  const hero = scene.closest<HTMLElement>('section') ?? scene;
  const root = document.documentElement;
  // The bridge's camera, measured from the client's final animation: its
  // zoom accelerates as exp(0.035 t + 0.0055 t^2) over 6 s (1.04 at 1 s,
  // 1.26 at 4 s, 1.50 at 6 s); it holds full strength to 3.3 s, then fades
  // to a quarter by 5.3 s.
  const zoomAt = (t: number) => Math.exp(0.035 * t + 0.0055 * t * t);
  const alphaAt = (t: number) => { const u = Math.min(1, Math.max(0, (t - 3.3) / 2)); return 1 - 0.75 * u * u * (3 - 2 * u); };
  const FINAL = { zoom: zoomAt(6), alpha: alphaAt(6) };
  if (reducedMotion()) { B?.set(FINAL); }
  else {
    // The intro runs on every load: always from the top.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    root.classList.add('is-intro');
    const d = wait();
    const clock = { t: 0 };
    const push = () => B?.set({ zoom: zoomAt(clock.t), alpha: alphaAt(clock.t) });
    push();
    const tl = gsap.timeline({ delay: d });
    tl.to(clock, { t: 6, duration: 6, ease: 'none', onUpdate: push }, 0);
    const logo = document.querySelector<HTMLElement>('.g-nav-w .nav-logo .logo, [data-nav] .logo');
    if (mark) {
      tl.fromTo(mark, { opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.9, ease }, 4.1);
      // Into the nav logo: measured when it starts (the nav is laid out,
      // only see-through), so it lands exactly on it at any size.
      tl.add(() => {
        root.classList.add('is-intro-logo');
        const from = mark.getBoundingClientRect();
        const to = logo?.getBoundingClientRect();
        if (!to || !to.width) { gsap.to(mark, { opacity: 0, duration: 0.6, ease }); root.classList.remove('is-intro-logo'); return; }
        // Lift it above the nav (the scene sits under it), on the same spot.
        document.body.appendChild(mark);
        gsap.set(mark, { position: 'fixed', left: from.left, top: from.top, width: from.width, margin: 0, zIndex: 1000, x: 0, y: 0, scale: 1, pointerEvents: 'none' });
        gsap.to(mark, {
          x: to.left + to.width / 2 - (from.left + from.width / 2),
          y: to.top + to.height / 2 - (from.top + from.height / 2),
          scale: to.width / from.width,
          duration: 1, ease,
          onComplete: () => { root.classList.remove('is-intro-logo'); mark.remove(); },
        });
      }, 6.2);
    }
    tl.call(() => root.classList.remove('is-intro'), [], 6.2);
  }
  let queued = false;
  const move = () => {
    queued = false;
    const y = Math.min(window.scrollY, hero.offsetHeight);
    scene.style.transform = y > 0 ? `translate3d(0, ${(y / 3).toFixed(1)}px, 0)` : '';
  };
  window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(move); } }, { passive: true });
  move();
}
