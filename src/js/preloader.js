import { gsap } from 'gsap';
import { prefersReduced } from './utils.js';

/**
 * Intro: the lockup assembles, winks, then zooms past the viewer.
 * Calls onReveal as the overlay starts fading and onDone once it is gone.
 */
export function initPreloader({ onReveal, onDone } = {}) {
  const root = document.documentElement;
  const preloader = document.getElementById('preloader');

  if (!preloader || prefersReduced()) {
    root.classList.remove('is-loading');
    preloader?.remove();
    onReveal?.();
    onDone?.();
    return null;
  }

  root.classList.add('is-loading');

  const inner = preloader.querySelector('.lockup__inner');
  const mark = preloader.querySelector('.lockup__mark');
  const eyes = preloader.querySelectorAll('.lockup__eye');
  const parts = preloader.querySelectorAll('.lockup__part');
  const rule = preloader.querySelector('.lockup__rule');
  const tag = preloader.querySelector('.lockup__tag');

  const tl = gsap
    .timeline({
      paused: true,
      onComplete: () => {
        root.classList.remove('is-loading');
        preloader.remove();
        onDone?.();
      },
    })
    .set(inner, { autoAlpha: 1, transformOrigin: '50% 50%' }, 0)
    .fromTo(
      mark,
      { scale: 0.15, rotation: -140, autoAlpha: 0, transformOrigin: '50% 50%' },
      { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.5, ease: 'back.out(1.7)' },
      0,
    )
    .fromTo(
      eyes,
      { scale: 0, transformOrigin: '50% 50%' },
      { scale: 1, duration: 0.4, ease: 'back.out(3)', stagger: 0.07 },
      0.2,
    )
    .fromTo(parts, { yPercent: 118 }, { yPercent: 0, duration: 0.46, ease: 'power4.out', stagger: 0.055 }, 0.14)
    .fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.34, ease: 'power3.out' }, 0.4)
    .fromTo(tag, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.34, ease: 'power3.out' }, 0.44)
    .to(eyes, { scaleY: 0.1, duration: 0.07, ease: 'power2.in', yoyo: true, repeat: 1, stagger: 0.03 }, 0.72)
    .to(inner, { scale: 8.5, duration: 0.36, ease: 'power3.in' }, 0.86)
    .to(inner, { autoAlpha: 0, duration: 0.14, ease: 'power1.in' }, 1.04)
    .call(() => onReveal?.(), null, 1.08)
    .to(preloader, { autoAlpha: 0, duration: 0.2, ease: 'power1.inOut' }, 1.08);

  // Wait for the brand font (briefly) so the wordmark doesn't swap mid-intro.
  const guard = new Promise((resolve) => window.setTimeout(resolve, 1200));
  Promise.race([document.fonts?.ready, guard]).then(() => tl.play());

  return tl;
}
