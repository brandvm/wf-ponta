// Grid audit, run in the page (browser console or a script): lists the
// layout blocks whose left or right edge is not on a column edge of the
// layout grid (G | Grid W). A layout block is a child of a flex or grid row
// that holds two or more visible blocks side by side, or a page frame
// (sections' containers). Text inside a block is not checked: it follows
// its block. [data-grid-exempt] marks a deliberate exception (e.g. the
// full-frame expertise columns). Returns { columns, misses }.
(() => {
  const grid = document.querySelector('.g-grid');
  if (!grid) return { error: 'no .g-grid on this page' };
  const wrap = grid.parentElement;
  const was = wrap.classList.contains('is-visible');
  wrap.classList.add('is-visible');
  const cols = [...grid.children].filter((c) => getComputedStyle(c).display !== 'none').map((c) => c.getBoundingClientRect());
  if (!was) wrap.classList.remove('is-visible');
  const edges = cols.flatMap((r) => [r.left, r.right]);
  const fullW = document.documentElement.clientWidth;
  const onEdge = (x) => edges.some((e) => Math.abs(e - x) < 1.5) || Math.abs(x) < 1.5 || Math.abs(x - fullW) < 1.5;
  const label = (el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.') || '(no class)'}`;
  const skip = (el) => el.tagName === 'SPAN' || el.closest('[data-grid-exempt], .g-grid-w, .sg-top, .g-nav-w, .g-nav, footer, .transition, [data-sg-stage], .marquee, .sg-index, .arc, .s-shade, svg, button, a, .sg-replay');
  const misses = [];
  const seen = new Set();
  document.querySelectorAll('main *, body > section *, body > div *').forEach((row) => {
    if (skip(row)) return;
    const cs = getComputedStyle(row);
    if (!/flex|grid/.test(cs.display) || (cs.display.includes('flex') && cs.flexDirection.startsWith('column'))) return;
    const kids = [...row.children].filter((k) => { const r = k.getBoundingClientRect(); return r.width >= 40 && r.height > 0 && getComputedStyle(k).position !== 'absolute' && !skip(k); });
    if (kids.length < 2) return;
    const rects = kids.map((k) => k.getBoundingClientRect());
    const sideBySide = rects.some((r, i) => i > 0 && Math.abs(r.top - rects[0].top) < 4 && r.left > rects[0].left + 10);
    if (!sideBySide) return;
    kids.forEach((k, i) => {
      if (seen.has(k)) return;
      seen.add(k);
      const r = rects[i];
      const bad = [!onEdge(r.left) && 'left', !onEdge(r.right) && 'right'].filter(Boolean);
      if (bad.length) misses.push({ el: label(k), row: label(row), left: Math.round(r.left), right: Math.round(r.right), why: bad.join('+') });
    });
  });
  return { columns: cols.length, edges: edges.map(Math.round), misses };
})();
