// Hero bridge, modelled in 3D (three.js), to the client's final animation
// (Assets/reference/bridge-animation-final.mp4). Every element is real
// geometry (model.ts), drawn in the video's cream line style with a soft
// glow, and named in the scene:
//   bridge       the two-hinged arch: ribs, truss, hangers, bracing, deck,
//                lamp posts, piers on skewbacks, approach bents
//   far-hills    wooded ridges behind the bridge, either side
//   near-banks   rocky shores with trees and boulders at the piers
//   water        a real mirror (three.js Reflector): everything reflects in
//                it, broken into streaks and moved by a ripple
// Find them with el.heroBridge.scene.getObjectByName('…').
//
// The camera is framed like the video's first frame (deck 48 % of the
// height, crown 27 %, water line 67 %) and moves straight in towards the
// point 60 % down, as the video does; near things grow faster than far
// ones. el.heroBridge.set({ zoom, alpha }): zoom = the bridge's scale (1 =
// the first frame), alpha = the drawing's strength (it fades into the
// navy). data-motion-target names the element whose data-user-paused
// stops the motion (the hero's round button). Runs only while on screen.
import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
// Not imported from motion/core: this file is its own chunk (dist/hero-bridge.js,
// loaded by hero-bridge-loader on Home only), and core pulls in GSAP.
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
import { bridge, hills, banks, FRAME_WATER, type Part } from './model';

type State = { zoom: number; alpha: number };
type Api = { set: (s: Partial<State>) => void; state: State; scene?: THREE.Scene; proxy?: boolean };
declare global { interface HTMLElement { heroBridge?: Api } }

const NAVY: [number, number, number] = [11, 44, 82];     // the video's background
// The video's frame and its camera: the zoom's centre (the camera's axis) is
// the frame's middle, 60 % down; the bridge stands D in front of it.
const FRAME = { w: 1920, h: 1082, ax: 960, ay: 0.6 * 1082 };
const FOV = 30;
const F = FRAME.h / (2 * Math.tan((FOV / 2) * Math.PI / 180));   // focal length, frame px
const D = 2000;                                                   // the bridge's distance
// Depths, measured: the piers meet the water at y 836 on the frame, the far
// shore's water line is at y 803, so the far shore is 186/154 = 1.21 times
// as far as the bridge (as the parallax in the video also says).
const WATER_AT_BRIDGE = 836;
const DEPTH = { bridge: 1, banks: 0.985, hills: (WATER_AT_BRIDGE - FRAME.ay) / (803 - FRAME.ay) };
const toWorld = (fx: number, fy: number, dz: number, plane: number): [number, number, number] => {
  const d = plane * D;
  return [((fx - FRAME.ax) * d) / F, ((FRAME.ay - fy) * d) / F, -d + (dz * D) / F];
};

