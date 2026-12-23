import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReduced, qs, qsa } from './utils.js';

/**
 * Scene cuts
 * ----------
 * Every chapter boundary gets its own transition instead of one repeated
 * effect. Seven boundaries, seven ideas:
 *
 *   1. hero → gap      blink       two cream eyelids close and part
 *   2. gap → how       shatter     dark facets burst outward from ring arcs
 *   3. how → journey   strip       twelve numbered lime frames rise, then fly up
 *   4. journey → who   kinetic     giant type rows whip in and out from both sides
 *   5. who → get       fold        a blue leaf turns in 3D to reveal a cream card
 *   6. get → pilot     lockup      the OBELION mark assembles, winks, then zooms past
 *   7. pilot → answers sweep       a 12-tick clock hand wipes the dark away
 *
 * The final section keeps its own ring-portal reveal (see sections.js).
 * Each cut is time-driven, so a slow scroller never gets stuck under an overlay.
 */

const RING_PATH =
  'M 0 -100 A 100 100 0 1 1 0 100 A 100 100 0 1 1 0 -100 Z M 0 -47 A 47 47 0 1 1 0 47 A 47 47 0 1 1 0 -47 Z';

const pad2 = (n) => String(n).padStart(2, '0');

function sceneMarkup() {
  const slats = Array.from(
    { length: 12 },
    (_, i) => `<div class="strip__slat"><span class="strip__num">${pad2(i + 1)}</span></div>`,
  ).join('');
  const tiles = Array.from({ length: 24 }, () => '<i class="shatter__tile"></i>').join('');
  const wedges = Array.from({ length: 12 }, () => '<i class="sweep__wedge"></i>').join('');
  const ticks = Array.from(
    { length: 12 },
    (_, i) => `<i class="sweep__tick" style="--i:${i}"></i>`,
  ).join('');

  return `
    <!-- 1 · blink : hero → gap -->
    <div class="cut__scene cut__blink">
      <div class="blink__lid blink__lid--top"></div>
      <div class="blink__lid blink__lid--bottom"></div>
      <span class="blink__lash"></span>
    </div>

    <!-- 2 · shatter : gap → how -->
    <div class="cut__scene cut__shatter">
      <svg class="shatter__arcs" viewBox="-150 -150 300 300">
        <path class="shatter__arc shatter__arc--blue" d="M -35.7 -114.6 A 120 120 0 0 1 82.4 -87.2" />
        <path class="shatter__arc shatter__arc--cream" d="M 94.7 -73.7 A 120 120 0 0 1 94.7 73.7" />
        <path class="shatter__arc shatter__arc--lime" d="M 82.4 87.2 A 120 120 0 0 1 -35.7 114.6" />
        <path class="shatter__arc shatter__arc--orange" d="M -52.7 108.8 A 120 120 0 0 1 -114.1 -38.9" />
      </svg>
      <div class="shatter__grid">${tiles}</div>
    </div>

    <!-- 3 · strip : how → journey -->
    <div class="cut__scene cut__strip">
      <div class="strip__slats">${slats}</div>
    </div>

    <!-- 4 · kinetic : journey → who -->
    <div class="cut__scene cut__kinetic">
      <div class="kinetic__rows">
        <p class="kinetic__row kinetic__row--1">WHO CAN JOIN</p>
        <p class="kinetic__row kinetic__row--2">BUILDING VENTURES. DEVELOPING BUILDERS.</p>
        <p class="kinetic__row kinetic__row--3">ONE TEAM. ONE VENTURE. 12 WEEKS.</p>
        <p class="kinetic__row kinetic__row--4">THE PILOT COHORT</p>
      </div>
    </div>

    <!-- 5 · fold : who → get -->
    <div class="cut__scene cut__fold">
      <div class="fold__stage">
        <div class="fold__base">
          <span class="fold__base-num">05</span>
          <span class="fold__base-rule"></span>
          <span class="fold__base-word">What you get</span>
        </div>
        <div class="fold__leaf">
          <div class="fold__face fold__face--front">
            <span class="fold__front-num">05</span>
            <span class="fold__front-word">What you get</span>
            <span class="fold__shade"></span>
          </div>
          <div class="fold__face fold__face--back">
            <span class="fold__back-num">05</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 6 · lockup : get → pilot -->
    <div class="cut__scene cut__lockup">
      <div class="lockup__inner">
        <div class="lockup__brand">
          <svg class="lockup__mark" viewBox="-120 -120 240 240">
            <path class="lockup__ring" fill-rule="evenodd" d="${RING_PATH}" />
            <circle class="lockup__eye" cx="-16" cy="0" r="12.5" />
            <circle class="lockup__eye" cx="16" cy="0" r="12.5" />
          </svg>
          <p class="lockup__word">
            <span class="lockup__mask"><span class="lockup__part lockup__part--a">OBE</span></span><span class="lockup__mask"><span class="lockup__part lockup__part--b">LION</span></span>
          </p>
        </div>
        <span class="lockup__rule"></span>
        <p class="lockup__tag">Building Ventures. Developing Builders.</p>
      </div>
    </div>

    <!-- 7 · sweep : pilot → answers -->
    <div class="cut__scene cut__sweep">
      ${wedges}
      <div class="sweep__dial">
        <svg class="sweep__ring" viewBox="-200 -200 400 400" aria-hidden="true" focusable="false">
          <circle class="sweep__ring-line" cx="0" cy="0" r="186" />
          <circle class="sweep__ring-line sweep__ring-line--inner" cx="0" cy="0" r="118" />
        </svg>
        ${ticks}
        <span class="sweep__hand"></span>
        <span class="sweep__hub"></span>
      </div>
    </div>
  `;
}

