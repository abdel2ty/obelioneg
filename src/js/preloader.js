import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { prefersReduced } from './utils.js';

/**
 * Ring draw → eyes open + blink → wordmark → circular wipe.
 * Calls onReveal as the wipe starts (so hero motion overlaps it) and onDone afterwards.
 */
export function initPreloader({ onReveal, onDone } = {}) {
  const root = document.documentElement;
  const preloader = document.getElementById('preloader');

  const finishImmediately = () => {
    root.classList.remove('is-loading');
    preloader?.remove();
    onReveal?.();
    onDone?.();
  };

  if (!preloader || prefersReduced()) {
    finishImmediately();
    return null;
  }

  root.classList.add('is-loading');

  const logo = preloader.querySelector('.preloader__logo');
  const ring = preloader.querySelector('.preloader__ring');
  const eyes = Array.from(preloader.querySelectorAll('.eye__blink'));
  const word = preloader.querySelector('.preloader__word');
  const orbit = preloader.querySelector('.preloader__orbit');
  const tag = preloader.querySelector('.preloader__tag');
  const countWrap = preloader.querySelector('.preloader__count');
  const count = preloader.querySelector('[data-pre-count]');

  const length = typeof ring.getTotalLength === 'function' ? ring.getTotalLength() : 461.8;

  gsap.set(ring, { strokeDasharray: length, strokeDashoffset: length });
  gsap.set(eyes, { scaleY: 0, transformOrigin: '50% 50%' });
  gsap.set(word, { autoAlpha: 1 });
  gsap.set(preloader, { clipPath: 'circle(150% at 50% 50%)' });
  if (orbit) gsap.set(orbit, { autoAlpha: 0, scale: 0.72, rotate: -40 });
  if (tag) gsap.set(tag, { autoAlpha: 0, y: -10 });
  if (countWrap) gsap.set(countWrap, { autoAlpha: 0 });

  const loading = { value: 0 };

  const split = SplitText.create(word, {
    type: 'chars',
    charsClass: 'pre-char',
    tag: 'span',
    aria: 'none',
  });
  gsap.set(split.chars, { yPercent: 125, opacity: 0 });

  let revealFired = false;
  const fireReveal = () => {
    if (revealFired) return;
    revealFired = true;
    onReveal?.();
  };

  const tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: () => {
      root.classList.remove('is-loading');
      preloader.remove();
      onDone?.();
    },
  });

  tl.to(ring, { strokeDashoffset: 0, duration: 1.15, ease: 'power2.inOut' }, 0)
    .from(logo, { scale: 0.88, rotate: -14, duration: 1.15, ease: 'power3.out' }, 0)
    .to(eyes, { scaleY: 1, duration: 0.42, ease: 'back.out(2.2)', stagger: 0.08 }, '-=0.12');

  // Framing details: orbit, tagline, and a loading counter that runs to 100.
  if (orbit) {
    tl.to(orbit, { autoAlpha: 1, scale: 1, rotate: 40, duration: 1.7, ease: 'power2.out' }, 0);
  }
  if (tag) tl.to(tag, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.18);
  if (countWrap) tl.to(countWrap, { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, 0.12);
  if (count) {
    tl.to(
      loading,
      {
        value: 100,
        duration: 1.75,
        ease: 'power2.inOut',
        onUpdate: () => {
          count.textContent = String(Math.round(loading.value)).padStart(2, '0');
        },
      },
      0.04,
    );
  }

  tl.to(
    eyes,
    { scaleY: 0.12, duration: 0.08, ease: 'power2.in', yoyo: true, repeat: 1, stagger: 0.03 },
    '+=0.14',
  )
    .to(
      eyes,
      { scaleY: 0.12, duration: 0.07, ease: 'power2.in', yoyo: true, repeat: 1, stagger: 0.03 },
      '+=0.1',
    )
    .to(split.chars, { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.042 }, '-=0.48')
    .addLabel('wipe', '+=0.16')
    .call(fireReveal, null, 'wipe')
    .to(logo, { scale: 1.28, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 'wipe')
    .to(word, { autoAlpha: 0, y: -14, duration: 0.3, ease: 'power2.in' }, 'wipe');

  const framing = [orbit, tag, countWrap].filter(Boolean);
  if (framing.length) {
    tl.to(framing, { autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, 'wipe');
  }

  tl.to(
    preloader,
    { clipPath: 'circle(0% at 50% 50%)', duration: 0.95, ease: 'power4.inOut' },
    'wipe+=0.08',
  );

  return tl;
}
