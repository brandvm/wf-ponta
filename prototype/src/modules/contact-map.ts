// Contact › Visit us: the live map (contact-map-mount.ts, shared with src),
// imported once the map box is within a screen of the viewport. In src the
// same code ships as a second script, dist/contact-map.js.
import { hasGpu } from './gpu';

export function initContactMap() {
  const hosts = Array.from(document.querySelectorAll<HTMLElement>('[data-contact-map]'));
  if (!hosts.length || !hasGpu()) return;
  const io = new IntersectionObserver(async (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    const [{ default: lib }, { mountContactMap }, { default: css }] = await Promise.all([
      import('maplibre-gl'),
      import('./contact-map-mount'),
      import('maplibre-gl/dist/maplibre-gl.css?inline'),
    ]);
    hosts.forEach((h) => mountContactMap(h, lib, css).catch((e) => console.error('[proto] contact-map', e)));
  }, { rootMargin: '100% 0px' });
  // After the page's own load, so the map never competes with it.
  const watch = () => hosts.forEach((h) => io.observe(h));
  if (document.readyState === 'complete') watch(); else window.addEventListener('load', watch, { once: true });
}
