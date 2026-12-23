import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { prefersReduced, qs, qsa } from './utils.js';

export function initHero() {
  const hero = qs('.hero');
  if (!hero || prefersReduced()) {
    return { play() {} };
  }

  const title = qs('.hero__title', hero);
  const lines = qs('.hero__lines', hero);
  const lineEls = qsa('.hero__line-in', hero);
  const chars = [];
  // Split letters are visual only; the heading carries one clean, unbroken
  // label instead of being read out letter by letter.
  if (title) {
    title.setAttribute('aria-label', (lines || title).textContent.replace(/\s+/g, ' ').trim());
  }
  lineEls.forEach((el) => {
    const split = SplitText.create(el, { type: 'chars', charsClass: 'char', tag: 'span', aria: 'none' });
    const lineChars = [...split.chars];
    // The logo-ring "O" is part of the word: it enters right after the first letter.
    const eyeO = qs('.eye-o', el);
    if (eyeO) lineChars.splice(1, 0, eyeO);
    chars.push(...lineChars);
  });

  const highlightText = qs('.hero__highlight-text', hero);
  const highlightSplit = highlightText
    ? SplitText.create(highlightText, { type: 'chars', charsClass: 'char', tag: 'span', aria: 'none' })
    : { chars: [] };
  const highlightChars = highlightSplit.chars;

  const brand = qs('.brand', hero);
  const tag = qs('.hero__tag', hero);
  const highlightBg = qs('.hero__highlight-bg', hero);
  const sub = qs('.hero__sub', hero);
  const actions = qs('.hero__actions', hero);
  const body = qs('.hero__body', hero);
  const mascot = qs('.hero__mascot', hero);
  const mascotGraphic = qs('.mascot', hero);
  const orbitA = qs('.hero__orbit--a', hero);
  const orbitB = qs('.hero__orbit--b', hero);
  const orbitDot = qs('.hero__orbit-dot', hero);
  const seal = qs('.hero__seal', hero);
  const watermark = qs('.hero__watermark', hero);
  const scrollCue = qs('.hero__scroll', hero);
  const eyeOs = qsa('.eye-o', hero);

  gsap.set([...chars, ...highlightChars], { yPercent: 118, opacity: 0 });
  gsap.set(highlightBg, { scaleX: 0 });
  gsap.set(brand, { y: -16, autoAlpha: 0 });
  gsap.set(tag, { y: -12, autoAlpha: 0 });
  gsap.set(sub, { y: 26, autoAlpha: 0 });
  gsap.set(actions, { y: 28, autoAlpha: 0 });
  gsap.set(mascot, { scale: 0.55, rotate: -12, autoAlpha: 0 });
  if (seal) gsap.set(seal, { autoAlpha: 0, scale: 0.86 });
  gsap.set(scrollCue, { autoAlpha: 0 });

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } });

  tl.to(brand, { y: 0, autoAlpha: 1, duration: 0.7 }, 0)
    .to(tag, { y: 0, autoAlpha: 1, duration: 0.7 }, 0.08)
    .to(
      chars,
      { yPercent: 0, opacity: 1, duration: 1, ease: 'power4.out', stagger: 0.018 },
      0.15,
    )
    .to(
      mascot,
      { scale: 1, rotate: 0, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.5)' },
      0.75,
    )
    .to(seal, { scale: 1, autoAlpha: 0.88, duration: 1.1, ease: 'back.out(1.4)' }, 0.82)
    .to(highlightBg, { scaleX: 1, duration: 0.72, ease: 'power3.inOut' }, 0.88)
    .to(
      highlightChars,
      { yPercent: 0, opacity: 1, duration: 0.78, stagger: 0.038, ease: 'power4.out' },
      0.98,
    )
    .to(sub, { y: 0, autoAlpha: 1, duration: 0.8 }, 1.0)
    .to(actions, { y: 0, autoAlpha: 1, duration: 0.8 }, 1.16)
    .to(scrollCue, { autoAlpha: 1, duration: 0.5 }, 1.85);

  // The logo-ring "O" in "companies" lands with a small overshoot after its word.
  if (eyeOs.length) {
    tl.fromTo(
      eyeOs,
      { scale: 0.3, rotate: -80 },
      { scale: 1, rotate: 0, duration: 0.85, ease: 'back.out(2.2)' },
      0.98,
    );
  }

  // Ambient hero loops — transform / opacity only.
  gsap.to(mascotGraphic, {
    y: -11,
    duration: 3.4,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
  });

  gsap.to(orbitA, { rotate: 360, duration: 26, ease: 'none', repeat: -1 });
  gsap.to(orbitB, { rotate: -360, duration: 38, ease: 'none', repeat: -1 });
  if (seal) gsap.to(seal, { rotate: 360, duration: 46, ease: 'none', repeat: -1 });
  gsap.to(orbitDot, {
    y: -7,
    scale: 1.22,
    duration: 2.1,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
  });

  // Scroll-away parallax on the copy block.
  gsap.to(body, {
    yPercent: 9,
    autoAlpha: 0.2,
    ease: 'none',
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      invalidateOnRefresh: true,
    },
  });

  // The mascot drifts up and grows slightly as the hero leaves — a camera push-in.
  gsap.to(mascot, {
    yPercent: -12,
    scale: 1.09,
    ease: 'none',
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      invalidateOnRefresh: true,
    },
  });

  // The giant watermark drifts slower than the page for depth.
  if (watermark) {
    gsap.fromTo(
      watermark,
      { x: 50, yPercent: 0 },
      {
        x: -70,
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true,
        },
      },
    );
  }

  return {
    play() {
      tl.play(0);
    },
    timeline: tl,
  };
}
