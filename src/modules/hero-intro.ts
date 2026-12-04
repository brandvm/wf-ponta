// Home hero, after the designer's "Ponta Intro" (2026-12-03), shortened to
// about 5 s and without its loading counter.
//
// [data-intro] (html.is-hero-intro shows it, set before the first paint): clouds
// (WebGL, [data-intro-clouds]) part over a line bridge (SVG), the bridge
// becomes the Ponta logo, the logo flies into the nav, the nav opens from it.
// [data-hero-arch]: the photo arch rises and its dotted outline is drawn from
// the top down both sides; then the photo drifts and a light runs down the
// dots until paused (data-user-paused on [data-hero-arch-frame]).
// The hero's text waits on its own data-reveal-delay; with no intro it
// doesn't wait. The intro always ends (6 s of real time on screen).
import { gsap, ease, $$, reducedMotion, wait, heroStill, lightMotion } from './motion/core';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { hasGpu } from './gpu';
import { DRAWING } from './hero-intro-drawing';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sstep = (a: number, b: number, v: number) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };

const CLOUDS = `precision highp float;
uniform vec2 uRes;uniform float uTime;uniform float uR;
vec3 perm(vec3 x){return mod(((x*34.0)+1.0)*x,289.0);}
float sn(vec2 v){const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod(i,289.0);
vec3 p=perm(perm(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);m=m*m;m=m*m;
vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;
m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.*dot(m,g);}
float D(vec2 q,float t,int o){
vec2 w=vec2(sn(q*.33+vec2(0.,t*.03)),sn(q*.33+vec2(4.7,2.1)-t*.025));q+=.22*w;
float v=0.,a=.5;mat2 r=mat2(.8,-.6,.6,.8);
for(int i=0;i<6;i++){if(i>=o)break;float n=sn(q);v+=a*(i<3?abs(n)*2.-1.:n);q=r*q*2.03+vec2(1.7,9.2);a*=.5;}
return v*.5+.62;}
vec4 layer(vec2 p,float t,float e,float sc,vec2 dr,vec2 side,float zoom,float split,float seed,vec3 sun,vec3 shd,float cover){
vec2 q=p/(1.+zoom*e*e);q.x-=p.x/(abs(p.x)+.3)*e*split;q-=side*e;q=q*sc+dr*t+seed;
float d=D(q,t,5);
float th=mix(cover,1.08,e)+e*.32*(1.-smoothstep(0.,1.1,length(p*vec2(.75,1.))));
float a=smoothstep(th,th+.3,d);
vec2 L=normalize(vec2(.4,.9))*.055;
float occ=smoothstep(.4,.95,D(q+L,t,4))+smoothstep(.4,.95,D(q+L*2.6,t,3))*.8;
float lit=exp(-occ*1.05);lit=mix(lit,1.,(1.-smoothstep(.35,.75,d))*.5);
float thin=1.-smoothstep(th,th+.55,d);
vec3 col=mix(shd,sun,lit);col=mix(col,sun*1.02,thin*.6*step(.001,e));
return vec4(col*a,a);}
void main(){
vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;float t=uTime,r=uR;
float eN=clamp(r/.8,0.,1.),eM=clamp((r-.08)/.84,0.,1.),eF=clamp((r-.16)/.84,0.,1.);
vec4 f=layer(p,t,eF,1.1,vec2(-.05,.004),vec2(.32,-.1),.8,.35,3.1,vec3(.93,.94,.96),vec3(.50,.57,.70),-.35);
vec4 m=layer(p,t,eM,1.7,vec2(-.085,.006),vec2(-.38,.16),1.8,.6,7.7,vec3(.985,.982,.975),vec3(.60,.66,.77),.12);
vec4 n=layer(p,t,eN,2.5,vec2(-.14,-.004),vec2(0.,-.12),3.8,.95,12.3,vec3(1.,.997,.99),vec3(.68,.73,.82),.3);
vec4 acc=f;acc=m+acc*(1.-m.a);acc=n+acc*(1.-n.a);
float glow=1.-smoothstep(0.,1.2,length(p-vec2(.15,.55)));
acc.rgb+=vec3(.05,.045,.03)*glow*acc.a;
float hz=(1.-smoothstep(0.,.6,r))*.28;
gl_FragColor=vec4(vec3(.95,.955,.965)*hz,hz)+acc*(1.-hz);}`;