const WATER_VERT = `
uniform mat4 textureMatrix;
varying vec4 vUv;
varying vec3 vWorld;
#include <common>
void main() {
  vUv = textureMatrix * vec4(position, 1.0);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
// The mirror image, rippled sideways (more near the camera), seen in long
// horizontal streaks as on moving water, over the navy; faint everywhere,
// strong in the streaks.
const WATER_FRAG = `
uniform vec3 color;
uniform sampler2D tDiffuse;
uniform float uTime;
uniform float uAlpha;
uniform vec3 uInk;
uniform float uShore;
varying vec4 vUv;
varying vec3 vWorld;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
void main() {
  float z = vWorld.z;
  // far: 1 at the far shore, 0 at the frame's bottom edge (depth 860)
  float far = clamp((-z - 860.0) / 1560.0, 0.0, 1.0);
  float near = 1.0 - far;
  float row = z / 4.5;
  float wob = (noise(vec2(vWorld.x * 0.01, row * 0.35 + uTime * 0.5)) - 0.5) * (3.0 + 10.0 * near);
  vec4 uv = vUv; uv.x += wob * 0.0006 * uv.w;
  // Stretched downwards, as moving water draws a reflection into vertical
  // streaks (brightest sample of a short column).
  vec3 refl = vec3(0.0);
  for (int i = -5; i <= 5; i++) {
    vec4 q = uv; q.y += float(i) * 0.006 * uv.w;
    refl = max(refl, texture2DProj(tDiffuse, q).rgb);
  }
  float streak = smoothstep(0.35, 0.75, noise(vec2(vWorld.x * 0.006 + uTime * 0.05, floor(row) * 1.7)));
  float band = 1.0 - smoothstep(0.1, 0.5, abs(fract(row) - 0.5));
  // strong just under the shore, gone towards the camera, as in the video
  // unbroken right under the shore (the piers' bright streaks), banded below
  float show = clamp(0.06 + 0.7 * smoothstep(0.35, 0.7, far) + 0.9 * streak * band, 0.0, 1.0) * smoothstep(0.05, 0.75, far);
  vec3 col = mix(color, refl, show * uAlpha);
  // The surface's own glints, as in the video: fine horizontal streaks all
  // over the water, longer and brighter near the camera, drifting.
  float grow = z / 3.0;
  float gband = 1.0 - smoothstep(0.0, 0.35, abs(fract(grow) - 0.5));
  float glen = smoothstep(0.62, 0.9, noise(vec2(vWorld.x * (0.02 - 0.012 * near) + uTime * 0.04, floor(grow) * 2.3)));
  col += uInk * gband * glen * (0.04 + 0.1 * near) * uAlpha;
  // The water ends at the far shore: past it (above the water line, behind the
  // hills) is sky, the plain background.
  col = mix(col, color, smoothstep(uShore - 12.0, uShore, -z));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export function initHeroBridge() {
  document.querySelectorAll<HTMLElement>('[data-hero-bridge]').forEach((host) => {
    // The main bundle's loader leaves a stand-in that has collected the
    // state set before this chunk arrived (the intro starts at once).
    if (host.heroBridge && !host.heroBridge.proxy) return;
    // The hero intro may hold the loader's stand-in: keep its state object, so
    // what it sets later reaches this scene (set() is forwarded below).
    const standIn = host.heroBridge;
    const state: State = Object.assign(standIn?.state ?? ({} as State), { zoom: 1, alpha: 1, ...standIn?.state });
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch { return; }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    const navy = new THREE.Color().setRGB(NAVY[0] / 255, NAVY[1] / 255, NAVY[2] / 255, THREE.SRGBColorSpace);
    const ink = new THREE.Color(getComputedStyle(host).getPropertyValue('--bridge-ink').trim() || '#D9E1EA');
    const scene = new THREE.Scene();
    scene.background = navy;
    const camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 5, 20000);
    camera.layers.enable(1);

    // Lines: each weight drawn twice, a wide faint halo under a fine line,
    // for the video's glow. strength scales a group (far things fainter).
    const mats: { m: THREE.Material; base: number }[] = [];
    const lines = (pos: number[], width: number, opacity: number, over = false) => {
      const g = new THREE.Group();
      if (!pos.length) return g;
      const geo = new LineSegmentsGeometry(); geo.setPositions(pos);
      for (const [w, o] of [[width * 4.2, opacity * 0.14], [width * 2, opacity * 0.22], [width, opacity]] as const) {
        const m = new LineMaterial({ color: ink.getHex(), linewidth: w, transparent: true, opacity: o, depthWrite: false, depthTest: !over });
        mats.push({ m, base: o });
        const l = new LineSegments2(geo, m);
        // Foreground drawn over the water, and kept out of its reflection
        // (layer 1: the main camera sees it, the mirror does not).
        if (over) { l.renderOrder = 10; l.layers.set(1); }
        g.add(l);
      }
      return g;
    };
    // A part's frame-px points, placed in the world on its plane.
    const place = (pts: number[], plane: number) => {
      const out: number[] = [];
      for (let i = 0; i < pts.length; i += 3) out.push(...toWorld(pts[i], pts[i + 1], pts[i + 2], plane));
      return out;
    };
    const object = (name: string, p: Part, strength: number, plane: number) => {
      const g = new THREE.Group(); g.name = name;
      g.add(lines(place(p.primary, plane), 1.9, strength), lines(place(p.secondary, plane), 1.25, 0.92 * strength), lines(place(p.detail, plane), 0.8, 0.75 * strength));
      if (p.front?.length) g.add(lines(place(p.front, plane), 0.9, 0.8 * strength, true));
      // the woods' soft mass: a faint tint of the ink, behind the lines
      if (p.fill?.length) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(place(p.fill, plane), 3));
        const m = new THREE.MeshBasicMaterial({ color: ink, transparent: true, opacity: 0.11 * strength, depthWrite: false, side: THREE.DoubleSide });
        mats.push({ m, base: 0.11 * strength });
        g.add(new THREE.Mesh(geo, m));
      }
      scene.add(g);
      return g;
    };
    object('bridge', bridge(), 1, DEPTH.bridge);
    object('near-banks', banks(), 0.85, DEPTH.banks);
    // the far hills barely reflect in the video: kept out of the mirror
    object('far-hills', hills(), 0.6, DEPTH.hills).traverse((o) => o.layers.set(1));
    const WATER_Y = ((FRAME.ay - WATER_AT_BRIDGE) * D) / F;      // the water's height (below the camera)

    // Water: a real mirror at y = 0.
    const waterShader = {
      name: 'PontaWater',
      uniforms: { color: { value: navy }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 }, uAlpha: { value: 1 }, uInk: { value: ink }, uShore: { value: DEPTH.hills * D } },
      vertexShader: WATER_VERT, fragmentShader: WATER_FRAG,
    };
    const water = new Reflector(new THREE.PlaneGeometry(20000, 20000), {
      textureWidth: 1024, textureHeight: 1024, clipBias: 0.003, color: navy, shader: waterShader,
    });
    water.name = 'water';
    water.rotation.x = -Math.PI / 2;
    water.position.y = WATER_Y;
    scene.add(water);
    const waterUniforms = (water.material as THREE.ShaderMaterial).uniforms;
    // the far water line, between the rock banks (as in the video); it lies
    // on the water, so it is drawn over it and kept out of the mirror
    const waterLine = lines([...toWorld(330, FRAME_WATER + 1.5, 0, DEPTH.hills), ...toWorld(1590, FRAME_WATER + 1.5, 0, DEPTH.hills)], 2.6, 0.6, true);
    waterLine.name = 'water-line';
    scene.add(waterLine);

    const reduced = reducedMotion();
    let W = 1, H = 1, t = 0, mouse = 0, mouseTo = 0;
    const layout = () => {
      W = host.clientWidth || 1; H = host.clientHeight || 1;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      // Cover: the frame on screen at scale k (portrait: the arch just wider
      // than the screen), centred; the camera's axis on the zoom's centre.
      const k = W < H ? (W * 2.1) / FRAME.w : Math.max(W / FRAME.w, H / FRAME.h);
      camera.zoom = (k * FRAME.h) / H;
      const ax = W / 2 + (FRAME.ax - FRAME.w / 2) * k, ay = H / 2 + (FRAME.ay - FRAME.h / 2) * k;
      camera.setViewOffset(W, H, W / 2 - ax, H / 2 - ay, W, H);
      camera.updateProjectionMatrix();
      mats.forEach(({ m }) => { if (m instanceof LineMaterial) m.resolution.set(W, H); });
      (water as unknown as { getRenderTarget: () => THREE.WebGLRenderTarget }).getRenderTarget().setSize(Math.min(2048, W * 1.2), Math.min(2048, H * 1.2));
    };
    const render = () => {
      // Moving in: the bridge's scale s needs the camera to travel D (1 - 1/s).
      const travel = D * (1 - 1 / Math.max(1, state.zoom));
      camera.position.set(mouse * 10, 0, -travel);
      camera.lookAt(mouse * 3, 0, -travel - 1000);
      mats.forEach(({ m, base }) => { m.opacity = base * state.alpha; });
      waterUniforms.uTime.value = t;
      waterUniforms.uAlpha.value = state.alpha;
      renderer.render(scene, camera);
    };

    let raf = 0, visible = false, last = performance.now();
    const motion = document.getElementById(host.dataset.motionTarget ?? '') ?? host;
    const paused = () => motion.dataset.userPaused === 'true';
    const loop = (now: number) => {
      if (!host.isConnected) { raf = 0; renderer.dispose(); return; }
      const dt = Math.min(now - last, 64) / 1000; last = now;
      if (!paused()) t += dt;
      if (!paused()) mouse += (mouseTo - mouse) * (1 - Math.exp(-dt * 2));   // the sway stops too
      render();
      raf = visible && !document.hidden && !reduced ? requestAnimationFrame(loop) : 0;
    };
    const start = () => { if (!raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    layout(); render();
    // The still picture (the scene's first frame) shows until now: fade over it.
    const poster = host.querySelector<HTMLElement>('[data-hero-poster]');
    if (poster) {
      const c = renderer.domElement;
      c.style.opacity = '0';
      requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transition = 'opacity 0.5s linear'; c.style.opacity = '1'; }));
      window.setTimeout(() => { poster.style.visibility = 'hidden'; }, 900);
    }
    new ResizeObserver(() => { layout(); render(); }).observe(host);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(host);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) start(); });
    if (!reduced && matchMedia('(pointer: fine)').matches) {
      window.addEventListener('pointermove', (e) => { mouseTo = (e.clientX / window.innerWidth - 0.5) * 2; }, { passive: true });
    }
    host.heroBridge = { state, scene, set(next) { Object.assign(state, next); render(); } };
    if (standIn) standIn.set = host.heroBridge.set;
  });
}
