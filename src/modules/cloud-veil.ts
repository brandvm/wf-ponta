// Cloud veil: drifting cloud drawn by a WebGL shader over whatever sits
// behind it (the home hero's line bridge). Clouds move left to right and
// are thickest across a band (where the bridge is), so they hide most of
// it, with gaps that slowly open and close.
//
// Markup: an element with [data-cloud-veil] (absolute, over the scene). The
// module adds a <canvas> inside it. Options (data attributes):
//   data-cloud-cover="0.7"   how much of the band the cloud covers (0–1)
//   data-cloud-speed="1"     drift speed (0 = still)
//   data-cloud-band="0.3 0.85"  top and bottom of the thick band (0–1 of
//                            the height); above and below it thins out
// Colours come from CSS custom properties on the element, so a combo class
// sets them in the Designer:
//   --cloud-light  the lit tops of the cloud
//   --cloud-dark   the cloud's body (close to the background)
//
// The intro: the cloud starts closed (covering everything) and parts to its
// cover (or one given) with el.cloudVeil.part(seconds, delay, cover); and
// el.cloudVeil.to(cover, seconds, delay) changes the cover later.
// Pause: [data-user-paused="true"] on the element (the video-toggle button)
// stops the drift; the frame stays. Runs only while on screen and the tab
// is visible. Reduced motion: one still frame at the final cover. Without
// WebGL nothing is drawn and what is behind shows.
import { gsap, ease, reducedMotion } from './motion/core';

import { hasGpu } from './gpu';

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform float uCover;   // 0–1, after the intro
uniform float uClosed;  // 1 = fully closed (intro start), 0 = at cover
uniform vec2 uBand;     // thick band, top and bottom (0–1, from the top)
uniform vec3 uLight;
uniform vec3 uDark;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + vec2(17.1, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec2 screen = vec2(vUv.x, 1.0 - vUv.y);
  float aspect = uRes.x / uRes.y;
  // Clouds wider than tall, drifting to the right (sample further left
  // as time goes on); the warp drifts more slowly, so shapes evolve.
  vec2 p = vec2(screen.x * aspect, screen.y) * vec2(1.6, 2.6);
  float t = uTime;
  vec2 drift = vec2(-t * 0.045, 0.0);
  vec2 q = vec2(fbm(p + drift * 0.6 + vec2(0.0, t * 0.01)), fbm(p + drift * 0.6 + vec2(5.2, 1.3)));
  float n = fbm(p + drift + 1.7 * q);
  float detail = fbm(p * 2.3 + drift * 1.8 + q);

  // Thick across the band, thinner above and below it.
  float band = smoothstep(uBand.x - 0.25, uBand.x, screen.y) * (1.0 - smoothstep(uBand.y, uBand.y + 0.2, screen.y));
  float cover = mix(uCover * 0.45, uCover, band);
  cover = mix(cover, 1.15, uClosed);
  float th = 1.0 - cover;
  float d = smoothstep(th - 0.12, th + 0.22, n + detail * 0.12);

  // Lit tops: brighter where the cloud is densest, darker in its folds.
  float lit = smoothstep(0.35, 0.95, n + 0.25 * detail) * (0.55 + 0.45 * (1.0 - screen.y));
  vec3 col = mix(uDark, uLight, lit * 0.55);
  float a = d * (0.82 + 0.18 * detail);
  // Dither so the soft gradients don't band.
  a += (hash(gl_FragCoord.xy + t) - 0.5) / 255.0;
  gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
}
`;

type Veil = {
  part: (seconds: number, delay?: number, cover?: number) => void;
  to: (cover: number, seconds: number, delay?: number) => void;
};
declare global { interface HTMLElement { cloudVeil?: Veil } }

function colour(el: Element, name: string, fallback: [number, number, number]): [number, number, number] {
  const probe = document.createElement('i');
  probe.style.color = getComputedStyle(el).getPropertyValue(name).trim();
  if (!probe.style.color) return fallback;
  el.appendChild(probe);
  const m = getComputedStyle(probe).color.match(/[\d.]+/g);
  probe.remove();
  return m ? [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255] : fallback;
}

function shader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'cloud shader');
  return s;
}

export function initCloudVeil(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-cloud-veil]').forEach((host) => {
    if (host.querySelector('canvas') || !hasGpu()) return;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, alpha: true, powerPreference: 'low-power' });
    if (!gl) return;
    host.appendChild(canvas);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u('uRes'), uTime = u('uTime'), uCover = u('uCover'), uClosed = u('uClosed'), uBand = u('uBand'), uLight = u('uLight'), uDark = u('uDark');

    const reduced = reducedMotion();
    const speed = Number(host.dataset.cloudSpeed ?? 1);
    const band = (host.dataset.cloudBand ?? '0.3 0.85').split(/\s+/).map(Number);
    const state = { closed: 0, cover: Number(host.dataset.cloudCover ?? 0.7) };
    gl.uniform2f(uBand, band[0] ?? 0.3, band[1] ?? 0.85);
    const setColours = () => {
      gl.uniform3fv(uLight, colour(host, '--cloud-light', [0.95, 0.95, 0.93]));
      gl.uniform3fv(uDark, colour(host, '--cloud-dark', [0.17, 0.26, 0.35]));
    };
    setColours();
    const resize = () => {
      // Half resolution: cloud is soft, and the canvas is screen-sized.
      const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.5;
      const w = Math.max(1, Math.round(host.clientWidth * scale)), h = Math.max(1, Math.round(host.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };
    // A random start, so the clouds aren't the same on every visit.
    let clock = Math.random() * 200, last = performance.now();
    const draw = () => {
      gl.uniform1f(uTime, clock);
      gl.uniform1f(uCover, state.cover);
      gl.uniform1f(uClosed, state.closed);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    let raf = 0, visible = false;
    const paused = () => host.dataset.userPaused === 'true';
    const loop = (now: number) => {
      if (!host.isConnected) { raf = 0; gl.getExtension('WEBGL_lose_context')?.loseContext(); return; }
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      if (!paused()) clock += dt * speed;
      draw();
      raf = visible && !document.hidden && !reduced && (!paused() || gsap.isTweening(state)) ? requestAnimationFrame(loop) : 0;
    };
    const start = () => { if (!raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    resize();
    draw();
    host.setAttribute('data-veil-ready', '');
    new ResizeObserver(() => { resize(); draw(); }).observe(host);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(host);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) start(); });
    // The pause button flips data-user-paused: restart the loop on play.
    new MutationObserver(() => { if (!paused()) start(); }).observe(host, { attributes: true, attributeFilter: ['data-user-paused'] });
    host.cloudVeil = {
      part(seconds, delay = 0, cover) {
        if (reduced) { state.closed = 0; draw(); return; }
        state.closed = 1;
        if (cover !== undefined) state.cover = cover;
        draw();
        gsap.to(state, { closed: 0, duration: seconds, delay, ease, onStart: start });
      },
      to(cover, seconds, delay = 0) {
        if (reduced) { state.cover = cover; draw(); return; }
        gsap.to(state, { cover, duration: seconds, delay, ease, onStart: start });
      },
    };
  });
}
