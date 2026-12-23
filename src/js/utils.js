import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const DESKTOP_MQ = '(min-width: 1024px)';
export const FINE_POINTER_MQ = '(hover: hover) and (pointer: fine)';

export const prefersReduced = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isFinePointer = () => window.matchMedia(FINE_POINTER_MQ).matches;

export const qs = (selector, scope = document) => scope.querySelector(selector);

export const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

export function setRegisterLinks(url) {
  qsa('[data-register]').forEach((link) => {
    link.setAttribute('href', url);
  });
}

export function debounce(fn, wait = 120) {
  let timer = 0;
  return (...args) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => fn(...args), wait);
  };
}
