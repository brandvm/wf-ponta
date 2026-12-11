// Second entry: dist/contact-map.js, MapLibre and the Contact map. Added by
// src/modules/contact-map.ts only when [data-contact-map] nears the screen.
import maplibregl from 'maplibre-gl';
import css from 'maplibre-gl/dist/maplibre-gl.css' with { type: 'text' };
import { mountContactMap } from './modules/contact-map-mount';

document.querySelectorAll<HTMLElement>('[data-contact-map]').forEach((host) => {
  mountContactMap(host, maplibregl, css).catch((e) => console.error('[wfc] contact-map', e));
});
