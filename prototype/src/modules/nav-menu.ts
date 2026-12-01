// Nav menu (G | Nav): the menu button opens the panel (desktop) or the
// full-screen sheet (mobile). Functional only: the motion is CSS (is-open)
// and initMenuMotion, which listens to the nav:toggle event sent here. The open
// state is .is-open on [data-nav-root] and on G | Nav W (for the backdrop).
// Markup: [data-nav] › [data-nav-root] › button[data-nav-toggle] (one per
// layout, aria-controls → [data-nav-menu]), [data-nav-close] on anything that
// closes it (backdrop, anchors), [data-nav-anchor] on the "On this page"
// links. Escape closes it and returns focus.
export function initNavMenu() {
  const wrap = document.querySelector<HTMLElement>('[data-nav]');
  const root = wrap?.querySelector<HTMLElement>('[data-nav-root]');
  const menu = root?.querySelector<HTMLElement>('[data-nav-menu]');
  if (!wrap || !root || !menu) return;
  const toggles = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-nav-toggle]'));
  let opener: HTMLButtonElement | null = null;

  const set = (open: boolean, from?: HTMLButtonElement) => {
    root.classList.toggle('is-open', open);
    wrap.classList.toggle('is-open', open);
    toggles.forEach((t) => t.setAttribute('aria-expanded', String(open)));
    document.documentElement.classList.toggle('is-nav-open', open);
    wrap.dispatchEvent(new CustomEvent('nav:toggle', { detail: { open } }));
    if (open) {
      opener = from ?? null;
      menu.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true });
    } else opener?.focus({ preventScroll: true });
  };

  toggles.forEach((t) => t.addEventListener('click', () => set(!root.classList.contains('is-open'), t)));
  wrap.querySelectorAll('[data-nav-close]').forEach((el) => el.addEventListener('click', () => set(false)));
  // "On this page" (a[data-nav-anchor]) lists Home's sections: the nav is
  // one partial on every page. A section this page doesn't have is linked
  // on Home instead of doing nothing. In Webflow each page sets its own
  // list (a component prop), see HANDOFF › Open decisions.
  menu.querySelectorAll<HTMLAnchorElement>('a[data-nav-anchor][href^="#"]').forEach((a) => {
    const target = decodeURIComponent(a.hash.slice(1));
    if (target && !document.getElementById(target)) a.setAttribute('href', `/${a.hash}`);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('is-open')) set(false);
  });
}
