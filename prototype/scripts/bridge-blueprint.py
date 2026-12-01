"""The Ponta bridge (SVG), designed as an engineer would rather than
traced, to the proportions of the client's still
(Assets/reference/bridge-still.webp, 2000 x 1128 units).

The structure
  Arch rib    a circular arc (R about 1013) springing from the pier bearings
              at x 170 and 1830 (y 770) to the crown at y 338: a two-hinged
              trussed rib whose depth grows from 30 at the crown to 60 at the
              springings. Panel points every 57 units from the centre line,
              radial posts, diagonals mirrored about the crown, a gusset
              plate at every node, pinned bearings.
  Hangers     paired cables at each panel point above the deck, clamped to
              the floor beams.
  Deck        handrail, deck slab, floor beams under every hanger, and a
              stiffening truss (Warren, half-panel) the full length; lamp
              posts on the panel grid.
  Approaches  bents on the same 57-unit grid, two tiers of X bracing.
  Piers       skewback, cap, chamfered shaft, footing, and the pile cap
              below the waterline (hidden line).
  Site        ground lines with section hatching, a few tree symbols, the
              water line with wave marks, a faint rippled reflection.
  Notes       a separate, faint layer (id "notes"): centre line, span and
              rise dimensions, elevation markers. Hide it with
              #notes { display: none }.

  python3 scripts/bridge-blueprint.py
    -> public/images/brand/ponta-bridge.svg (+ ponta-bridge-preview.svg on navy)
"""
import math, os

W, H, CX = 2000, 1128, 1000
INK = '#F3F2ED'

# --- Datum levels ------------------------------------------------------------
CROWN = 338                     # rib axis at the crown
SPRING_X, SPRING_Y = 190, 770   # left springing: the bearing pin, on the pier's centre line
RAIL, RAIL_MID, DECK, SLAB, T_TOP, T_BOT = 587, 593, 598, 607, 631, 651
WATER = 838
PANEL = 57
HALF = PANEL / 2

# --- Line weights (a blueprint hierarchy) ---------------------------------------
PRIMARY, SECONDARY, DETAIL, FINE, NOTE = 2.4, 1.5, 1.0, 0.7, 0.8

# Rib axis: the circle through the crown and both springings.
SPAN2 = CX - SPRING_X
R = (SPAN2 ** 2 + (SPRING_Y - CROWN) ** 2) / (2 * (SPRING_Y - CROWN))
CY = CROWN + R
def axis(x): return CY - math.sqrt(max(0.0, R * R - (x - CX) ** 2))
def normal(x):
    return ((x - CX) / R, (axis(x) - CY) / R)   # out of the circle: up and out
def depth(x):
    # Deepest towards the quarter points; a two-hinged rib tapers to its
    # pin over the last 120 units, so both chords meet at the bearing.
    u = min(1.0, abs(x - CX) / SPAN2)
    base = 30 + 30 * u * u
    f = max(0.0, min(1.0, (SPAN2 - abs(x - CX)) / 120))
    return 6 + (base - 6) * f * f * (3 - 2 * f)
def top(x):
    nx, ny = normal(x); d = depth(x) / 2
    return (x + nx * d, axis(x) + ny * d)
def bot(x):
    nx, ny = normal(x); d = depth(x) / 2
    return (x - nx * d, axis(x) - ny * d)

layers = {'structure': [], 'site': []}
def path(layer, pts, w, a=1.0, close=False, dash=None):
    d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + (' Z' if close else '')
    layers[layer].append((d, w, a, dash))
def seg(layer, p, q, w, a=1.0, dash=None): path(layer, [p, q], w, a, dash=dash)
def raw(layer, d, w, a=1.0, dash=None): layers[layer].append((d, w, a, dash))
def mx(p): return (2 * CX - p[0], p[1])
S = 'structure'

# --- Arch rib -------------------------------------------------------------------------
xs = [SPRING_X + i * 2 for i in range(int((2 * CX - 2 * SPRING_X) / 2) + 1)]
path(S, [top(x) for x in xs], PRIMARY)
path(S, [bot(x) for x in xs], PRIMARY)
for fn, sign in ((top, -1), (bot, 1)):   # inner flange lines: the chords have width
    pts = []
    for x in xs:
        px, py = fn(x); nx, ny = normal(x)
        pts.append((px + nx * 4 * sign, py + ny * 4 * sign))
    path(S, pts, DETAIL, 0.8)
ks = [k for k in range(-15, 16) if abs(k * PANEL) < SPAN2 - 8]
panel_x = [CX + k * PANEL for k in ks]
for x in panel_x:
    seg(S, bot(x), top(x), SECONDARY)                       # radial posts
