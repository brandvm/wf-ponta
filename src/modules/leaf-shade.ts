// Leaf shade: the leaf-shadow texture rendered by a WebGL shader so the
// shade moves very slightly, like leaves in a breeze over a wall in
// Winter Park. A background for sections (hero first).
//
// Markup: an element with [data-leaf-shade] (the S Shade class: fills its
// section, behind the content). The module adds a <canvas> inside it.
// Options (data attributes on it):
//   data-leaf-shade="/images/textures/leaf-shade-hd.webp"  the texture (HD)
//   data-shade-speed="1"    motion speed (0 = still)
//   data-shade-soft="1"     edge softness, in texture pixels × 2.5
//   data-shade-sticky       on a tall (pinned) section: the canvas is a
//                           screen tall and stays on screen (CSS sticky)
// Colours come from the Shade variable collection in Webflow (base = light,
// mode Dark on S Shade Is Dark):
//   Light   where light falls between the leaves
//   Ink     the leaves' shadow
//   Amount  how dark the shadow gets (0–1)
//
// The texture: white = light, grey = shadow. The shader
//   1. covers the canvas with it (like background-size: cover), with a
//      slight parallax towards the cursor. The canvas is the element's full
//      width at the photo's proportions, capped at the element's height, so
//      on a tall section the leaves keep their size along the top and fade
//      out below (data-shade-fit) rather than being blown up to fill it;
//   2. wind: a gust strength that rises and falls slowly (never loops);
//   3. the branch sways around a pivot above the top-left corner, and the
//      tips move more than the base, as on a real plant;
//   4. leaves: slow fbm noise bends each cluster, a finer, faster rustle
//      rides on top while a gust blows;
//   5. the cursor is a light breeze: leaves near it are pushed aside,
//      more when the cursor moves, then settle back;
//   6. soft shade: a 12-tap disc blur whose radius grows a little in a gust
//      (leaves lifting away from the wall blur their shadow);
//   7. the photo's own tonal range (measured on load) maps to
//      --shade-light → --shade-ink, dithered so gradients don't band.
// Renders at devicePixelRatio (up to 2). Runs only while on screen and the
// tab is visible; with prefers-reduced-motion it draws one still frame and
// ignores the cursor. Without WebGL nothing is drawn and the section's own
// background shows.
// WebGL contexts are few (Chrome keeps ~16 per page, iframes included, and
// drops the oldest past that): a shade holds one only while within half a
// screen of the viewport, and gives it back further away. With reduced
// motion the still frame is copied to a plain 2D canvas and the context
// given back at once (the prototype canvas's Full page view runs pages so).

import { hasGpu } from './gpu';

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;      // canvas size, px
uniform vec2 uImg;      // texture size, px
uniform float uTime;
uniform float uSoft;
uniform vec3 uLight;
uniform vec3 uInk;
uniform float uAmount;
uniform vec2 uTone;     // texture luminance: light, shadow
uniform vec2 uMouse;    // cursor, 0–1 over the element (eased)
uniform float uStir;    // cursor speed, eased (0–1)

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { return noise(p) * 0.6 + noise(p * 2.03 + 7.1) * 0.3 + noise(p * 4.1 + 3.7) * 0.1; }

float lum(vec2 uv) { return dot(texture2D(uTex, clamp(uv, 0.001, 0.999)).rgb, vec3(0.299, 0.587, 0.114)); }