function clouds(cv: HTMLCanvasElement) {
  if (!hasGpu()) return null;
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const shader = (type: number, src: string) => { const o = gl.createShader(type)!; gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, CLOUDS));
  gl.linkProgram(prog);
  const free = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { free(); return null; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(prog, 'uRes'), uTime = gl.getUniformLocation(prog, 'uTime'), uR = gl.getUniformLocation(prog, 'uR');
  const t0 = performance.now();
  return {
    free,
    draw(reveal: number) {
      const q = Math.min(1, Math.max(0.42, 680 / Math.max(innerWidth, innerHeight)));
      const w = Math.round(innerWidth * q), h = Math.round(innerHeight * q);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h); gl.uniform1f(uTime, (performance.now() - t0) / 1000 + reveal * 4); gl.uniform1f(uR, reveal);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      cv.style.backgroundImage = 'none';
    },
  };
}

// The arch: its entrance, its idle motion, and (as on About, arch-expand) the
// scroll: while the hero is pinned ([data-hero-pin], a track taller than the
// screen, its stage sticky) the dome rises, flattens halfway, turns into a cap
// hanging into the photo and pulls up until the photo fills the screen.
// Without the script or with reduced motion the CSS arch stays as it is. The
// module cuts the frame with one clip-path path(), written whole each frame and
// reaching outside its box; the photo grows with it.
const inOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function heroArch() {
  const wrap = document.querySelector<HTMLElement>('[data-hero-arch]');
  const frame = wrap?.querySelector<HTMLElement>('[data-hero-arch-frame]');
  const media = wrap?.querySelector<HTMLImageElement>('[data-hero-arch-media]');
  const flow = wrap?.querySelector<SVGLinearGradientElement>('[data-ring-flow]');
  const path = wrap?.querySelector<SVGPathElement>('[data-ring-path]');
  const section = wrap?.closest<HTMLElement>('section');
  const stage = wrap?.parentElement; // as large as the hero's stage
  if (!wrap || !frame || !media || !flow || !path || !section || !stage) return null;
  const track = section.querySelector<HTMLElement>('[data-hero-pin]');
  const shade = frame.querySelector<HTMLElement>('[data-hero-arch-shade]');
  const content = section.querySelector<HTMLElement>('[data-hero-content]');
  const pour = $$<SVGPathElement>('[data-ring-pour]', wrap);
  const dots = path.parentElement as unknown as SVGGElement;
  const ring = Array.from(wrap.children).filter((el) => el !== frame);
  const len = path.getTotalLength();
  const st = { pour: 1, glint: 0, rise: 0, z: 1.03, dx: 0, q: 0, after: 0 };
  const light = (c: number) => { flow.setAttribute('y1', String(c - 130)); flow.setAttribute('y2', String(c + 130)); };
  const drawRing = () => {
    pour.forEach((p) => p.setAttribute('stroke-dashoffset', String(1 - st.pour)));
    light(st.pour > 0 && st.pour < 1 ? path.getPointAtLength(len * st.pour).y - 50 : -400);
  };
  const draw = () => {
    const W = stage.clientWidth, H = stage.clientHeight;
    const so = stage.getBoundingClientRect(), wo = wrap.getBoundingClientRect();
    // The CSS arch inside its wrapper: 1200 × 545 of 1306 × 606.
    const aw = wo.width * 0.9188, ah = wo.height * 0.8994;
    const ax = wo.left - so.left + wo.width * 0.0406;
    const ay = wo.top - so.top + wo.height * 0.061 + ah * st.rise;
    const q = st.q, cx = ax + aw / 2;
    // The frame keeps its CSS box: the path and the photo reach outside it
    // (a box that moves or resizes counts as a layout shift, transforms don't).
    const fo = frame.getBoundingClientRect(), fx = fo.left - so.left, fy = fo.top - so.top;
    const top1 = -H * 0.06;
    const yC = lerp(ay, top1, q);
    const yE = yC + (1 - 2 * inOutCubic(q)) * (q < 0.5 ? ah : Math.min(H * 0.26, W * 0.18));
    const edge = -W * 0.006;
    const inStart = (1 - sstep(0, 0.4, q)) ** 2, inEnd = sstep(0.62, 1, q) ** 2;
    const left = edge + (ax - edge) * inStart + (W * 0.34 - edge) * inEnd;
    const right = W - left, far = W * 2, y0 = q < 0.5 ? H + 10 : top1 - 10;
    // Home's arch is pointier than an ellipse; it eases into About's curve.
    const m = sstep(0, 0.5, q), kv = lerp(0.385, 0.5523, m), kh = lerp(0.733, 0.5523, m);
    const f = (n: number) => n.toFixed(1);
    const X = (n: number) => f(n - fx), Y = (n: number) => f(n - fy);
    frame.style.clipPath = `path('M${X(-far)} ${Y(y0)}L${X(left)} ${Y(y0)}L${X(left)} ${Y(yE)}C${X(left)} ${Y(yE + (yC - yE) * kv)} ${X(cx - (cx - left) * kh)} ${Y(yC)} ${X(cx)} ${Y(yC)}C${X(cx + (right - cx) * kh)} ${Y(yC)} ${X(right)} ${Y(yE + (yC - yE) * kv)} ${X(right)} ${Y(yE)}L${X(right)} ${Y(y0)}L${X(W + far)} ${Y(y0)}L${X(W + far)} ${Y(H + 10)}L${X(-far)} ${Y(H + 10)}Z')`;
    // The photo: from filling the arch to filling the screen, always ahead of
    // the shape's edges.
    const iw = media.naturalWidth || 1920, ih = media.naturalHeight || 1080;
    const u = Math.min(1, q / 0.4), t = 1 - (1 - Math.max(u, u * u * (3 - 2 * u))) ** 2;
    const rest = Math.max(aw / iw, ah / ih), full = Math.max(W / iw, H / ih) * 1.03;
    const k = lerp(rest, full, t) * st.z * (1 + 0.04 * q);
    const w = iw * k, h = ih * k;
    const x = lerp(cx, W / 2, t) - w / 2 + st.dx * (1 - t);
    // Its top rides with the dome's crown, so the bridge stays in view, and is
    // in place before the cap's ends come in.
    const y = lerp(Math.min(ay - (h - ih * rest) * 0.3 * (1 - t), yC), yC, t) * (1 - sstep(0.3, 0.6, q)) + (H - h) * 0.4 * sstep(0.3, 0.6, q) + st.after / 3;
    if (shade) {
      const down = sstep(0.3, 0.6, q);
      const high = lerp(Math.max(ah, H - yC), H, down);
      shade.style.transform = `translate(${X(0)}px, ${Y(lerp(yC, 0, down))}px) scale(${(W / fo.width).toFixed(4)}, ${(high / fo.height).toFixed(4)})`;
    }
    Object.assign(media.style, { width: `${iw}px`, height: `${ih}px`, transform: `translate3d(${X(x)}px, ${Y(y)}px, 0) scale(${k.toFixed(5)})` });
    dots.setAttribute('opacity', String(Math.max(0, 1 - q * 6)));
    if (content) {
      const c = Math.min(1, q * 2.2);
      content.style.opacity = (1 - c).toFixed(3);
      content.style.transform = c ? `translate3d(0, ${f(-c * H * 0.06)}px, 0)` : '';
      content.style.visibility = c === 1 ? 'hidden' : '';
    }
  };
  // Hands the arch over from CSS to the module.
  const take = () => {
    Object.assign(frame.style, { maskImage: 'none', webkitMaskImage: 'none', overflow: 'visible' });
    if (shade) shade.style.transformOrigin = '0 0';
    Object.assign(media.style, { position: 'absolute', left: '0', top: '0', maxWidth: 'none', transformOrigin: '0 0' });
    draw();
    new ResizeObserver(draw).observe(stage);
    if (!media.complete) media.addEventListener('load', draw, { once: true });
    if (!track) return;
    gsap.registerPlugin(ScrollTrigger);
    const pinned = () => track.offsetHeight - window.innerHeight > 10;
    gsap.to(st, {
      q: 1, ease: 'none', onUpdate: draw,
      scrollTrigger: { trigger: track, start: 'top top', end: () => `+=${Math.max(1, (track.offsetHeight - window.innerHeight) * 0.85)}`, scrub: 0.4, invalidateOnRefresh: true },
      // A phone on its side: nothing is pinned, the arch stays.
      modifiers: { q: (v: number) => (pinned() ? v : 0) },
    });
    ScrollTrigger.create({ trigger: track, start: 'bottom bottom', end: 'bottom top', onUpdate: (self) => { st.after = pinned() ? self.progress * window.innerHeight : 0; draw(); } });
    window.addEventListener('load', () => ScrollTrigger.refresh());
  };
  const hide = () => { gsap.set(ring, { yPercent: 34, autoAlpha: 0 }); gsap.set(frame, { autoAlpha: 0 }); st.pour = 0; st.rise = 0.34; st.z = 1.3; drawRing(); take(); };
  const enter = () => gsap.timeline()
    .to(ring, { yPercent: 0, autoAlpha: 1, duration: 1.3, ease }, 0)
    .to(frame, { autoAlpha: 1, duration: 1.3, ease }, 0)
    .to(st, { rise: 0, duration: 1.3, ease, onUpdate: draw }, 0)
    .to(st, { z: 1.03, duration: 1.8, ease: 'power3.out', onUpdate: draw }, 0)
    .to(st, { pour: 1, duration: 1.4, ease: 'power2.inOut', onUpdate: drawRing }, 0.35);
  const idle = () => {
    if (lightMotion()) return; // still photo, no light along the dots
    const tl = gsap.timeline()
      .to(st, { z: 1.08, dx: -14, duration: 14, ease: 'sine.inOut', repeat: -1, yoyo: true, onUpdate: draw }, 0)
      .fromTo(st, { glint: 0 }, { glint: 1, duration: 3.8, ease: 'sine.inOut', repeat: -1, repeatDelay: 0.9, onUpdate: () => light(-170 + 960 * st.glint) }, 0);
    // Not while paused or off screen.
    let seen = true;
    const sync = () => { if (seen && frame.dataset.userPaused !== 'true') tl.play(); else tl.pause(); };
    new MutationObserver(sync).observe(frame, { attributes: true, attributeFilter: ['data-user-paused'] });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }).observe(stage);
    sync();
  };
  return { frame, hide, take, enter, idle };
}

