import { qs } from './utils.js';

/**
 * Floating chapter dock: where you are, how far you've come, where to jump,
 * and Apply one tap away. The mascot dozes off when the page is left alone.
 */
const CHAPTERS = [
  ['gap', 'The gap'],
  ['how', 'How it works'],
  ['journey', '12-week journey'],
  ['who', 'Who can join'],
  ['get', 'What you get'],
  ['pilot', 'Pilot cohort'],
  ['answers', 'Honest answers'],
];

const RING = 'M 0 -100 A 100 100 0 1 1 0 100 A 100 100 0 1 1 0 -100 Z M 0 -47 A 47 47 0 1 0 0 47 A 47 47 0 1 0 0 -47 Z';

export function initDock(lenis) {
  const dock = document.createElement('nav');
  dock.className = 'dock';
  dock.setAttribute('aria-label', 'Page sections');
  dock.innerHTML = `
    <ol class="dock__menu" id="dock-menu" hidden>
      ${CHAPTERS.map(([id, name], i) => `<li><a href="#${id}"><span>0${i + 1}</span>${name}</a></li>`).join('')}
    </ol>
    <button type="button" class="dock__top" aria-label="Back to top">
      <svg class="dock__progress" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" pathLength="1"/></svg>
      <svg class="dock__mascot js-eyes" viewBox="-120 -120 240 240" aria-hidden="true">
        <path d="${RING}" fill-rule="evenodd"/>
        <g data-eye><circle class="eye__blink" cx="-16" cy="0" r="12.5"/></g>
        <g data-eye><circle class="eye__blink" cx="16" cy="0" r="12.5"/></g>
      </svg>
      <span class="dock__zzz" aria-hidden="true">z z</span>
    </button>
    <button type="button" class="dock__chapter" aria-expanded="false" aria-controls="dock-menu">
      <span class="dock__name">The gap</span><span class="dock__chevron" aria-hidden="true"></span>
    </button>
    <a class="dock__apply" data-register href="#final" target="_blank" rel="noopener">Apply</a>
  `;
  document.body.appendChild(dock);

  const menu = qs('.dock__menu', dock);
  const toggle = qs('.dock__chapter', dock);
  const name = qs('.dock__name', dock);
  const arc = qs('.dock__progress circle', dock);
  const hero = qs('#hero');
  const final = qs('#final');
  const links = [...menu.querySelectorAll('a')];

  const setMenu = (open) => {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };

  const go = (target) => {
    setMenu(false);
    const el = target && (target.closest('.pin-spacer') || target);
    const top = el ? el.getBoundingClientRect().top + window.scrollY : 0;
    if (lenis) lenis.scrollTo(top, { duration: 1.6 });
    else window.scrollTo(0, top);
  };

  toggle.addEventListener('click', () => setMenu(menu.hidden));
  qs('.dock__top', dock).addEventListener('click', () => go(null));
  links.forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    go(qs(link.getAttribute('href')));
  }));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (!dock.contains(event.target)) setMenu(false);
  });

  let current = -1;
  const update = () => {
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    arc.style.strokeDashoffset = String(1 - (max > 0 ? window.scrollY / max : 0));

    const shown = hero.getBoundingClientRect().bottom < vh * 0.35
      && final.getBoundingClientRect().top > vh * 0.6;
    dock.classList.toggle('is-shown', shown);
    if (!shown) setMenu(false);

    let index = 0;
    CHAPTERS.forEach(([id], i) => {
      const el = document.getElementById(id);
      if ((el.closest('.pin-spacer') || el).getBoundingClientRect().top <= vh * 0.5) index = i;
    });
    if (index === current) return;
    current = index;
    name.textContent = CHAPTERS[index][1];
    links.forEach((link, i) => link.toggleAttribute('aria-current', i === index));
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  let timer = 0;
  const wake = () => {
    dock.classList.remove('is-asleep');
    window.clearTimeout(timer);
    timer = window.setTimeout(() => dock.classList.add('is-asleep'), 7000);
  };
  ['scroll', 'pointermove', 'pointerdown', 'keydown'].forEach((type) => {
    window.addEventListener(type, wake, { passive: true });
  });
  wake();
}
