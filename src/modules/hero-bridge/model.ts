// The hero scene as 3D line geometry, to the client's final animation
// (Assets/reference/bridge-animation-final.mp4): the Ponta bridge (the
// design of scripts/bridge-blueprint.py, given depth), far wooded hills,
// near banks with trees and boulders. Everything is line segments, drawn
// by the renderer in the video's cream line style.
//
// Coordinates are the video frame's pixels (1920 x 1082) plus a depth
// offset: [fx, fy, dz], dz in frame px towards the camera (positive) or
// away (negative) from the part's plane. The bridge's design (in the
// drawing's units) is placed on the frame by the measured fit: crown 311,
// rail 563, water 803, centre x 960 (x 0.938, y 0.958 of the drawing).
// The renderer turns these into world positions for its camera, so at the
// start every part lands on the frame where the video has it.

export type Part = { primary: number[]; secondary: number[]; detail: number[]; front?: number[]; fill?: number[] };
export const part = (): Part => ({ primary: [], secondary: [], detail: [], front: [], fill: [] });

// A soft mass under a line (woods, hills): triangles between top(fx) and
// base(fx), from x0 to x1, frame px.
function mass(list: number[], x0: number, x1: number, top: (fx: number) => number, base: (fx: number) => number, z: number) {
  for (let x = x0; x < x1; x += 8) {
    const nx = Math.min(x1, x + 8);
    const a = [x, top(x), z], b = [nx, top(nx), z], c = [nx, base(nx), z], d = [x, base(x), z];
    list.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
}

const CX = 1000, CROWN = 338, SPRING_X = 190, SPRING_Y = 770;
const RAIL = 587, RAIL_MID = 593, DECK = 598, SLAB = 607, T_TOP = 631, T_BOT = 651;
const WATER = 838, PANEL = 57, HALF = PANEL / 2;
export const HALF_W = 22;            // half the bridge's width (rib to rib), frame px

const SPAN2 = CX - SPRING_X;
const R = (SPAN2 ** 2 + (SPRING_Y - CROWN) ** 2) / (2 * (SPRING_Y - CROWN));
const CY = CROWN + R;
const axis = (x: number) => CY - Math.sqrt(Math.max(0, R * R - (x - CX) ** 2));
const normal = (x: number): [number, number] => [(x - CX) / R, (axis(x) - CY) / R];
function depth(x: number) {
  const u = Math.min(1, Math.abs(x - CX) / SPAN2);
  const base = 30 + 30 * u * u;
  const f = Math.max(0, Math.min(1, (SPAN2 - Math.abs(x - CX)) / 120));
  return 6 + (base - 6) * f * f * (3 - 2 * f);
}
const top = (x: number): [number, number] => { const [nx, ny] = normal(x); const d = depth(x) / 2; return [x + nx * d, axis(x) + ny * d]; };
const bot = (x: number): [number, number] => { const [nx, ny] = normal(x); const d = depth(x) / 2; return [x - nx * d, axis(x) - ny * d]; };

// Deterministic randomness, so the scene is the same on every load.
let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const reset = (s: number) => { seed = s; };

type P2 = [number, number];
const SX = 0.938, SY = 0.958;
const P = (x: number, y: number, z: number) => [960 + (x - CX) * SX, 311 + (y - 324) * SY, z];
export const FRAME_WATER = 803;   // the far water line, frame px

// ---------------------------------------------------------------------------
export function bridge(): Part {
  const m = part();
  const seg = (list: number[], a: P2, b: P2, z: number, z2 = z) => list.push(...P(a[0], a[1], z), ...P(b[0], b[1], z2));
  const poly = (list: number[], pts: P2[], z: number) => { for (let i = 1; i < pts.length; i++) seg(list, pts[i - 1], pts[i], z); };
  const both = (fn: (z: number) => void) => { fn(HALF_W); fn(-HALF_W); };
  const mirror = (p: P2): P2 => [2 * CX - p[0], p[1]];

  // Arch ribs, with the chords' inner flange lines (the members have width).
  const xs: number[] = [];
  for (let x = 318; x <= 2 * CX - 318; x += 4) xs.push(x);   // the ribs above the deck; the legs below are measured
  both((z) => {
    poly(m.primary, xs.map(top), z);
    poly(m.primary, xs.map(bot), z);
    poly(m.detail, xs.map((x) => { const [px, py] = top(x); const [nx, ny] = normal(x); return [px - nx * 4, py - ny * 4] as P2; }), z);
    poly(m.detail, xs.map((x) => { const [px, py] = bot(x); const [nx, ny] = normal(x); return [px + nx * 4, py + ny * 4] as P2; }), z);
  });
  const panels: number[] = [];
  for (let k = -11; k <= 11; k++) panels.push(CX + k * PANEL);   // above the deck
  both((z) => {
    panels.forEach((x) => seg(m.secondary, bot(x), top(x), z));
    for (let i = 0; i < panels.length - 1; i++) {
      const a = panels[i], b = panels[i + 1];
      if (b <= CX) seg(m.secondary, bot(a), top(b), z); else seg(m.secondary, top(a), bot(b), z);
    }
    // node plates
    panels.forEach((x) => {
      for (const p of [top(x), bot(x)]) {
        const [nx, ny] = normal(x); const tx = -ny, ty = nx; const s = 5;
        const c: P2[] = [[-1, -0.7], [1, -0.7], [1, 0.7], [-1, 0.7], [-1, -0.7]].map(([u, v]) => [p[0] + (tx * u + nx * v) * s, p[1] + (ty * u + ny * v) * s]);
        poly(m.detail, c, z);
      }
    });
  });
  // Lateral bracing between the ribs, every other panel.
  panels.forEach((x, i) => {
    if (i % 2) return;
    seg(m.detail, top(x), top(x), HALF_W, -HALF_W);
    if (i < panels.length - 2) seg(m.detail, top(x), top(panels[i + 2]), HALF_W, -HALF_W);
  });
  // Hangers (paired cables) and floor beams.
  panels.forEach((x) => {
    const b = bot(x);
    if (b[1] >= DECK - 14) return;
    both((z) => { seg(m.detail, [x - 1.6, b[1] + 4], [x - 1.6, DECK], z); seg(m.detail, [x + 1.6, b[1] + 4], [x + 1.6, DECK], z); });
    seg(m.detail, [x, T_BOT], [x, T_BOT], HALF_W, -HALF_W);
  });
  // Deck, past the frame's edges.
  const W0 = -500, W1 = 2500;
  both((z) => {
    for (const [y, list] of [[RAIL, m.secondary], [DECK, m.primary], [SLAB, m.secondary], [T_TOP, m.primary], [T_BOT, m.primary]] as const) seg(list as number[], [W0, y], [W1, y], z);
  });
  seg(m.detail, [W0, RAIL_MID], [W1, RAIL_MID], HALF_W);
  for (let x = W0 + ((CX - W0) % 19); x <= W1; x += 19) seg(m.detail, [x, RAIL], [x, DECK], HALF_W);
  for (let x = W0 + ((CX - W0) % HALF); x <= W1; x += HALF) {
    seg(m.detail, [x, T_TOP + 4], [x, T_BOT - 4], HALF_W);
    if (Math.round((x - CX) / HALF) % 2 === 0) seg(m.detail, [x, T_BOT - 4], [x + HALF, T_TOP + 4], HALF_W);
    else seg(m.detail, [x, T_TOP + 4], [x + HALF, T_BOT - 4], HALF_W);
  }
  // Lamp posts.
  for (let k = 1; k < 40; k += 3) {
    for (const x of [CX - k * PANEL + HALF, CX + k * PANEL - HALF]) {
      const s = x < CX ? 1 : -1;
      seg(m.detail, [x, RAIL], [x, 552], HALF_W);
      seg(m.detail, [x, 552], [x + 6 * s, 549], HALF_W);
      seg(m.detail, [x + 6 * s, 549], [x + 11 * s, 551], HALF_W);
    }
  }
  // Supports, as the video has them (measured in frame px, left side; the
  // right mirrors about x 960). Written straight in frame px: Q() skips the
  // drawing-to-frame fit used above.
  const Q = (fx: number, fy: number, z: number) => [fx, fy, z];
  const qs = (list: number[], a: P2, b: P2, z: number, z2 = z) => list.push(...Q(a[0], a[1], z), ...Q(b[0], b[1], z2));
  const qpoly = (list: number[], pts: P2[], z: number) => { for (let i = 1; i < pts.length; i++) qs(list, pts[i - 1], pts[i], z); };
  const qboth = (fn: (z: number) => void) => { fn(HALF_W); fn(-HALF_W); };
  const DECK_B = 625;
  for (const mx of [(x: number) => x, (x: number) => 1920 - x]) {
    const pt = (x: number, y: number): P2 => [mx(x), y];
    // Columns under the deck (front and back): two to the bank, two to the pier cap.
    for (const [x, foot] of [[74, 692], [130, 714], [165, 738], [195, 738]] as const) {
      qboth((z) => { qs(m.secondary, pt(x - 3, DECK_B), pt(x - 3, foot), z); qs(m.secondary, pt(x + 3, DECK_B), pt(x + 3, foot), z); });
    }
    // Cross bracing between the columns, two tiers.
    for (const [a, b] of [[74, 130], [130, 165]] as const) {
      for (const [y0, y1] of [[DECK_B, 668], [668, 706]] as const) {
        qs(m.detail, pt(a + 3, y0), pt(b - 3, y1), HALF_W); qs(m.detail, pt(b - 3, y0), pt(a + 3, y1), HALF_W);
      }
      qs(m.detail, pt(a + 3, 668), pt(b - 3, 668), HALF_W);
    }
    // The long brace from the frame's edge down to the pier (a member with width).
    qboth((z) => { qs(m.secondary, pt(-40, 622), pt(150, 732), z); qs(m.detail, pt(-30, 634), pt(150, 742), z); });
    // The arch's legs below the deck, straight to the pier: top chord (outer)
    // and bottom chord (inner), braced between.
    const outer: P2[] = [pt(330, 556), pt(262, 630), pt(168, 736)];
    const inner: P2[] = [pt(386, 556), pt(310, 630), pt(214, 738)];
    qboth((z) => { qpoly(m.primary, outer, z); qpoly(m.primary, inner, z); });
    for (let k = 1; k < 7; k++) {
      const t0 = (k - 1) / 6, t1 = k / 6;
      const o = (t: number): P2 => [outer[1][0] + (outer[2][0] - outer[1][0]) * t, outer[1][1] + (outer[2][1] - outer[1][1]) * t];
      const i = (t: number): P2 => [inner[1][0] + (inner[2][0] - inner[1][0]) * t, inner[1][1] + (inner[2][1] - inner[1][1]) * t];
      qboth((z) => { qs(m.detail, o(t0), i(t1), z); qs(m.detail, o(t1), i(t1), z); });
    }
    // Pier: cap, body and base (stepped), with courses on the body.
    const block = (list: number[], x1: number, y1: number, x2: number, y2: number, d: number) => {
      const c: P2[] = [pt(x1, y1), pt(x2, y1), pt(x2, y2), pt(x1, y2), pt(x1, y1)];
      qpoly(list, c, d); qpoly(list, c, -d);
      for (const q of c.slice(0, 4)) qs(list, q, q, d, -d);
    };
    block(m.secondary, 144, 738, 212, 750, HALF_W + 8);
    block(m.secondary, 131, 750, 220, 780, HALF_W + 12);
    block(m.secondary, 118, 780, 241, FRAME_WATER + 30, HALF_W + 18);
    for (let y = 757; y < 780; y += 7) qs(m.detail, pt(131, y), pt(220, y), HALF_W + 12);
    for (let y = 790; y < FRAME_WATER; y += 9) qs(m.detail, pt(118, y), pt(241, y), HALF_W + 18);
    // the base's stone joints: vertical too, a grid (its reflection streaks down)
    for (let x = 130; x < 241; x += 12) qs(m.detail, pt(x, 780), pt(x, FRAME_WATER + 30), HALF_W + 18);
  }
  return m;
}

// ---------------------------------------------------------------------------
// A line-drawn tree: a trunk and a crown outline of small arcs (bumps), as
// in the video's illustration. Placed facing the camera at (x, y, z).
function tree(list: number[], x: number, y: number, z: number, h: number, up = 1) {
  const w = h * (0.55 + rnd() * 0.35), cy = y + up * h * 0.62, rx = w / 2, ry = h * 0.42;
  const n = 9 + Math.floor(rnd() * 5);
  let prev: number[] | null = null;
  for (let i = 0; i <= n * 4; i++) {
    const a = (i / (n * 4)) * Math.PI * 2;
    const bump = 1 + 0.16 * Math.abs(Math.sin((i / 4) * Math.PI));   // scalloped edge
    const px = x + Math.cos(a) * rx * bump, py = cy + up * Math.sin(a) * ry * bump;
    if (up * (py - y) < h * 0.2) { prev = null; continue; }        // the crown sits on its trunk
    const p = [px, py, z];
    if (prev) list.push(...prev, ...p);
    prev = p;
  }
  list.push(x, y, z, x, y + up * h * 0.3, z);                         // trunk
  if (rnd() < 0.5) list.push(x, y + up * h * 0.3, z, x + rx * 0.4, y + up * h * 0.55, z);
}

// A boulder: an irregular rounded outline with a crease.
function boulder(list: number[], x: number, y: number, z: number, r: number, up = 1) {
  const n = 14; let prev: number[] | null = null; let first: number[] | null = null;
  const k = [1, 1, 1, 1, 1, 1, 1].map(() => 0.8 + rnd() * 0.35);
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI;                                       // upper half (sits on the ground)
    const rr = r * k[i % k.length];
    const p = [x + Math.cos(a) * rr * 1.2, y + up * Math.sin(a) * rr * 0.95, z];
    if (prev) list.push(...prev, ...p); else first = p;
    prev = p;
  }
  if (first && prev) list.push(...prev, ...first);
  list.push(x - r * 0.2, y + up * r * 0.5, z, x + r * 0.4, y + up * r * 0.15, z);
}

