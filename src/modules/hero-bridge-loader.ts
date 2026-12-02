// Loads dist/hero-bridge.js (three.js and the hero scene) only on pages with
// [data-hero-bridge], from the same place the main bundle came from.
// Until it arrives, each host gets a stand-in heroBridge that keeps the
// latest state (the hero intro calls set() at once); the chunk takes it over.
// The stand-in also moves the still picture ([data-hero-poster], the scene's
// first frame) the way the camera would, so the intro plays on it too: while
// three.js loads, and for good where there is no graphics chip (no download).

import { hasGpu } from './gpu';

type State = { zoom: number; alpha: number };

// The main bundle's own <script>, read while it runs (null later).
const self = document.currentScript as HTMLScriptElement | null;

export function initHeroBridgeLoader() {
  const hosts = Array.from(document.querySelectorAll<HTMLElement>('[data-hero-bridge]'));
  if (!hosts.length) return;
  hosts.forEach((host) => {
    if (host.heroBridge) return;
    const state = {} as State;
    const poster = host.querySelector<HTMLElement>('[data-hero-poster]');
    host.heroBridge = {
      state, proxy: true,
      set(next) {
        Object.assign(state, next);
        if (!poster) return;
        // the camera's axis: 60 % down the 1920 x 1082 frame, framed as in hero-bridge
        const W = host.clientWidth, H = host.clientHeight;
        const k = W < H ? (W * 2.1) / 1920 : Math.max(W / 1920, H / 1082);
        poster.style.transformOrigin = `50% ${H / 2 + 108.2 * k}px`;
        poster.style.transform = `scale(${state.zoom ?? 1})`;
        poster.style.opacity = String(state.alpha ?? 1);
      },
    };
  });
  if (!hasGpu()) return;
  const src = self?.src ? new URL(self.src) : null;
  const base = window.WFC?.source ?? (src ? new URL('.', src).href : null);
  if (!base) { console.error('[wfc] hero-bridge: bundle location unknown'); return; }
  const s = document.createElement('script');
  s.src = base + 'hero-bridge.js' + (src?.search ?? '');
  s.async = true;
  // After the page has loaded: the still picture plays the intro until then.
  const add = () => { document.head.appendChild(s); };
  const idle = () => { if ('requestIdleCallback' in window) window.requestIdleCallback(add, { timeout: 1000 }); else add(); };
  if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle, { once: true });
}