export function initHeroIntro() {
  const root = document.documentElement;
  const layer = document.querySelector<HTMLElement>('[data-intro]');
  const arch = heroArch();
  const hero = arch?.frame.closest<HTMLElement>('section');
  if (!arch || !hero) { root.classList.remove('is-hero-intro'); return; }
  root.setAttribute('data-intro-run', '');
  if (reducedMotion()) { root.classList.remove('is-hero-intro'); layer?.remove(); return; }
  // Light motion (/reduced-animation): no intro, no pin, no takeover; the
  // hero's text and arch fade in together, the dotted line already drawn.
  if (lightMotion()) {
    root.classList.remove('is-hero-intro');
    layer?.remove();
    const parts = [...Array.from(arch.frame.parentElement?.children ?? []), ...hero.querySelectorAll<HTMLElement>('[data-hero-content] [data-reveal]')];
    gsap.fromTo(parts, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, ease: 'power1.out', delay: wait() + 0.1 });
    return;
  }
  if (heroStill()) {
    root.classList.remove('is-hero-intro');
    layer?.remove();
    arch.take();
    arch.idle();
    return;
  }

  const svg = layer?.querySelector<SVGSVGElement>('[data-intro-stage]');
  if (svg && !svg.childElementCount && root.classList.contains('is-hero-intro')) svg.innerHTML = DRAWING;
  const get = <T extends Element>(n: string) => layer?.querySelector<T>(`[data-intro-${n}]`) ?? null;
  const stage = get<SVGSVGElement>('stage'), world = get<SVGGElement>('world'), cam = get<SVGGElement>('cam');
  const deck = get<SVGPathElement>('deck'), deck2 = get<SVGPathElement>('deck-2'), line = get<SVGPathElement>('arch');
  const hangers = get<SVGGElement>('hangers'), supports = get<SVGGElement>('supports'), cv = get<HTMLCanvasElement>('clouds');
  const row1 = layer?.querySelector<SVGGElement>('[data-intro-row="1"]') ?? null, row2 = layer?.querySelector<SVGGElement>('[data-intro-row="2"]') ?? null;
  // Out of the page wrapper: the page transition moves that, and the layer
  // has to sit above the nav.
  if (layer) document.body.appendChild(layer);
  arch.hide();
  if (!root.classList.contains('is-hero-intro') || !layer || !stage || !world || !cam || !deck || !deck2 || !line || !hangers || !supports || !cv || !row1 || !row2) {
    // Already seen, or opened at a #section: the hero comes in at once.
    root.classList.remove('is-hero-intro');
    layer?.remove();
    hero.querySelectorAll<HTMLElement>('[data-reveal-delay]').forEach((el) => { el.dataset.revealDelay = String(Math.max(0, Number(el.dataset.revealDelay) - 3.4)); });
    arch.enter().delay(wait() + 0.3).eventCallback('onComplete', arch.idle);
    return;
  }

  try { sessionStorage.setItem('ponta-intro', '1'); } catch { /* storage blocked: plays every time */ }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  // The designer's drawing: a 1440 × 936 frame, the bridge mapped into it and
  // zoomed about (720, 510.5); the arch curve and deck line turn into the
  // logo's, then the whole drawing flies to the nav logo.
  const A = 0.92545, OY = 38.04, CX = 720, CY = 510.5;
  const BR = [[257, 536], [410, 400], [590, 326], [778, 326], [966, 326], [1146, 400], [1298, 536]];
  const L0 = [719.824, 381.398];
  const LG = [[587.488, 394.415], [587.488, 394.415], [652.329, 334], [720.14, 334], [787.951, 334], [852.792, 394.415], [852.792, 394.415]];
  const st = { reveal: 0, op: 0, cam: 0.62, mp: 0, jump: 0 };
  const jumpEase = gsap.parseEase('power3.inOut');
  const nav = document.querySelector<HTMLElement>('[data-nav-root]');
  const logo = nav?.querySelector<HTMLElement>('.logo') ?? null;
  let s = 1, ox = 0, oy = 0;
  const layout = () => {
    const W = innerWidth, H = innerHeight;
    s = W < 700 ? Math.min(W / 900, H / 936) : Math.min(W / 1440, H / 936);
    ox = (W - 1440 * s) / 2; oy = (H - 936 * s) / 2;
    stage.setAttribute('viewBox', `0 0 ${W} ${H}`);
    world.setAttribute('transform', `translate(${ox} ${oy}) scale(${s})`);
  };
  const sky = clouds(cv);
  const render = () => {
    const c = st.cam;
    cam.setAttribute('transform', `translate(${CX} ${CY}) scale(${c}) translate(${-CX} ${-CY}) translate(0 ${OY}) scale(${A})`);
    cam.style.opacity = deck.style.opacity = line.style.opacity = String(st.op);
    const sh = sstep(0.3, 1, st.mp), k = lerp(3.956, 1, sh), ax = lerp(720, L0[0], sh), ay = lerp(535.5, L0[1], sh), m = sstep(0, 0.48, st.mp);
    const P = BR.map(([x, y], i) => [
      lerp((x * A - CX) * c + CX, ax + (LG[i][0] - L0[0]) * k, m),
      lerp((y * A + OY - CY) * c + CY, ay + (LG[i][1] - L0[1]) * k, m)]);
    line.setAttribute('d', `M${P[0]}C${P[1]} ${P[2]} ${P[3]}C${P[4]} ${P[5]} ${P[6]}`);
    const dy = (536 * A + OY - CY) * c + CY;
    deck.setAttribute('d', `M${lerp(-ox / s - 40, ax + (561.324 - L0[0]) * k, m)} ${lerp(dy, ay, m)}H${lerp((innerWidth - ox) / s + 40, ax + (878.324 - L0[0]) * k, m)}`);
    const sw = String(lerp(1.5 * A * c, lerp(4, 5.056, sh), m));
    line.setAttribute('stroke-width', sw); deck.setAttribute('stroke-width', sw);
    if (st.jump > 0 && logo) {
      const r = logo.getBoundingClientRect();
      const T = Math.min(r.width / 519, r.height / 269), x0 = ox + 461 * s, y0 = oy + 331.47 * s;
      const p = jumpEase(st.jump), f = lerp(1, T / s, p);
      stage.style.transform = `translate(${lerp(x0, r.left + (r.width - 519 * T) / 2, p) - x0 * f}px,${lerp(y0, r.top + (r.height - 269 * T) / 2, p) - y0 * f}px) scale(${f})`;
    }
    if (st.reveal < 1) { if (sky) sky.draw(st.reveal); else cv.style.opacity = String(1 - st.reveal); }
    else cv.style.visibility = 'hidden';
  };
  layout(); render();
  window.addEventListener('resize', layout);
  gsap.ticker.add(render);

  const items = nav ? Array.from(nav.children).filter((el) => !el.contains(logo) && !el.matches('[data-nav-menu]') && el.getClientRects().length) : [];
  const mid = innerWidth / 2;
  const left = items.filter((el) => el.getBoundingClientRect().left < mid), right = items.filter((el) => !left.includes(el));
  gsap.set(left, { x: 40, autoAlpha: 0 }); gsap.set(right, { x: -40, autoAlpha: 0 });
  gsap.set(row1.children, { y: 80 }); gsap.set(row2.children, { y: 38 });
  const round = innerWidth > 767 ? ' round 32px' : '';
  const open = { v: 0 };
  if (nav) gsap.set(nav, { clipPath: `inset(0% 44.5% 0% 44.5%${round})`, opacity: 0 });

  let ended = false;
  const finish = () => {
    if (ended) return;
    ended = true;
    root.classList.remove('is-hero-intro', 'is-hero-intro-nav', 'is-hero-intro-logo');
    if (nav) gsap.set([nav, ...items], { clearProps: 'all' });
    gsap.ticker.remove(render);
    window.removeEventListener('resize', layout);
    sky?.free();
    layer.remove();
  };
  const d = wait();
  const tl = gsap.timeline({ delay: d, defaults: { ease: 'power3.out' } })
    .to(st, { reveal: 1, duration: 2.1, ease: 'sine.inOut' }, 0)
    .to(st, { op: 1, duration: 0.9, ease: 'power2.out' }, 0.1)
    .to(st, { cam: 1.35, duration: 2.2, ease: 'power2.inOut' }, 0)
    .to(hangers.children, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.45, ease: 'power3.inOut', stagger: { each: 0.018, from: 'center' } }, 1.45)
    .to(deck2, { y: -12, opacity: 0, duration: 0.4, ease: 'power2.inOut' }, 1.75)
    .to(supports.children, { y: 30, opacity: 0, duration: 0.4, ease: 'power2.in', stagger: 0.02 }, 1.5)
    .to(st, { mp: 1, duration: 1.1, ease: 'none' }, 2)
    .to(row1.children, { y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.05 }, 2.65)
    .to(row2.children, { y: 0, duration: 0.6, ease: 'expo.out', stagger: 0.015 }, 2.75)
    .call(() => root.classList.add('is-hero-intro-nav', 'is-hero-intro-logo'), [], 3.15)
    .to(st, { jump: 1, duration: 0.95, ease: 'none' }, 3.2)
    .to(open, { v: 1, duration: 0.9, ease: 'expo.inOut', onUpdate: () => { if (nav && !ended) { const x = lerp(44.5, 0, open.v); gsap.set(nav, { clipPath: `inset(0% ${x}% 0% ${x}%${round})`, opacity: open.v }); } } }, 3.35)
    .to([...left].reverse(), { x: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out', stagger: 0.05 }, 3.65)
    .to(right, { x: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out', stagger: 0.05 }, 3.65)
    .add(arch.enter(), 3.5)
    // The logo has landed: the nav's own takes over and the page is free.
    .call(finish, [], 4.4)
    .call(arch.idle, [], 5.4);

  const skip = () => {
    tl.progress(1); // runs finish and the idle motion
    finish();
    gsap.getTweensOf(hero.querySelectorAll('[data-reveal-delay], [data-reveal-delay] [data-char]')).forEach((t) => t.progress(1));
  };
  new MutationObserver(() => { if (!ended && arch.frame.dataset.userPaused === 'true') skip(); }).observe(arch.frame, { attributes: true, attributeFilter: ['data-user-paused'] });
  // Scrolling must never depend on an animation finishing (slow graphics).
  let seen = 0, last = performance.now();
  const guard = window.setInterval(() => {
    const now = performance.now();
    if (!document.hidden) seen += now - last;
    last = now;
    if (ended) window.clearInterval(guard);
    else if (seen > (d + 6) * 1000) { window.clearInterval(guard); skip(); }
  }, 250);
}