// Woods as the video draws them: a canopy mass whose top is a bumpy line
// of crowns of varied size, with short broken contours inside it (the
// texture of the woods). top(fx) gives the
// canopy's top edge (frame px, y down); base(fx) where the woods end below.
function woods(list: number[], x0: number, x1: number, top: (fx: number) => number, base: (fx: number) => number, z: number, crown: [number, number]) {
  let x = x0, prev: number[] | null = null;
  while (x < x1) {
    const r = crown[0] + rnd() * (crown[1] - crown[0]);
    const nx = Math.min(x1, x + r * (1.2 + rnd() * 0.8));
    const y0 = top(x), y1 = top(nx), lift = r * (0.5 + rnd() * 0.5);
    // a crown: a half-arc from x to nx, bulging up
    for (let k = 1; k <= 6; k++) {
      const t = k / 6, px = x + (nx - x) * t;
      const py = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * lift;
      const p = [px, py, z];
      if (prev) list.push(...prev, ...p);
      prev = p;
    }
    // texture: short arcs inside the mass, a few per crown
    const depth = base(x) - top(x);
    for (let k = 0; k < Math.max(1, depth / 22); k++) {
      if (rnd() < 0.55) continue;
      const cx = x + rnd() * (nx - x), cy = top(cx) + 8 + rnd() * Math.max(4, depth - 10), rr = r * (0.7 + rnd() * 0.6);
      let p0: number[] | null = null;
      for (let j = 0; j <= 6; j++) {
        const a = Math.PI * 1.15 + (j / 6) * Math.PI * 0.7;
        const q = [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.35, z + 1];
        if (p0) list.push(...p0, ...q);
        p0 = q;
      }
    }
    x = nx;
  }
}