/* ---------- 1 · Blink ---------- */

function playBlink(root) {
  const top = qs('.blink__lid--top', root);
  const bottom = qs('.blink__lid--bottom', root);
  const lash = qs('.blink__lash', root);

  return gsap
    .timeline()
    .set(root, { autoAlpha: 1 })
    .fromTo(lash, { scaleX: 0, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, duration: 0.12, ease: 'power2.out' }, 0)
    .fromTo(top, { yPercent: 0, scaleY: 1.05 }, { scaleY: 1, duration: 0.14, ease: 'power2.out' }, 0)
    .fromTo(bottom, { yPercent: 0, scaleY: 1.05 }, { scaleY: 1, duration: 0.14, ease: 'power2.out' }, 0)
    .to(lash, { scaleX: 0.12, autoAlpha: 0, duration: 0.2, ease: 'power2.in' }, 0.12)
    .to(top, { yPercent: -104, duration: 0.64, ease: 'power4.inOut' }, 0.2)
    .to(bottom, { yPercent: 104, duration: 0.64, ease: 'power4.inOut' }, 0.2)
    .to(root, { autoAlpha: 0, duration: 0.24, ease: 'power2.inOut' }, 0.84);
}

/* ---------- 2 · Shatter ---------- */

function playShatter(root) {
  const tiles = qsa('.shatter__tile', root);
  const arcs = qs('.shatter__arcs', root);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const halfDiag = Math.hypot(vw, vh) / 2;

  const tl = gsap
    .timeline()
    .set(root, { autoAlpha: 1 })
    .fromTo(
      arcs,
      { scale: 0.35, rotation: -55, autoAlpha: 0 },
      { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.2, ease: 'power3.out' },
      0,
    )
    .to(arcs, { scale: 2.7, rotation: 52, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0.16);

  tiles.forEach((tile) => {
    const r = tile.getBoundingClientRect();
    const dx = r.left + r.width / 2 - vw / 2;
    const dy = r.top + r.height / 2 - vh / 2;
    const dist = Math.hypot(dx, dy) || 1;
    const reach = Math.max(vw, vh) * (0.92 + Math.random() * 0.5);
    const wait = Math.min(1, dist / halfDiag);
    tl.fromTo(
      tile,
      { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1 },
      {
        x: (dx / dist) * reach,
        y: (dy / dist) * reach,
        rotation: (Math.random() - 0.5) * 170,
        scale: 0.55 + Math.random() * 0.85,
        autoAlpha: 0,
        duration: 0.62,
        ease: 'power3.in',
      },
      0.12 + wait * 0.14,
    );
  });

  return tl.to(root, { autoAlpha: 0, duration: 0.24, ease: 'power1.inOut' }, 0.86);
}

/* ---------- 3 · Strip ---------- */

function playStrip(root) {
  const slats = qsa('.strip__slat', root);
  const nums = qsa('.strip__num', root);

  const tl = gsap.timeline().set(root, { autoAlpha: 1 });

  slats.forEach((slat, i) => {
    tl.fromTo(
      slat,
      { yPercent: i % 2 === 0 ? -102 : 102 },
      { yPercent: 0, duration: 0.32, ease: 'power4.out' },
      i * 0.015,
    );
  });

  nums.forEach((num, i) => {
    tl.fromTo(
      num,
      { yPercent: 130, autoAlpha: 0.2 },
      { yPercent: 0, autoAlpha: 1, duration: 0.28, ease: 'back.out(1.8)' },
      0.1 + i * 0.016,
    );
  });

  slats.forEach((slat, i) => {
    tl.to(slat, { yPercent: -104, duration: 0.36, ease: 'power4.inOut' }, 0.54 + i * 0.018);
  });

  return tl.to(root, { autoAlpha: 0, duration: 0.2, ease: 'power2.inOut' }, 1.0);
}

/* ---------- 4 · Kinetic ---------- */

function playKinetic(root) {
  const rows = qsa('.kinetic__row', root);
  const vw = window.innerWidth;
  const enter = [0, 0.04, 0.08, 0.02];
  const fromLeft = [true, false, true, false];

  const tl = gsap.timeline().set(root, { autoAlpha: 1 });

  rows.forEach((row, i) => {
    const left = fromLeft[i];
    const w = row.offsetWidth;
    const rest = (vw - w) * (i % 2 === 0 ? 0.58 : 0.4);
    const startX = left ? -w - 40 : vw + 40;
    const endX = left ? vw + 40 : -w - 40;

    tl.fromTo(
      row,
      { x: startX, skewX: left ? -9 : 9 },
      { x: rest, skewX: 0, duration: 0.44, ease: 'power4.out' },
      enter[i],
    ).to(
      row,
      { x: endX, skewX: left ? 11 : -11, duration: 0.3, ease: 'power3.in' },
      0.66 + (i % 2) * 0.03,
    );
  });

  return tl.to(root, { autoAlpha: 0, duration: 0.2, ease: 'power2.inOut' }, 0.94);
}

/* ---------- 5 · Fold ---------- */

function playFold(root) {
  const stage = qs('.fold__stage', root);
  const base = qs('.fold__base', root);
  const leaf = qs('.fold__leaf', root);
  const shade = qs('.fold__shade', root);

  return gsap
    .timeline()
    .set(root, { autoAlpha: 1 })
    .set(leaf, { rotationY: 0 })
    .fromTo(stage, { scale: 1.06 }, { scale: 1, duration: 0.7, ease: 'power3.out' }, 0)
    .fromTo(base, { xPercent: 4, scale: 1.08 }, { xPercent: 0, scale: 1, duration: 0.72, ease: 'power3.out' }, 0.04)
    .fromTo(shade, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.34, ease: 'power1.in' }, 0.06)
    .to(leaf, { rotationY: -124, duration: 0.58, ease: 'power3.inOut' }, 0.06)
    .to(root, { autoAlpha: 0, duration: 0.24, ease: 'power2.inOut' }, 0.9);
}

