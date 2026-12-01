// Loads dist/hero-bridge.js (three.js and the hero scene) only on pages with
// [data-hero-bridge], from the same place the main bundle came from.
// Until it arrives, each host gets a stand-in heroBridge that keeps the
// latest state (the hero intro calls set() at once); the chunk takes it over.

type State = { zoom: number; alpha: number };

// The main bundle's own <script>, read while it runs (null later).
const self = document.currentScript as HTMLScriptElement | null;

export function initHeroBridgeLoader() {
  const hosts = Array.from(document.querySelectorAll<HTMLElement>('[data-hero-bridge]'));
  if (!hosts.length) return;
  hosts.forEach((host) => {
    if (host.heroBridge) return;
    const state = {} as State;
    host.heroBridge = { state, proxy: true, set(next) { Object.assign(state, next); } };
  });
  const src = self?.src ? new URL(self.src) : null;
  const base = window.WFC?.source ?? (src ? new URL('.', src).href : null);
  if (!base) { console.error('[wfc] hero-bridge: bundle location unknown'); return; }
  const s = document.createElement('script');
  s.src = base + 'hero-bridge.js' + (src?.search ?? '');
  s.async = true;
  document.head.appendChild(s);
}