// Far hills, in frame px (measured outline): a wooded ridge either side,
// highest at the frame's edge and meeting the water at x 730 / 1190;
// trees along its crest and down its slope. z: depth offset (behind).
const HILL = [741,738,737,739,743,747,749,749,754,758,758,763,764,761,760,762,767,770,772,774,770,775,778,780,781,782,783,784,787,787,789,788,789,793,794,795,797,797,797,799,801,802,803];
export function hills(): Part {
  const m = part(); reset(11);
  for (const s of [-1, 1]) {
    const ridge: number[][] = [];
    // from the frame's edge (a little beyond) to where it meets the water
    for (let fx = -60; fx <= 730; fx += 6) {
      let fy: number;
      if (fx < 300) fy = 741 - (300 - fx) * 0.06 + 3 * Math.sin(fx * 0.07);
      else { const f = (fx - 300) / 10, i = Math.min(HILL.length - 2, Math.floor(f)), t = f - i; fy = HILL[i] + (HILL[i + 1] - HILL[i]) * t; }
      ridge.push([s < 0 ? fx : 1920 - fx, fy, 0]);
    }
    for (let i = 1; i < ridge.length; i++) m.secondary.push(...ridge[i - 1], ...ridge[i]);
    const ridgeY = (fx: number) => {
      const u = s < 0 ? fx : 1920 - fx;
      if (u < 300) return 741 - (300 - u) * 0.06 + 3 * Math.sin(u * 0.07);
      const f = (u - 300) / 10, i = Math.min(HILL.length - 2, Math.max(0, Math.floor(f))), t = f - i;
      return HILL[i] + (HILL[i + 1] - HILL[i]) * t;
    };
    const xa = s < 0 ? -60 : 1190, xb = s < 0 ? 730 : 1980;
    woods(m.detail, xa, xb, ridgeY, () => FRAME_WATER, -2, [9, 22]);
    mass(m.fill!, xa, xb, (fx) => ridgeY(fx) - 4, () => FRAME_WATER, -1);
  }
  return m;
}

