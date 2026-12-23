import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReduced, qs, qsa } from './utils.js';

const LIGHT_BACKGROUNDS = new Set(['#F6F3EA', '#D4FF3A']);
const normalize = (value) => (value || '').trim().toUpperCase();

/**
 * Section colors
 * --------------
 * Every section keeps its own opaque background, set once, so the seam between
 * sections stays crisp with no color transition.
 *
 * The fixed ambient layer (rings + blobs) sits above all section backgrounds
 * and below section content; its ring color flips per background.
 */
export function initBackground() {
  const root = document.documentElement;
  const sections = qsa('main > section[data-section-bg]');
  const ambient = qs('.ambient');
  const lightRings = qs('.ambient__rings--light');
  const darkRings = qs('.ambient__rings--dark');
  const blobs = qs('.ambient__blobs');
  if (!sections.length || !ambient || !lightRings || !darkRings || !blobs || prefersReduced()) {
    return;
  }

  root.classList.add('has-live-bg');
  gsap.set(lightRings, { autoAlpha: 0 });
  gsap.set(darkRings, { autoAlpha: 0 });

  const items = sections.map((el) => {
    const target = normalize(el.dataset.sectionBg) || '#2B3FFF';
    gsap.set(el, { backgroundColor: target });
    return { el, target, trigger: null };
  });

  function setAmbient(color, animate = true) {
    const lightBg = LIGHT_BACKGROUNDS.has(color);
    const next = {
      light: lightBg ? 0 : 1,
      dark: lightBg ? 1 : 0,
      blobs: lightBg ? 0.62 : 1,
    };

    if (!animate) {
      gsap.set(lightRings, { autoAlpha: next.light });
      gsap.set(darkRings, { autoAlpha: next.dark });
      gsap.set(blobs, { opacity: next.blobs });
      return;
    }

    gsap.to(lightRings, {
      autoAlpha: next.light,
      duration: 0.7,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    gsap.to(darkRings, {
      autoAlpha: next.dark,
      duration: 0.7,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    gsap.to(blobs, {
      opacity: next.blobs,
      duration: 0.8,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }

  // A window per section, tiling the scroll range: the section that holds the
  // line 12% from the bottom of the viewport. We use the windows only to pick
  // the ambient tint (rings / blobs).
  items.forEach((item, index) => {
    item.trigger = ScrollTrigger.create({
      trigger: item.el,
      start: index === 0 ? 'top top' : 'top 88%',
      end: 'bottom 88%',
    });
  });

  let ambientColor = '';

  // Section bounds in document space, derived from the trigger windows so
  // they always include pin spacing. Used to tint the ambient rings by the
  // section sitting under the middle of the viewport.
  function boundsOf(item) {
    const offset = window.innerHeight * 0.88;
    return {
      top: item === items[0] ? 0 : item.trigger.start + offset,
      bottom: item.trigger.end + offset,
    };
  }

  function activeAt(y) {
    const center = y + window.innerHeight * 0.5;
    return items.find((item) => {
      const { top, bottom } = boundsOf(item);
      return center >= top && center < bottom;
    });
  }

  // The ambient tint follows the section under the middle of the viewport.
  function update() {
    const y = window.scrollY;

    const active = activeAt(y);
    if (active && active.target !== ambientColor) {
      ambientColor = active.target;
      setAmbient(active.target);
    }
  }

  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: update,
  });

  // Mid-page loads, refreshes and resizes: snap the ambient tint.
  function syncState() {
    const active = activeAt(window.scrollY);

    const color = active ? active.target : ambientColor || items[0].target;
    ambientColor = color;
    setAmbient(color, false);
  }

  syncState();
  ScrollTrigger.addEventListener('refresh', syncState);
}
