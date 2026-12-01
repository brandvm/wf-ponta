// Ratio audit: loads a page at many screen shapes (not just widths) and
// reports, for every pinned stage (a sticky element one screen tall), whether
// its content spills past the screen and its type size against the rest of
// the page (100% = the same as every other section), and whether anything
// sticks out sideways.
//
//   node scripts/ratio-audit.mjs [/path] [--url http://127.0.0.1:5422]
import { chromium } from './lib.mjs';

const args = process.argv.slice(2);
const path = args.find((a) => a.startsWith('/')) ?? '/';
const base = args.includes('--url') ? args[args.indexOf('--url') + 1] : 'http://127.0.0.1:5422';
const shapes = [
  [1440, 900], [1440, 700], [1280, 600], [986, 520], [1366, 768], [2560, 1080], [2240, 1260],
  [1024, 1366], [820, 1180], [1080, 1920], [390, 844], [360, 640], [844, 390], [667, 375],
];

const browser = await (await chromium()).launch();
let bad = 0;
for (const [w, h] of shapes) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(base + path, { waitUntil: 'load' });
  await page.waitForTimeout(800);
  const res = await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    document.documentElement.style.scrollBehavior = 'auto';
    const out = [];
    const stages = [...document.querySelectorAll('*')].filter((el) => getComputedStyle(el).position === 'sticky' && el.clientHeight >= innerHeight - 2 && el.children.length && !el.matches('canvas'));
    for (const st of stages) {
      const track = st.parentElement;
      // Scroll so the stage is pinned (a little into its track).
      scrollTo(0, track.getBoundingClientRect().top + scrollY + Math.min(40, track.offsetHeight - innerHeight));
      await wait(250);
      const sb = st.getBoundingClientRect();
      let worst = 0, who = '';
      st.querySelectorAll('*').forEach((el) => {
        // Backgrounds and the hero arch (cut by the fold on purpose) don't count.
        if (el.closest('[data-leaf-shade], .s-shade, [aria-hidden="true"], [data-arch-expand], [data-arch-ring]')) return;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none') return;
        // Content clipped by an inner overflow box is fine.
        let clip = el.parentElement, clipped = false;
        while (clip && clip !== st) { const o = getComputedStyle(clip); if (/(hidden|clip)/.test(o.overflowY)) { clipped = true; break; } clip = clip.parentElement; }
        if (clipped) return;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const over = r.bottom - sb.bottom;
        if (over > worst) { worst = over; who = (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ').join('.') : el.tagName.toLowerCase()); }
      });
      const top = [...st.children].filter((c) => !c.matches('.s-shade')).map((c) => c.getBoundingClientRect().top - sb.top);
      const scale = parseFloat(getComputedStyle(st).fontSize) / parseFloat(getComputedStyle(document.body).fontSize);
      out.push({ stage: st.className, spill: Math.round(worst), who, firstTop: Math.round(Math.min(...top)), scale: Math.round(scale * 100) });
    }
    const wide = document.documentElement.scrollWidth - innerWidth;
    return { out, wide, body: parseFloat(getComputedStyle(document.body).fontSize).toFixed(1) };
  });
  const flags = res.out.filter((o) => o.spill > 1);
  if (flags.length || res.wide > 0) bad++;
  console.log(`${w}×${h}  body ${res.body}px${res.wide > 0 ? `  OVERFLOW-X ${res.wide}px` : ''}`);
  res.out.forEach((o) => console.log(`   ${o.spill > 1 ? 'SPILL' : 'ok   '} ${o.stage.padEnd(22)} top ${String(o.firstTop).padStart(4)}  size ${String(o.scale).padStart(3)}%  ${o.spill > 1 ? `${o.spill}px past the screen (${o.who})` : ''}`));
  await page.close();
}
await browser.close();
console.log(bad ? `\n${bad} shape(s) with problems` : '\nall shapes fit');
process.exit(bad ? 1 : 0);