/* ---------- 6 · Lockup ---------- */

function playLockup(root) {
  const inner = qs('.lockup__inner', root);
  const mark = qs('.lockup__mark', root);
  const eyes = qsa('.lockup__eye', root);
  const parts = qsa('.lockup__part', root);
  const rule = qs('.lockup__rule', root);
  const tag = qs('.lockup__tag', root);

  return gsap
    .timeline()
    .set(root, { autoAlpha: 1 })
    .set(inner, { scale: 1, autoAlpha: 1, transformOrigin: '50% 50%' })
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
    .to(root, { autoAlpha: 0, duration: 0.2, ease: 'power1.inOut' }, 1.08);
}

/* ---------- 7 · Sweep ---------- */

function playSweep(root) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cx = vw / 2;
  const cy = vh / 2;
  const far = Math.hypot(vw, vh) * 1.6;
  const wedges = qsa('.sweep__wedge', root);
  const ticks = qsa('.sweep__tick', root);
  const dial = qs('.sweep__dial', root);
  const hand = qs('.sweep__hand', root);

  const point = (deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(cx + Math.cos(a) * far).toFixed(1)}px ${(cy + Math.sin(a) * far).toFixed(1)}px`;
  };

  wedges.forEach((wedge, i) => {
    const a0 = i * 30;
    const pts = [`${cx}px ${cy}px`];
    for (let a = a0; a <= a0 + 30; a += 5) pts.push(point(a));
    wedge.style.clipPath = `polygon(${pts.join(',')})`;
  });

  const dur = 0.78;
  const t0 = 0.04;
  // Inverse of power1.inOut, so each wedge vanishes the instant the hand crosses it.
  const inverse = (y) => (y < 0.5 ? Math.sqrt(y / 2) : 1 - Math.sqrt((1 - y) / 2));

  const tl = gsap
    .timeline()
    .set(root, { autoAlpha: 1 })
    .set(wedges, { autoAlpha: 1 })
    .set(ticks, { scale: 1, backgroundColor: '#F6F3EA' })
    .fromTo(
      dial,
      { scale: 0.78, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: 0.3, ease: 'power3.out' },
      0,
    )
    .fromTo(hand, { rotation: 0 }, { rotation: 360, duration: dur, ease: 'power1.inOut' }, t0);

  wedges.forEach((wedge, i) => {
    const at = t0 + inverse(i / 12) * dur;
    tl.to(wedge, { autoAlpha: 0, duration: 0.05, ease: 'power1.out' }, Math.max(0, at - 0.015));
  });

  ticks.forEach((tick, i) => {
    const at = t0 + inverse(i / 12) * dur;
    tl.fromTo(
      tick,
      { scale: 1, backgroundColor: '#F6F3EA' },
      {
        scale: 2.1,
        backgroundColor: '#D4FF3A',
        duration: 0.1,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
        immediateRender: false,
      },
      at,
    );
  });

  return tl
    .to(dial, { autoAlpha: 0, duration: 0.16, ease: 'power1.in' }, 0.84)
    .to(root, { autoAlpha: 0, duration: 0.08 }, 0.98);
}

const BUILDERS = [playBlink, playShatter, playStrip, playKinetic, playFold, playLockup, playSweep];

export function initTransitions() {
  if (prefersReduced()) return;

  const sections = qsa('.site main > section');
  if (sections.length < 3) return;

  const stage = document.createElement('div');
  stage.className = 'cut';
  stage.setAttribute('aria-hidden', 'true');
  stage.innerHTML = sceneMarkup();
  document.body.appendChild(stage);

  const scenes = qsa('.cut__scene', stage);
  let activeTl = null;
  let activeScene = null;
  let refreshing = false;

  ScrollTrigger.addEventListener('refreshInit', () => {
    refreshing = true;
  });
  ScrollTrigger.addEventListener('refresh', () => {
    gsap.delayedCall(0.06, () => {
      refreshing = false;
    });
  });

  function play(index) {
    const build = BUILDERS[index - 1];
    const scene = scenes[index - 1];
    if (!build || !scene) return;

    if (activeTl) {
      activeTl.kill();
      if (activeScene) gsap.set(activeScene, { autoAlpha: 0 });
    }

    activeScene = scene;
    activeTl = build(scene);
    const own = activeTl;
    own.eventCallback('onComplete', () => {
      if (activeTl === own) activeTl = null;
    });
  }

  // Only cut when the destination chapter has genuinely arrived on screen.
  function cut(index) {
    if (refreshing || document.documentElement.classList.contains('is-loading')) return;
    const section = sections[index];
    if (!section || index < 1) return;
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.bottom <= vh * 0.12 || rect.top >= vh * 0.98) return;
    play(index);
  }

  // Chapters 1..n-2 each own a scene; the hero is opened by the preloader and
  // the final CTA owns its ring portal.
  for (let i = 1; i < sections.length - 1; i += 1) {
    ScrollTrigger.create({
      trigger: sections[i],
      start: 'top 55%',
      end: 'bottom 55%',
      onEnter: () => cut(i),
      onLeaveBack: () => cut(i - 1),
    });
  }
}
