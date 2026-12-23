import { gsap } from 'gsap';
import { debounce, prefersReduced, qs, qsa } from './utils.js';

/**
 * Two infinite marquees in opposite directions.
 * Scroll velocity from Lenis adds a temporary speed boost that decays smoothly,
 * and visitors can grab and fling the strip with mouse, pen, or touch.
 */
export function initMarquee(lenis) {
  const elements = qsa('[data-marquee]');
  if (!elements.length || prefersReduced()) {
    return { refresh() {} };
  }

  let boost = 0;
  const MAX_BOOST = 9;

  if (lenis) {
    lenis.on('scroll', ({ velocity }) => {
      const v = Math.abs(velocity || 0);
      if (v > 0.02) {
        boost = Math.min(MAX_BOOST, Math.max(boost, v * 0.28));
      }
    });
  }

  const states = elements.map((el) => {
    const track = qs('.marquee__track', el);
    const direction = parseFloat(el.dataset.direction || '-1') || -1;
    const speed = parseFloat(el.dataset.speed || '44') || 44;
    return { track, direction, speed, half: 0, x: 0 };
  });

  function measure() {
    states.forEach((state) => {
      if (!state.track) return;
      state.half = state.track.scrollWidth / 2;
      if (state.half > 0) {
        state.x = gsap.utils.wrap(-state.half, 0, state.x);
        gsap.set(state.track, { x: state.x });
      }
    });
  }

  measure();

  if (document.fonts?.ready) {
    document.fonts.ready.then(measure).catch(() => {});
  }
  window.addEventListener('resize', debounce(measure, 140));

  // ---------- Grab + fling ----------
  const zone = qs('[data-marquee-zone]') || elements[0].parentElement;
  let dragging = false;
  let activeId = null;
  let lastX = 0;
  let lastT = 0;
  let pointerVelocity = 0; // px per second while dragging
  let fling = 0; // px per second after release
  let pendingDrag = 0; // px to inject into the next ticker frame

  if (zone) {
    zone.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      activeId = event.pointerId;
      dragging = true;
      lastX = event.clientX;
      lastT = performance.now();
      pointerVelocity = 0;
      fling = 0;
      zone.classList.add('is-dragging');
      try {
        zone.setPointerCapture(activeId);
      } catch {
        /* Pointer capture is an enhancement only. */
      }
    });

    zone.addEventListener('pointermove', (event) => {
      if (!dragging || event.pointerId !== activeId) return;
      const now = performance.now();
      const dx = event.clientX - lastX;
      const dt = Math.max(8, now - lastT);
      pendingDrag += dx;
      pointerVelocity = pointerVelocity * 0.25 + (dx / dt) * 1000 * 0.75;
      lastX = event.clientX;
      lastT = now;
    });

    const release = (event) => {
      if (event.pointerId !== activeId) return;
      const idle = performance.now() - lastT;
      dragging = false;
      activeId = null;
      zone.classList.remove('is-dragging');
      fling = idle > 90 ? 0 : gsap.utils.clamp(-2600, 2600, pointerVelocity);
      pointerVelocity = 0;
    };

    zone.addEventListener('pointerup', release);
    zone.addEventListener('pointercancel', release);
    zone.addEventListener('lostpointercapture', release);
  }

  let onScreen = false;
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
  }).observe(zone);

  gsap.ticker.add((time, deltaTime) => {
    if (!onScreen) return;
    const dt = Math.min(deltaTime || 16.67, 50) / 1000;
    boost *= Math.pow(0.9, dt * 60);
    fling *= Math.pow(0.94, dt * 60);
    if (Math.abs(fling) < 8) fling = 0;

    const injected = pendingDrag + (dragging ? 0 : fling * dt);
    pendingDrag = 0;

    states.forEach((state) => {
      if (!state.track || !state.half) return;
      const velocity = state.speed * (dragging ? 0.15 : 1) + boost * 34;
      state.x = gsap.utils.wrap(
        -state.half,
        0,
        state.x + state.direction * velocity * dt + injected,
      );
      gsap.set(state.track, { x: state.x });
    });
  });

  return { refresh: measure };
}