// Near banks at the piers, in frame px: the ground from the frame's edge to
// past the pier, trees on it, boulders along the water's edge.
export function banks(): Part {
  const m = part(); reset(23);
  for (const s of [-1, 1]) {
    const X = (fx: number) => (s < 0 ? fx : 1920 - fx);
    // The bank: high at the frame's edge, falling past the pier to the water.
    const ground = (fx: number) => (fx < 120 ? 772 + fx * 0.1 : Math.min(FRAME_WATER, 784 + (fx - 120) * 0.25)) + 3 * Math.sin(fx * 0.06);
    const g: number[][] = [];
    for (let fx = -60; fx <= 360; fx += 6) g.push([X(fx), ground(fx), 12]);
    for (let i = 1; i < g.length; i++) m.secondary.push(...g[i - 1], ...g[i]);
    // Woods on the bank: a tall stand at the frame's edge (as in the video),
    // lower towards the pier.
    const standTop = (fx: number) => { const u = s < 0 ? fx : 1920 - fx; return u < 115 ? 700 + Math.max(0, u - 60) * 0.5 + 6 * Math.sin(u * 0.09) : ground(u) - 10; };
    const xa = s < 0 ? -60 : 1580, xb = s < 0 ? 340 : 1980;
    woods(m.detail, xa, xb, standTop, (fx) => ground(s < 0 ? fx : 1920 - fx), 10, [10, 22]);
    mass(m.fill!, xa, xb, (fx) => standTop(fx) - 4, (fx) => ground(s < 0 ? fx : 1920 - fx) + 2, 11);
    // The rock bank, as in the video: big boulders piled from the pier's
    // foot down to the water, high at the frame's edge, thinning out to
    // nothing where the water line starts (x 340). In front of the water
    // (drawn over it).
    for (let fx = -40; fx <= 345; fx += 24 + rnd() * 12) {
      const top = 758 + Math.max(0, fx - 60) * 0.25;
      for (let y = 832 - rnd() * 4; y > top; ) {
        const r = (14 + rnd() * 9) * (fx > 280 ? 0.7 : 1);
        const bx = fx + (rnd() - 0.5) * 10;
        // the pier stands in front of the pile: only its foot is hidden
        if (bx < 112 || bx > 246 || y > 818) boulder(m.front!, X(bx), y, 0, r, -1);
        y -= r * (0.9 + rnd() * 0.4);
      }
    }
  }
  return m;
}
