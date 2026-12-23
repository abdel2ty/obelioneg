import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isFinePointer, prefersReduced, qs, qsa } from './utils.js';

const LIGHT_BACKGROUNDS = new Set(['#F6F3EA', '#D4FF3A']);
const normalize = (value) => (value || '').trim().toUpperCase();

/**
 * Section colors
 * --------------
 * Every section keeps its own opaque background, so two sections sharing the
 * screen never fight over one fixed color. A section below the fold is first
 * painted with the previous section's color; when it reaches the trigger line
 * (12% from the bottom of the viewport) it eases to its own color. The seam
 * between sections stays crisp and contrast never depends on scroll position.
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

  const items = sections.map((el, index) => {
    const target = normalize(el.dataset.sectionBg) || '#2B3FFF';
    const prev =
      index === 0
        ? target
        : normalize(sections[index - 1].dataset.sectionBg) || '#2B3FFF';
    return { el, target, prev, activated: index === 0, trigger: null };
  });

  // Incoming sections start in the outgoing section's color.
  items.forEach((item, index) => {
    gsap.set(item.el, { backgroundColor: index === 0 ? item.target : item.prev });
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

  function setBackground(item, immediate = false) {
    if (item.activated) return;
    item.activated = true;

    if (immediate) {
      gsap.set(item.el, { backgroundColor: item.target });
      return;
    }
    gsap.to(item.el, {
      backgroundColor: item.target,
      duration: 0.9,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }

  // Runs on every scroll update (including scrollbar drags / jumps): every
  // section the viewport has reached gets its target color, and the ambient
  // tint follows the window that currently holds the line.
  function update() {
    const y = window.scrollY;

    items.forEach((item) => {
      if (item.activated || y < item.trigger.start - 1) return;
      // A jump that skipped the whole window shouldn't animate offscreen.
      setBackground(item, y > item.trigger.end);
    });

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

  // Mid-page loads, refreshes and resizes: bring every reached section to its
  // final color immediately and snap the ambient tint.
  function syncState() {
    const y = window.scrollY;
    const active = activeAt(y);

    items.forEach((item) => {
      const reached = y >= item.trigger.start - 1 || item.trigger.progress >= 1;
      if (reached) setBackground(item, true);
    });

    const color = active ? active.target : ambientColor || items[0].target;
    ambientColor = color;
    setAmbient(color, false);
  }

  syncState();
  ScrollTrigger.addEventListener('refresh', syncState);

  // ---- Floating rings + blobs (slow, continuous) ----
  qsa('.orb__inner').forEach((inner, index) => {
    gsap.to(inner, {
      x: gsap.utils.random(-22, 22),
      y: gsap.utils.random(-30, 30),
      rotate: gsap.utils.random(-14, 14),
      duration: gsap.utils.random(8, 13),
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      delay: index * 0.22,
    });
  });

  gsap.to('.blob--a', {
    xPercent: -7,
    yPercent: 8,
    scale: 1.08,
    duration: 16,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
  });
  gsap.to('.blob--b', {
    xPercent: 8,
    yPercent: -9,
    scale: 1.1,
    duration: 19,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
  });
  gsap.to('.blob--c', {
    xPercent: -10,
    yPercent: -12,
    scale: 1.15,
    duration: 13,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
  });

  // ---- Scroll parallax on the floating rings ----
  const site = qs('.site');
  qsa('.orb').forEach((orb) => {
    const speed = parseFloat(orb.dataset.parallax || '0');
    gsap.to(orb, {
      yPercent: speed * 120,
      ease: 'none',
      scrollTrigger: {
        trigger: site,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
  });

  // ---- Pointer parallax (fine pointers only) ----
  if (isFinePointer()) {
    const ringX = gsap.quickTo([lightRings, darkRings], 'x', { duration: 0.9, ease: 'power3' });
    const ringY = gsap.quickTo([lightRings, darkRings], 'y', { duration: 0.9, ease: 'power3' });
    const blobX = gsap.quickTo(blobs, 'x', { duration: 1.1, ease: 'power3' });
    const blobY = gsap.quickTo(blobs, 'y', { duration: 1.1, ease: 'power3' });

    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch') return;
        const nx = (event.clientX / window.innerWidth - 0.5) * 2;
        const ny = (event.clientY / window.innerHeight - 0.5) * 2;
        ringX(nx * 20);
        ringY(ny * 14);
        blobX(-nx * 34);
        blobY(-ny * 24);
      },
      { passive: true },
    );
  }
}