for a, b in zip(panel_x, panel_x[1:]):                       # diagonals, mirrored at the crown
    if b <= CX: seg(S, bot(a), top(b), SECONDARY)
    else: seg(S, top(a), bot(b), SECONDARY)
for side in (1, -1):                                         # end panels to the bearings
    xe = SPRING_X if side == 1 else 2 * CX - SPRING_X
    x0 = panel_x[0] if side == 1 else panel_x[-1]
    seg(S, top(xe), bot(xe), SECONDARY)
    if side == 1: seg(S, top(xe), bot(x0), SECONDARY)
    else: seg(S, top(x0), bot(xe), SECONDARY)
def plate(p, x, s=5):                                        # gusset plates, squared to the rib
    nx, ny = normal(x); tx, ty = -ny, nx
    c = [(p[0] + (tx * u + nx * v) * s, p[1] + (ty * u + ny * v) * s) for u, v in ((-1, -0.7), (1, -0.7), (1, 0.7), (-1, 0.7))]
    path(S, c, FINE, 0.9, close=True)
for x in panel_x:
    plate(top(x), x); plate(bot(x), x)

# --- Hangers and floor beams -----------------------------------------------------------
for x in panel_x:
    bx, by = bot(x)
    if by < DECK - 14:
        for o in (-1.6, 1.6):
            seg(S, (x + o, by + 4), (x + o, DECK), DETAIL)
        seg(S, (x - 5, DECK - 1), (x + 5, DECK - 1), SECONDARY)    # clamp
        seg(S, (x, SLAB), (x, T_BOT), SECONDARY)                   # floor beam

# --- Deck -------------------------------------------------------------------------------
for y, w, a in ((RAIL, SECONDARY, 1), (RAIL_MID, FINE, 0.6), (DECK, PRIMARY, 1), (SLAB, SECONDARY, 1),
                (T_TOP, PRIMARY, 1), (T_TOP + 4, FINE, 0.7), (T_BOT, PRIMARY, 1), (T_BOT - 4, FINE, 0.7)):
    seg(S, (0, y), (W, y), w, a)
x = CX % 19
while x <= W:                                                # handrail posts
    seg(S, (x, RAIL), (x, DECK), FINE, 0.6); x += 19
x = CX % HALF
while x <= W:                                                # stiffening truss (Warren)
    seg(S, (x, T_TOP + 4), (x, T_BOT - 4), DETAIL, 0.85)
    if round((x - CX) / HALF) % 2 == 0: seg(S, (x, T_BOT - 4), (x + HALF, T_TOP + 4), DETAIL, 0.85)
    else: seg(S, (x, T_TOP + 4), (x + HALF, T_BOT - 4), DETAIL, 0.85)
    x += HALF
for k in range(1, 18, 3):                                    # lamp posts on the panel grid
    for xx in (CX - k * PANEL + HALF, CX + k * PANEL - HALF):
        if 0 < xx < W:
            s = 1 if xx < CX else -1
            seg(S, (xx, RAIL), (xx, 552), DETAIL)
            path(S, [(xx, 552), (xx + 6 * s, 549), (xx + 11 * s, 551)], DETAIL)
            seg(S, (xx + 8 * s, 552), (xx + 13 * s, 552), FINE)

# --- Ground, piers, approach bents --------------------------------------------------------
# One continuous ground profile (left half; the right mirrors it): land
# from the frame's edge falling to the pier, into the pier's faces, then
# the river bank down to the water. Below it: the riverbed (hidden line).
PX = SPRING_X                       # pier centre line = the bearing
CAP_T, CAP_B = 784, 798             # pier cap
SHAFT_B = 838                       # shaft meets the footing
FOOT = (PX - 74, PX + 74, 838, 862) # footing, below ground (hidden)
P_L, P_R = PX - 62, PX + 62          # pier cap faces
S_L, S_R = PX - 50, PX + 50          # shaft faces
BANK_TOE = 760                       # where the bank meets the water
def ground(x):
    """Ground level at x (left half)."""
    if x <= S_L:                      # the land, falling gently to the pier
        return 752 + (x / S_L) * 56 + 3 * math.sin(x * 0.05)
    if x <= S_R:
        return 808                    # at the shaft (hidden behind it)
    t = min(1.0, (x - S_R) / (BANK_TOE - S_R))     # the bank down to the water
    return 808 + (WATER - 808) * (t * t * (3 - 2 * t))
def riverbed(x):                     # under the water, to mid-river
    t = min(1.0, (x - BANK_TOE) / (CX - BANK_TOE))
    return WATER + 46 * math.sin(t * math.pi / 2)

