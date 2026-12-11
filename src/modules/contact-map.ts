// Contact › Visit us: loads dist/contact-map.js (MapLibre and
// contact-map-mount.ts) once the page has loaded and the map box is within a
// screen of the viewport, from the same place the main bundle came from.
// Without a graphics chip the static map stays (MapLibre on the processor is
// slow; gpu.ts).
import { hasGpu } from './gpu';

const self = document.currentScript as HTMLScriptElement | null;

export function initContactMap() {
  const hosts = Array.from(document.querySelectorAll<HTMLElement>('[data-contact-map]'));
  if (!hosts.length || !hasGpu()) return;
  const src = self?.src ? new URL(self.src) : null;
  const base = window.WFC?.source ?? (src ? new URL('.', src).href : null);
  if (!base) { console.error('[wfc] contact-map: bundle location unknown'); return; }
  const add = () => {
    if (document.querySelector('script[data-contact-map-chunk]')) return;
    const s = document.createElement('script');
    s.src = base + 'contact-map.js' + (src?.search ?? '');
    s.async = true;
    s.dataset.contactMapChunk = '';
    document.head.appendChild(s);
  };
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); add(); }
  }, { rootMargin: '100% 0px' });
  // After the page's own load, so the map never competes with it.
  const watch = () => hosts.forEach((h) => io.observe(h));
  if (document.readyState === 'complete') watch(); else window.addEventListener('load', watch, { once: true });
}
