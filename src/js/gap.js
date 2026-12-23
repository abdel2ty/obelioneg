import { FINE_POINTER_MQ, qsa, qs } from './utils.js';

/** The Gap: four panels, one open at a time (hover, focus or tap). */
export function initGap() {
  const panels = qsa('[data-gap-panel]');
  if (!panels.length) return;

  const open = (target) => {
    panels.forEach((panel) => {
      const active = panel === target;
      panel.classList.toggle('is-open', active);
      qs('.gap-panel__btn', panel).setAttribute('aria-expanded', String(active));
    });
  };

  panels[0].parentElement.classList.add('is-accordion');
  const hover = window.matchMedia(FINE_POINTER_MQ);

  panels.forEach((panel) => {
    panel.addEventListener('click', () => open(panel));
    panel.addEventListener('focusin', () => open(panel));
    panel.addEventListener('pointerenter', () => {
      if (hover.matches) open(panel);
    });
  });
}
