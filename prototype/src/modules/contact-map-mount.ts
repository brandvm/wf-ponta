// The live map on Contact › Visit us, drawn over the static map image
// ([data-contact-map] on the media box; the image and the pin stay in the
// markup as the first paint, the canvas view and the fallback). MapLibre
// with OpenFreeMap's vector tiles (no key, no cookies), recoloured to the
// client's styled map (sampled from winter-park-map.webp). The office lands
// where the static pin is, at the same scale, and the pin rides on the map
// as a marker. One-finger scroll and the wheel scroll the page: the map
// pans by dragging (two fingers on a phone) and zooms with Ctrl/Cmd.
// Loaded by contact-map.ts (src) or a dynamic import (prototype).
import type maplibre from 'maplibre-gl';
type MapLib = typeof maplibre;

// 300 Garfield Ave, Winter Park (OpenStreetMap, 2026-12-11).
const OFFICE: [number, number] = [-81.353985, 28.599357];
const STYLE = 'https://tiles.openfreemap.org/styles/positron';
// The static map: 2456 px wide at 7.75 m a pixel; the pin at 41.42% / 51.22%.
const IMG_W = 2456;
const IMG_M_PER_PX = 7.75;
const PIN = { x: 0.4142, y: 0.5122 };

const C = {
  land: '#1f2c4d',
  park: '#213450',
  water: '#0f1523',
  building: '#24325a',
  minor: '#283759',
  major: '#3c6673',
  motorway: '#3f707d',
  rail: '#2e3d62',
  airport: '#3d4761',
  label: '#9fb0c8',
  labelStrong: '#c9d3e3',
  halo: '#1b2846',
};

type Layer = { id: string; type: string; paint?: Record<string, unknown>; layout?: Record<string, unknown> };
type Style = { layers: Layer[] };

// Every layer of the positron style, recoloured; POI-like icons go.
function recolour(style: Style) {
  style.layers = style.layers.filter((l) => !/shaded|ice_shelf|glacier|boundary_disputed|label_country|label_state/.test(l.id));
  for (const l of style.layers) {
    const p = (l.paint ??= {});
    const id = l.id;
    if (l.type === 'background') p['background-color'] = C.land;
    else if (l.type === 'fill') {
      if (id === 'water') p['fill-color'] = C.water;
      else if (id === 'park' || id.includes('wood')) { p['fill-color'] = C.park; p['fill-opacity'] = 1; }
      else if (id === 'building') { p['fill-color'] = C.building; p['fill-opacity'] = 0.6; delete p['fill-outline-color']; }
      else if (id.includes('aeroway')) p['fill-color'] = C.airport;
      else if (id.includes('residential')) p['fill-color'] = C.land;
      else p['fill-color'] = C.land;
    } else if (l.type === 'line') {
      if (id === 'waterway') p['line-color'] = C.water;
      else if (id.includes('motorway')) p['line-color'] = id.includes('casing') ? C.land : C.motorway;
      else if (id.includes('major')) p['line-color'] = id.includes('casing') ? C.land : C.major;
      else if (id.includes('rail')) p['line-color'] = C.rail;
      else if (id.includes('aeroway')) p['line-color'] = C.airport;
      else if (id.startsWith('boundary')) { p['line-color'] = C.minor; p['line-opacity'] = 0.5; }
      else { p['line-color'] = C.minor; p['line-opacity'] = 0.85; }
    } else if (l.type === 'symbol') {
      const strong = /label_(city|town)/.test(id);
      p['text-color'] = strong ? C.labelStrong : C.label;
      p['text-halo-color'] = C.halo;
      p['text-halo-width'] = 1.2;
      if (id.includes('shield') || id === 'airport') { (l.layout ??= {}).visibility = 'none'; }
    }
  }
  return style;
}

const zoomFor = (canvasW: number) => {
  // The static map's scale on screen (metres a CSS pixel), as a web
  // mercator zoom with MapLibre's 512 px tiles at the office's latitude.
  const mPerPx = (IMG_M_PER_PX * IMG_W) / canvasW;
  return Math.log2((78271.517 * Math.cos((OFFICE[1] * Math.PI) / 180)) / mPerPx);
};

export async function mountContactMap(host: HTMLElement, lib: MapLib, css: string) {
  if (host.dataset.mapState) return;
  host.dataset.mapState = 'loading';
  if (css && !document.getElementById('maplibre-css')) {
    const s = document.createElement('style');
    s.id = 'maplibre-css';
    s.textContent = css;
    document.head.appendChild(s);
  }
  const canvas = host.querySelector<HTMLElement>('.contact-map-canvas, [data-map-static]');
  const pin = host.querySelector<HTMLElement>('.contact-map-pin, [data-map-pin]');
  const style = recolour(await (await fetch(STYLE)).json());

  const box = document.createElement('div');
  box.className = 'contact-map-live';
  host.insertBefore(box, canvas?.nextSibling ?? null);

  // Where the static pin sits in the box, and the static map's width.
  const target = () => {
    const h = host.getBoundingClientRect();
    const c = canvas?.getBoundingClientRect();
    if (!c || !c.width) return { x: h.width / 2, y: h.height / 2, w: IMG_W, hw: h.width, hh: h.height };
    // The canvas is translated; its box is where it is drawn.
    return { x: c.left - h.left + c.width * PIN.x, y: c.top - h.top + c.height * PIN.y, w: c.width, hw: h.width, hh: h.height };
  };
  const place = (m: maplibre.Map) => {
    const t = target();
    m.jumpTo({ center: OFFICE, zoom: zoomFor(t.w) });
    // The office from the centre to the static pin's place.
    m.panBy([t.hw / 2 - t.x, t.hh / 2 - t.y], { animate: false });
  };

  const map = new lib.Map({
    container: box,
    style: style as maplibre.StyleSpecification,
    center: OFFICE,
    zoom: 12.5,
    attributionControl: false,
    cooperativeGestures: true,
    keyboard: false,
    pitchWithRotate: false,
    dragRotate: false,
    touchPitch: false,
    maxZoom: 17,
    minZoom: 9,
    fadeDuration: 0,
  });
  map.touchZoomRotate.disableRotation();
  map.addControl(new lib.AttributionControl({ compact: true }), 'bottom-left');
  // The map sits in an aria-hidden box: keep its canvas out of the tab order.
  map.getCanvas().setAttribute('tabindex', '-1');
  place(map);

  let moved = false;
  map.on('dragstart', () => { moved = true; });
  map.on('zoomstart', (e) => { if ((e as { originalEvent?: Event }).originalEvent) moved = true; });
  new ResizeObserver(() => { map.resize(); if (!moved) place(map); }).observe(host);

  map.once('load', () => {
    if (pin) {
      const el = document.createElement('div');
      el.className = 'contact-map-marker';
      el.appendChild(pin);
      new lib.Marker({ element: el, anchor: 'center' }).setLngLat(OFFICE).addTo(map);
    }
    host.dataset.mapState = 'ready';
  });
  map.on('error', (e) => console.error('[wfc] contact-map', e.error));
}