def supports(m):
    # Pier: cap, shaft with courses, footing (hidden, below ground).
    path(S, [m((P_L, CAP_T)), m((P_R, CAP_T)), m((P_R, CAP_B)), m((P_L, CAP_B))], SECONDARY, close=True)
    seg(S, m((S_L, CAP_B)), m((S_L, ground(S_L))), SECONDARY)
    seg(S, m((S_R, CAP_B)), m((S_R, ground(S_R + 0.1))), SECONDARY)
    for xo in (-44, 44):
        seg(S, m((PX + xo, CAP_B)), m((PX + xo, 808)), FINE, 0.6)        # chamfer
    for y in range(CAP_B + 5, 808, 5):
        seg(S, m((S_L, y)), m((S_R, y)), FINE, 0.35)
    # Bearing: the rib's end lands on a pin, over a skewback whose top is
    # square to the rib, standing on the cap.
    nx, ny = normal(SPRING_X)                          # the rib's end plate runs along n
    pin = (SPRING_X, axis(SPRING_X))
    p1 = (pin[0] + nx * 13, pin[1] + ny * 13)          # bearing plate, square to the rib
    p2 = (pin[0] - nx * 13, pin[1] - ny * 13)
    lo, hi = (p1, p2) if p1[0] < p2[0] else (p2, p1)
    # skewback: from the bearing plate down to the cap, a wedge
    path(S, [m(lo), m(hi), m((PX + 30, CAP_T)), m((PX - 30, CAP_T))], SECONDARY, close=True)
    seg(S, m(p1), m(p2), DETAIL)
    cxp, cyp = m(pin)
    raw(S, f'M{cxp - 4.5:.1f} {cyp:.1f} a4.5 4.5 0 1 0 9 0 a4.5 4.5 0 1 0 -9 0', DETAIL)
    # Approach bents on the 57-unit grid: the outer two on pedestals set
    # into the ground; the inner one on the pier cap.
    bents = [CX - 17 * PANEL, CX - 16 * PANEL, CX - 15 * PANEL]     # 31, 88, 145
    for bx in bents:
        on_cap = P_L <= bx <= P_R
        foot = CAP_T if on_cap else ground(bx) - 8
        for o in (-4, 4):
            seg(S, m((bx + o, T_BOT)), m((bx + o, foot)), SECONDARY)
        if on_cap:
            seg(S, m((bx - 9, CAP_T - 3)), m((bx + 9, CAP_T - 3)), DETAIL)            # base plate
        else:
            g = ground(bx)
            path(S, [m((bx - 11, foot)), m((bx + 11, foot)), m((bx + 11, g)), m((bx - 11, g))], SECONDARY, close=False)
    for a_, b_ in zip(bents, bents[1:]):
        lo = min(ground(a_) - 8, ground(b_) - 8, CAP_T)
        mid = (T_BOT + lo) / 2
        for y0, y1 in ((T_BOT, mid), (mid, lo - 2)):
            seg(S, m((a_ + 4, y0)), m((b_ - 4, y1)), DETAIL, 0.85)
            seg(S, m((b_ - 4, y0)), m((a_ + 4, y1)), DETAIL, 0.85)
        seg(S, m((a_ + 4, mid)), m((b_ - 4, mid)), DETAIL, 0.85)
supports(lambda p: p)
supports(mx)

# --- Site --------------------------------------------------------------------------------------------
def bank(m):
    land = [m((x, ground(x))) for x in range(0, int(S_L) + 1, 4)] + [m((S_L, ground(S_L)))]
    path('site', land, SECONDARY, 0.95)
    slope = [m((S_R, ground(S_R + 0.1)))] + [m((x, ground(x))) for x in range(int(S_R) + 4, BANK_TOE + 1, 4)]
    path('site', slope, SECONDARY, 0.95)
bank(lambda p: p)
bank(mx)
# --- Water ------------------------------------------------------------------------------------
# As in the video: the water line the full width, in front of the banks; a
# surface of fine horizontal streaks, densest just under the water line;
# the bridge and banks reflected in it, broken into streaks (in the output:
# a mask of random bands, fading with depth, and a slowly moving ripple
# that bends it all).
seg('site', (0, WATER), (W, WATER), SECONDARY, 0.9)
def rnd(n): return (math.sin(n * 12.9898 + 78.233) * 43758.5453) % 1
def glint(x, y, length, thick, bow):
    """A water glint: a long thin sliver, thickest in the middle and tapering
    to points at both ends, with a slight bow (no repeating wave)."""
    x1 = x + length; xm = x + length * (0.42 + 0.16 * rnd(x + y))
    ym = y + bow
    return (f'M{x:.0f} {y:.1f} Q{xm:.0f} {ym - thick:.1f} {x1:.0f} {y + bow * 0.3:.1f} '
            f'Q{xm:.0f} {ym + thick:.1f} {x:.0f} {y:.1f}Z')
