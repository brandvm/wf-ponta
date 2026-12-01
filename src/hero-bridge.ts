// Entry of dist/hero-bridge.js: the three.js hero scene, on its own so
// three.js loads on Home only. src/modules/hero-bridge-loader.ts (in the main
// bundle) adds this script when [data-hero-bridge] is on the page.
import { initHeroBridge } from './modules/hero-bridge';

try {
  initHeroBridge();
} catch (error) {
  console.error('[wfc] hero-bridge failed to initialize', error);
}