void main() {
  float t = uTime;
  vec2 screen = vec2(vUv.x, 1.0 - vUv.y);
  float aspect = uRes.x / uRes.y;

  // 1. Cover, zoomed 8% so movement never shows an edge; parallax
  float ri = uImg.x / uImg.y;
  vec2 scale = (aspect > ri ? vec2(1.0, ri / aspect) : vec2(aspect / ri, 1.0)) * 0.92;
  vec2 uv = (screen - 0.5) * scale + 0.5;
  uv -= (uMouse - 0.5) * 0.008;

  // 2. Wind: slow gusts
  float gust = 0.35 + 0.65 * smoothstep(0.15, 0.95, fbm(vec2(t * 0.07, 1.7)));

  // 3. Branch sway around a pivot up-left; tips move more
  vec2 pivot = vec2(-0.3, -0.4);
  vec2 d = uv - pivot;
  float tip = smoothstep(0.0, 1.2, length(d));
  float a = (sin(t * 0.45) * 0.6 + sin(t * 0.97 + 1.3) * 0.4) * 0.016 * gust * (0.6 + 0.4 * tip);
  uv = pivot + mat2(cos(a), -sin(a), sin(a), cos(a)) * d;

  // 4. Leaves: clusters bend, a rustle rides on top in a gust
  vec2 q = uv * 2.2;
  vec2 bend = vec2(fbm(q + vec2(t * 0.16, 0.0)), fbm(q + vec2(4.3, t * 0.13))) - 0.5;
  vec2 rustle = vec2(noise(uv * 9.0 + t * 0.9), noise(uv * 9.0 + 3.1 - t * 0.8)) - 0.5;
  uv += bend * 0.024 * tip * (0.5 + gust) + rustle * 0.004 * gust;

  // 5. Cursor breeze
  vec2 m = (screen - uMouse) * vec2(aspect, 1.0);
  float near = exp(-dot(m, m) * 4.0);
  uv += (m / (length(m) + 0.15)) * near * (0.004 + 0.022 * uStir) * vec2(1.0 / aspect, 1.0);

  // 6. Soft shade: 12-tap disc blur
  vec2 r = uSoft * (1.0 + 0.5 * gust) / uImg;
  float l = lum(uv) * 0.16;
  l += (lum(uv + r * vec2( 1.0, 0.0)) + lum(uv + r * vec2(-1.0, 0.0)) + lum(uv + r * vec2(0.0, 1.0)) + lum(uv + r * vec2(0.0, -1.0))) * 0.09;
  l += (lum(uv + r * vec2( 1.4, 1.4)) + lum(uv + r * vec2(-1.4, 1.4)) + lum(uv + r * vec2(1.4, -1.4)) + lum(uv + r * vec2(-1.4, -1.4))) * 0.065;
  l += (lum(uv + r * vec2( 2.2, 0.6)) + lum(uv + r * vec2(-2.2, -0.6)) + lum(uv + r * vec2(-0.6, 2.2)) + lum(uv + r * vec2(0.6, -2.2))) * 0.055;

  // 7. Photo's tonal range → colours, dithered
  float shadow = clamp((uTone.x - l) / max(uTone.x - uTone.y, 0.05), 0.0, 1.0);
  shadow = smoothstep(0.0, 1.0, shadow);
  vec3 col = mix(uLight, uInk, shadow * uAmount);
  col += (hash(gl_FragCoord.xy + fract(t)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

// The texture's light and shadow levels (98th and 4th percentile luminance),
// so the photo's own gradients are kept rather than clipped.
function tone(img: HTMLImageElement): [number, number] {
  const c = document.createElement('canvas');
  c.width = 200; c.height = Math.round((200 * img.naturalHeight) / img.naturalWidth);
  const x = c.getContext('2d');
  if (!x) return [1, 0.5];
  x.drawImage(img, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  const ls: number[] = [];
  for (let i = 0; i < d.length; i += 4) ls.push((d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255);
  ls.sort((a, b) => a - b);
  return [ls[Math.floor(ls.length * 0.98)], ls[Math.floor(ls.length * 0.04)]];
}

function colour(el: Element, name: string, fallback: [number, number, number]): [number, number, number] {
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  if (!v) return fallback;
  const probe = document.createElement('span');
  probe.style.color = v;
  document.body.appendChild(probe);
  const m = getComputedStyle(probe).color.match(/[\d.]+/g);
  probe.remove();
  return m ? [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255] : fallback;
}

function shader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
  return s;
}

type Gl = {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  u: (n: string) => WebGLUniformLocation | null;
};

export function initLeafShade(root: ParentNode = document) {
  // No graphics chip: one still frame, drawn small (soft shadows hide it).
  // Light motion (data-motion="light") draws one still frame, as reduced motion does.
  const reduced = !!document.querySelector('[data-motion="light"]') || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !hasGpu();
  root.querySelectorAll<HTMLElement>('[data-leaf-shade]').forEach((host) => {
    const speed = Number(host.dataset.shadeSpeed ?? 1);
    const soft = Number(host.dataset.shadeSoft ?? 1) * 2.5;
    // Cursor: eased towards the pointer; stir follows its speed and decays.
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, stir: 0, push: 0 };
    const follow = !reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (follow) window.addEventListener('pointermove', (e) => {
      const b = host.getBoundingClientRect();
      const nx = (e.clientX - b.left) / b.width, ny = (e.clientY - b.top) / b.height;
      mouse.push = Math.min(1, mouse.push + Math.hypot(nx - mouse.tx, ny - mouse.ty) * 8);
      mouse.tx = nx; mouse.ty = ny;
    }, { passive: true });
    let loaded = false;
    let near = false;
    let visible = false;
    let raf = 0;
    let cur: Gl | null = null;
    let still: HTMLCanvasElement | null = null;
    const t0 = performance.now() - 40000 * Math.random(); // a different moment per section

    const img = new Image();
    img.crossOrigin = 'anonymous'; // the texture is on Webflow's CDN; WebGL refuses it otherwise
    img.decoding = 'async';

    const setColours = (c: Gl) => {
      c.gl.uniform3fv(c.u('uLight'), colour(host, '--_shade---light', [0.17, 0.26, 0.35]));
      c.gl.uniform3fv(c.u('uInk'), colour(host, '--_shade---ink', [0.09, 0.18, 0.31]));
      c.gl.uniform1f(c.u('uAmount'), Number(getComputedStyle(host).getPropertyValue('--_shade---amount')) || 1);
    };
    const resize = (c: Gl) => {
      const dpr = hasGpu() ? Math.min(window.devicePixelRatio || 1, 2) : 0.35;
      // Full width at the photo's own proportions, never taller than the
      // section: a tall section gets the leaves at their natural size along
      // its top (data-shade-fit: the foot fades out) instead of a blown-up
      // crop; one up to 20% taller than the photo is still covered (a fade
      // over a sliver would only look like a mistake). At least a screen
      // tall, so a narrow (phone) screen doesn't get a thin strip.
      const natural = img.naturalWidth ? Math.max(host.clientWidth * (img.naturalHeight / img.naturalWidth), window.innerHeight) : host.clientHeight;
      // data-shade-sticky: a screen tall, held on screen by CSS (sticky).
      const sticky = host.hasAttribute('data-shade-sticky');
      const fit = !sticky && host.clientHeight > natural * 1.2;
      const cssH = sticky ? Math.min(host.clientHeight, window.innerHeight) : fit ? natural : host.clientHeight;
      host.toggleAttribute('data-shade-fit', fit);
      const w = Math.max(1, Math.round(host.clientWidth * dpr)), h = Math.max(1, Math.round(cssH * dpr));
      if (c.canvas.width !== w || c.canvas.height !== h) { c.canvas.width = w; c.canvas.height = h; }
      c.gl.viewport(0, 0, w, h);
      c.gl.uniform2f(c.u('uRes'), w, h);
    };
    const draw = (c: Gl, now: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.035;
      mouse.y += (mouse.ty - mouse.y) * 0.035;
      mouse.stir += (mouse.push - mouse.stir) * 0.07;
      mouse.push *= 0.94;
      c.gl.uniform2f(c.u('uMouse'), mouse.x, mouse.y);
      c.gl.uniform1f(c.u('uStir'), mouse.stir);
      c.gl.uniform1f(c.u('uTime'), ((now - t0) / 1000) * speed);
      c.gl.drawArrays(c.gl.TRIANGLES, 0, 3);
    };

    // Give the context back and take the canvas away.
    const unmount = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (!cur) return;
      cur.gl.getExtension('WEBGL_lose_context')?.loseContext();
      cur.canvas.remove();
      cur = null;
    };
    // A canvas with its own context, the photo as a texture, one frame drawn.
    const mount = () => {
      if (cur || !loaded) return;
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
      if (!gl) return;
      const prog = gl.createProgram()!;
      gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const c: Gl = { gl, canvas, u: (n) => gl.getUniformLocation(prog, n) };
      gl.uniform2f(c.u('uImg'), img.naturalWidth, img.naturalHeight);
      gl.uniform1f(c.u('uSoft'), soft);
      gl.uniform2fv(c.u('uTone'), tone(img));
      setColours(c);
      resize(c);
      draw(c, performance.now());
      cur = c;
      if (reduced) {
        // One still frame: copied (in the same task, before the buffer is
        // cleared) to a 2D canvas that takes the shade's place.
        const flat = document.createElement('canvas');
        flat.setAttribute('aria-hidden', 'true');
        flat.width = canvas.width; flat.height = canvas.height;
        flat.getContext('2d')?.drawImage(canvas, 0, 0);
        unmount();
        still?.remove();
        still = flat;
        host.appendChild(flat);
      } else {
        host.appendChild(canvas);
        start();
      }
      host.dataset.shadeReady = '';
    };

    // A shade inside something hidden with visibility (the closed menu, the
    // page-transition panel) still intersects: skip drawing it.
    const shown = () => (host.checkVisibility ? host.checkVisibility({ visibilityProperty: true } as CheckVisibilityOptions) : true);
    const loop = (now: number) => {
      // Removed from the page (a replayed demo): stop and free the context.
      if (!host.isConnected) { unmount(); return; }
      if (cur && shown()) draw(cur, now);
      raf = cur && visible && !document.hidden && speed > 0 ? requestAnimationFrame(loop) : 0;
    };
    const start = () => { if (cur && !raf && !reduced) raf = requestAnimationFrame(loop); };

    img.onload = () => { loaded = true; if (near) mount(); };
    // The texture is large: asked for once the page has loaded, and only
    // when the shade is near.
    const load = () => {
      if (img.src) return;
      const get = () => { img.src = host.dataset.leafShade || '/images/textures/leaf-shade-hd.webp'; };
      if (document.readyState === 'complete') get(); else window.addEventListener('load', get, { once: true });
    };

    // Resizing can cross a breakpoint where the class sets other colours;
    // a still frame is drawn again.
    let redo = 0;
    new ResizeObserver(() => {
      if (cur) { setColours(cur); resize(cur); draw(cur, performance.now()); return; }
      if (still && reduced) { clearTimeout(redo); redo = window.setTimeout(() => { if (near) mount(); }, 200); }
    }).observe(host);
    // Near (half a screen around the viewport): hold a context; further away
    // give it back. Visible: animate.
    new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      if (near) { load(); mount(); }
      else if (!reduced) unmount();
    }, { rootMargin: '50% 0px' }).observe(host);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(host);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) start(); });
  });
}
