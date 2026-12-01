// Interactions on controls.
import { gsap, $$, reducedMotion, ease } from './core';

// "I am…" chips. [data-chip-group] with button[data-chip] children: one
// pressed at a time (aria-pressed + .is-active); the value goes to an
// optional input[type=hidden][data-chip-value] in the group.
export function initChipGroups() {
  $$('[data-chip-group]').forEach((group) => {
    const chips = $$<HTMLButtonElement>('[data-chip]', group);
    const input = group.querySelector<HTMLInputElement>('[data-chip-value]');
    const select = (chip: HTMLButtonElement) => {
      chips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
      if (input) input.value = chip.dataset.chip ?? chip.textContent?.trim() ?? '';
    };
    chips.forEach((c) => c.addEventListener('click', () => select(c)));
  });
}

// Partner card "Read full bio". [data-bio-card] with a button
// [data-bio-toggle] (aria-expanded, aria-controls → the bio). Opens to navy
// (.is-open) and the bio fades up; the pill morphs into the × circle.
export function initBioCards() {
  $$('[data-bio-card]').forEach((card) => {
    const btn = card.querySelector<HTMLButtonElement>('[data-bio-toggle]');
    const bio = card.querySelector<HTMLElement>('[data-bio]');
    const label = card.querySelector('[data-bio-label]')?.textContent?.trim() || 'Read full bio';
    if (!btn || !bio) return;
    btn.addEventListener('click', () => {
      const open = !card.classList.contains('is-open');
      card.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      // The pill morphs into the close circle (CSS); its name follows.
      btn.setAttribute('aria-label', open ? 'Close bio' : label);
      if (open && !reducedMotion()) gsap.fromTo(bio, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease, delay: 0.15 });
    });
  });
}

