import 'lenis/dist/lenis.css';
import '../styles/base.css';
import '../styles/sections.css';
import '../styles/elevate.css';
import '../styles/dock.css';
import '../styles/tour.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

import { REGISTER_URL } from './config.js';
import { prefersReduced, qs, setRegisterLinks } from './utils.js';
import { initPreloader } from './preloader.js';
import { initEyes } from './eyes.js';
import { initCursor } from './cursor.js';
import { initButtons } from './buttons.js';
import { initHero } from './hero.js';
import { initBackground } from './background.js';
import { initElevation } from './elevation.js';
import { initGap } from './gap.js';
import { initGapFx } from './gapfx.js';
import { initDock } from './dock.js';
import { offerTour } from './tour.js';
import { initHow } from './how.js';
import { initJourney } from './journey.js';
import { initMarquee } from './marquee.js';
import {
  initHeadReveals,
  initBenefits,
  initCounters,
  initAccordion,
  initFinal,
} from './sections.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

// Single source of truth for every registration button.
setRegisterLinks(REGISTER_URL);

function fontsReady(timeout = 1800) {
  if (!document.fonts?.ready) return Promise.resolve();
  const guard = new Promise((resolve) => window.setTimeout(resolve, timeout));
  return Promise.race([document.fonts.ready.catch(() => {}), guard]);
}

function createLenis() {
  const lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.3,
    syncTouch: false,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

function initProgress() {
  const bar = qs('.progress__bar');
  if (!bar) return;
  const setProgress = gsap.quickSetter(bar, 'scaleX');
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => setProgress(self.progress),
    onRefresh: (self) => setProgress(self.progress),
  });
}

function boot() {
  const root = document.documentElement;
  const reduced = prefersReduced();

  initCursor();
  initButtons();

  if (reduced) {
    // Static, fully readable fallback: no smooth scroll, no pins, no preloader.
    initAccordion();
    initDock();
    setRegisterLinks(REGISTER_URL);
    initEyes();
    initGapFx();
    return;
  }

  const lenis = createLenis();
  if (root.classList.contains('is-loading')) lenis.stop();

  // Enables the cinematic decoration layers (grain, scene cuts, pointer extras).
  root.classList.add('is-motion');

  initProgress();
  initGap();
  initGapFx();
  initHow();
  initJourney();
  // Created after the pinned journey so section-color triggers measure the final layout.
  initBackground();
  const marquee = initMarquee(lenis);
  initHeadReveals();
  initBenefits();
  initCounters();
  // Wired before the accordion so the answers dial hears its initial state.
  initElevation();
  initAccordion();
  initFinal();
  initDock(lenis);
  setRegisterLinks(REGISTER_URL);
  initEyes(lenis);

  let heroApi = null;
  let playRequested = false;

  const preloaderTl = initPreloader({
    onReveal: () => {
      playRequested = true;
      heroApi?.play();
    },
    onDone: () => {
      lenis.start();
      root.classList.remove('is-loading');
      ScrollTrigger.refresh();
      marquee.refresh();
      offerTour(lenis);
    },
  });

  // Hero splits after fonts settle so letter spacing is measured correctly.
  fontsReady().then(() => {
    heroApi = initHero();
    if (playRequested) heroApi.play();
    marquee.refresh();
    ScrollTrigger.refresh();
  });

  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });

  return preloaderTl;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
