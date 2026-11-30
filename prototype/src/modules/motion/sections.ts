// Section-level patterns that need their own geometry.
import { gsap, $$, reducedMotion } from './core';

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
