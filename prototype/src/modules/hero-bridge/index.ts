// Hero bridge: the Ponta bridge drawing (public/images/brand/ponta-bridge.svg,
// built by scripts/bridge-blueprint.py) placed inline in the hero, framed
// like the client's concept, with its water ripple (SMIL, inside the SVG).
//
// Markup: an element with [data-hero-bridge] (absolute, filling the
// scene) and data-src naming the SVG. The module fetches it and puts it
// inline (so its animation can be paused). A script drives the framing
// through el.heroBridge:
//   set({ zoom, alpha })  zoom 1 = the drawing at the full width of the
//     screen (wider on portrait), flush with the bottom; it zooms about the
//     bottom centre, so a zoom of 1 or more never shows an edge; alpha =
//     its opacity.
// data-motion-target names the element whose data-user-paused pauses the
// ripple (the hero's motion button). Reduced motion: the ripple is still.
import { reducedMotion } from '../motion/core';

// The drawing's frame (SVG user units).
const FRAME = { w: 2000, h: 1128 };

type State = { zoom: number; alpha: number };
type Api = { set: (s: Partial<State>) => void; state: State };
declare global { interface HTMLElement { heroBridge?: Api } }

export function initHeroBridge() {
  document.querySelectorAll<HTMLElement>('[data-hero-bridge]').forEach((host) => {
    if (host.heroBridge) return;
    const state: State = { zoom: 1, alpha: 1 };
    const wrap = document.createElement('div');
    wrap.className = 'home-hero-bridge-art';
    wrap.setAttribute('aria-hidden', 'true');
    host.appendChild(wrap);
    let svg: SVGSVGElement | null = null;
    const reduced = reducedMotion();
    let base = 1, W = 0, H = 0;

    // The drawing is never narrower than the screen (no left or right edge)
    // and sits flush with its bottom (no bottom edge): the full width on
    // landscape, 2.1 times it on portrait so the arch stays a good size;
    // centred. The camera's zoom grows it from the bottom centre, and is
    // never below 1.
    const layout = () => {
      W = host.clientWidth; H = host.clientHeight;
      base = (W < H ? W * 2.1 : W) / FRAME.w;
      const w = FRAME.w * base, h = FRAME.h * base;
      wrap.style.width = `${w}px`;
      wrap.style.height = `${h}px`;
      wrap.style.left = `${(W - w) / 2}px`;
      wrap.style.top = `${H - h}px`;
      wrap.style.transformOrigin = '50% 100%';
      apply();
    };
    const apply = () => {
      const z = Math.max(1, state.zoom);
      wrap.style.transform = z === 1 ? '' : `scale(${z.toFixed(4)})`;
      wrap.style.opacity = state.alpha.toFixed(3);
    };

    // The ripple pauses with the hero's motion button, and off screen.
    const motion = document.getElementById(host.dataset.motionTarget ?? '') ?? host;
    let visible = true;
    const sync = () => {
      if (!svg) return;
      const stop = reduced || !visible || motion.dataset.userPaused === 'true';
      if (stop) svg.pauseAnimations(); else svg.unpauseAnimations();
    };
    new MutationObserver(sync).observe(motion, { attributes: true, attributeFilter: ['data-user-paused'] });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(host);

    fetch(host.dataset.src ?? '/images/brand/ponta-bridge.svg')
      .then((r) => r.text())
      .then((text) => {
        wrap.innerHTML = text;
        svg = wrap.querySelector('svg');
        if (!svg) return;
        svg.removeAttribute('width'); svg.removeAttribute('height');
        svg.setAttribute('preserveAspectRatio', 'none');
        svg.setAttribute('focusable', 'false');
        sync();
      })
      .catch(() => {});

    layout();
    new ResizeObserver(layout).observe(host);
    host.heroBridge = { state, set(next) { Object.assign(state, next); apply(); } };
  });
}
