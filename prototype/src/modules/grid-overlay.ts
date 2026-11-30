// Layout grid overlay (G | Grid W). [data-grid-overlay] on the overlay:
// Shift + G shows or hides it (is-visible); the choice is remembered in this
// browser. data-grid-overlay="on" makes it visible when nothing is
// remembered yet. Typing in a field never toggles it.
const KEY = 'ponta-grid-overlay';

export function initGridOverlay() {
  const grid = document.querySelector<HTMLElement>('[data-grid-overlay]');
  if (!grid) return;
  let saved: string | null = null;
  try { saved = localStorage.getItem(KEY); } catch { /* storage blocked */ }
  const set = (on: boolean) => {
    grid.classList.toggle('is-visible', on);
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* storage blocked */ }
  };
  grid.classList.toggle('is-visible', (saved ?? grid.dataset.gridOverlay) === 'on');
  document.addEventListener('keydown', (e) => {
    if (!e.shiftKey || e.metaKey || e.ctrlKey || e.altKey || e.key.toLowerCase() !== 'g') return;
    const t = e.target as HTMLElement | null;
    if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
    set(!grid.classList.contains('is-visible'));
  });
}
