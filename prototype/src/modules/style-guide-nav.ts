// Style guide sidebar: marks the link of the section in view with
// `w--current`, the class Webflow itself puts on a link to the section
// being read. In Webflow nothing is needed (style the link's Current
// state); here this module stands in for it.
// Markup: [data-sg-nav] holding a[href="#section-id"] links.
export function initStyleGuideNav() {
  const nav = document.querySelector<HTMLElement>('[data-sg-nav]');
  if (!nav) return;
  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
  const targets = links.map((a) => document.getElementById(a.hash.slice(1)));
  const update = () => {
    const line = window.innerHeight * 0.3;
    let current = 0;
    targets.forEach((el, i) => { if (el && el.getBoundingClientRect().top <= line) current = i; });
    links.forEach((a, i) => a.classList.toggle('w--current', i === current));
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

// Sg Tabs: marks the tab of the current page with `w--current` (Webflow does
// this itself for page links). Markup: [data-sg-tabs] holding a[href].
export function initSgTabs() {
  const here = location.pathname.replace(/\/(index\.html)?$/, '') || '/';
  document.querySelectorAll<HTMLAnchorElement>('[data-sg-tabs] a[href]').forEach((a) => {
    const path = new URL(a.href).pathname.replace(/\/$/, '') || '/';
    a.classList.toggle('w--current', path === here);
    if (path === here) a.setAttribute('aria-current', 'page');
  });
}

// Sg Tools: the "Weftly Tools" menu in the design-reference nav. Opens on
// click; Escape, a click outside or choosing an item closes it.
// Markup: [data-sg-tools] › button[data-sg-tools-toggle], [data-sg-tools-menu].
export function initSgTools() {
  const root = document.querySelector<HTMLElement>('[data-sg-tools]');
  const btn = root?.querySelector<HTMLButtonElement>('[data-sg-tools-toggle]');
  const menu = root?.querySelector<HTMLElement>('[data-sg-tools-menu]');
  if (!root || !btn || !menu) return;
  const set = (open: boolean) => {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    root.classList.toggle('is-open', open);
  };
  btn.addEventListener('click', () => set(menu.hidden));
  document.addEventListener('click', (e) => { if (!root.contains(e.target as Node)) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
  // The tools' pages are this menu's: mark the toggle current there.
  const here = location.pathname.replace(/\/$/, '');
  if (Array.from(menu.querySelectorAll('a')).some((a) => new URL(a.href).pathname.replace(/\/$/, '') === here)) btn.classList.add('w--current');
}