streaks = []  # glints on the surface: short and fine near the bank, longer out
for i in range(230):
    depth_t = rnd(i) ** 1.6
    y = WATER + 5 + depth_t * (H - WATER - 10)
    x = rnd(i + 999) * W - 40
    L = 30 + rnd(i + 555) * (90 + 160 * depth_t)
    thick = 0.5 + rnd(i + 333) * (0.7 + 1.1 * depth_t)
    bow = (rnd(i + 444) - 0.5) * 3
    a = 0.12 + 0.34 * (1 - depth_t * 0.6) * rnd(i + 222)
    streaks.append((glint(x, y, L, thick, bow), a))
WATER_STRIPES = []  # the reflection's mask: glints, so it breaks into slivers
for i in range(520):
    depth_t = rnd(i + 3000) ** 1.3
    y = WATER + 3 + depth_t * (H - WATER - 6)
    x = rnd(i + 4000) * W - 80
    L = 70 + rnd(i + 5000) * (260 + 260 * depth_t)
    thick = 1.2 + rnd(i + 6000) * (2 + 2 * depth_t)
    bow = (rnd(i + 5800) - 0.5) * 4
    WATER_STRIPES.append((glint(x, y, L, thick, bow), 0.7 + rnd(i + 7000) * 0.3))

# --- Output ---------------------------------------------------------------------------------------
def group(name, opacity=1.0):
    out = []
    for d, w, a, dash in layers[name]:
        att = f' stroke-width="{w}"'
        if a < 1: att += f' opacity="{a}"'
        if dash: att += f' stroke-dasharray="{dash}"'
        out.append(f'    <path d="{d}"{att}/>')
    op = f' opacity="{opacity}"' if opacity < 1 else ''
    return f'  <g id="pb-{name}"{op}>\n' + '\n'.join(out) + '\n  </g>'
def svg(bg=None):
    bgrect = f'  <rect width="{W}" height="{H}" fill="{bg}"/>\n' if bg else ''
    stripes = ''.join(f'<path d="{d}" fill="#fff" opacity="{o:.2f}"/>' for d, o in WATER_STRIPES)
    streak_paths = '\n'.join(f'      <path d="{d}" fill="{INK}" stroke="none" opacity="{a_:.2f}"/>' for d, a_ in streaks)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" fill="none">
  <!-- Ponta bridge over the water: a two-hinged trussed arch (R {R:.0f},
       panels {PANEL}), designed to the client's still; cream lines on
       transparent. The water: streaks and the bridge's reflection, broken
       into bands and bent by a slow ripple (SMIL, runs in an <img> too).
       Built by prototype/scripts/bridge-blueprint.py. -->
  <defs>
    <linearGradient id="pb-fade" x1="0" y1="{WATER}" x2="0" y2="{H}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".55" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <mask id="pb-bands" maskUnits="userSpaceOnUse" x="0" y="{WATER}" width="{W}" height="{H - WATER}">{stripes}</mask>
    <mask id="pb-depth" maskUnits="userSpaceOnUse" x="0" y="{WATER}" width="{W}" height="{H - WATER}"><rect x="0" y="{WATER + 1}" width="{W}" height="{H - WATER}" fill="url(#pb-fade)"/></mask>
    <filter id="pb-ripple" filterUnits="userSpaceOnUse" x="-40" y="{WATER}" width="{W + 80}" height="{H - WATER}">
      <feTurbulence type="fractalNoise" baseFrequency="0.004 0.03" numOctaves="1" seed="7" result="n">
        <animate attributeName="baseFrequency" dur="12s" values="0.004 0.03;0.005 0.036;0.0036 0.027;0.004 0.03" repeatCount="indefinite"/>
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>
{bgrect}  <g stroke="{INK}" stroke-linecap="round" stroke-linejoin="round">
{group('structure')}
{group('site')}
    <g filter="url(#pb-ripple)">
      <g mask="url(#pb-depth)"><g mask="url(#pb-bands)"><use href="#pb-structure" transform="translate(0 {2 * WATER}) scale(1 -1)"/><use href="#pb-site" transform="translate(0 {2 * WATER}) scale(1 -1)"/></g></g>
      <g id="pb-streaks">
{streak_paths}
      </g>
    </g>
  </g>
</svg>
"""
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, '..', 'public', 'images', 'brand')
with open(os.path.join(out, 'ponta-bridge.svg'), 'w') as f: f.write(svg())
with open(os.path.join(out, 'ponta-bridge-preview.svg'), 'w') as f: f.write(svg('#13294F'))
print(f'R {R:.1f}  panels {len(panel_x)}  paths', sum(len(v) for v in layers.values()))
