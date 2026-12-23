import { gsap } from 'gsap';
import { qs, qsa } from './utils.js';

/**
 * "Watch it like a film": offered after the intro on every visit.
 * The page scrolls itself, and any touch, wheel, click or key pauses it.
 */
const SPEED = 0.55; // screens per second
const INPUTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

export function offerTour(lenis) {
  // Someone who opened a deep link or already scrolled knows where they want to be.
  if (window.location.hash || window.scrollY > 40) return;

  const limit = () => document.documentElement.scrollHeight - window.innerHeight;
  const seconds = limit() / (window.innerHeight * SPEED);
  const length = seconds < 45 ? 'in under a minute' : seconds < 90 ? 'in about a minute' : `in about ${Math.round(seconds / 60)} minutes`;

  const modal = document.createElement('div');
  modal.className = 'tour';
  modal.innerHTML = `
    <div class="tour__card" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text">
      <h2 class="tour__title" id="tour-title">Sit back and watch</h2>
      <p class="tour__text" id="tour-text">The site can play itself like a video, ${length}. Scroll or tap at any moment to take over.</p>
      <button type="button" class="tour__play">▶ Play the tour</button>
      <button type="button" class="tour__skip">I'll scroll myself</button>
    </div>
  `;
  document.body.appendChild(modal);

  const play = qs('.tour__play', modal);
  const skip = qs('.tour__skip', modal);
  const behind = qsa('.site, .dock');
  behind.forEach((el) => { el.inert = true; });
  lenis.stop();
  play.focus({ preventScroll: true });

  const close = () => {
    document.removeEventListener('keydown', onKey);
    behind.forEach((el) => { el.inert = false; });
    modal.remove();
    lenis.start();
  };
  function onKey(event) {
    if (event.key === 'Escape') close();
  }
  document.addEventListener('keydown', onKey);
  skip.addEventListener('click', close);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) close();
  });
  play.addEventListener('click', () => {
    close();
    startTour(lenis, limit);
  });
}

function startTour(lenis, limit) {
  const bar = document.createElement('div');
  bar.className = 'tourbar';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Tour controls');
  bar.innerHTML = `
    <button type="button" class="tourbar__toggle" aria-label="Pause tour">
      <svg class="tourbar__ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" pathLength="1"/></svg>
      <svg class="tourbar__pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z"/></svg>
      <svg class="tourbar__resume" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
    </button>
    <button type="button" class="tourbar__close" aria-label="End tour">✕</button>
  `;
  document.body.appendChild(bar);

  const toggle = qs('.tourbar__toggle', bar);
  const ring = qs('.tourbar__ring circle', bar);
  let playing = false;
  let y = window.scrollY;
  let ramp = 0;

  const step = (time, delta) => {
    const dt = Math.min(delta, 50) / 1000;
    const max = limit();
    ramp = Math.min(1, ramp + dt); // ease in over the first second
    y = Math.min(max, y + window.innerHeight * SPEED * ramp * dt);
    lenis.scrollTo(y, { immediate: true, force: true });
    ring.style.strokeDashoffset = String(1 - (max > 0 ? y / max : 1));
    if (y >= max) end();
  };

  const setPlaying = (next) => {
    if (next === playing) return;
    playing = next;
    bar.classList.toggle('is-paused', !next);
    toggle.setAttribute('aria-label', next ? 'Pause tour' : 'Resume tour');
    if (next) {
      y = window.scrollY; // carry on from wherever the visitor went
      ramp = 0;
      gsap.ticker.add(step);
    } else {
      gsap.ticker.remove(step);
    }
  };

  const interrupt = (event) => {
    if (!bar.contains(event.target)) setPlaying(false);
  };
  const onHidden = () => {
    if (document.hidden) setPlaying(false);
  };

  function end() {
    setPlaying(false);
    INPUTS.forEach((type) => window.removeEventListener(type, interrupt, true));
    document.removeEventListener('visibilitychange', onHidden);
    bar.remove();
  }

  INPUTS.forEach((type) => window.addEventListener(type, interrupt, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', onHidden);
  toggle.addEventListener('click', () => setPlaying(!playing));
  qs('.tourbar__close', bar).addEventListener('click', end);
  setPlaying(true);
}
