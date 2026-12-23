import { gsap } from 'gsap';
import { isFinePointer, prefersReduced, qs } from './utils.js';

export function initCursor() {
  if (prefersReduced() || !isFinePointer()) return;

  const cursor = qs('.cursor');
  if (!cursor) return;

  const root = document.documentElement;
  root.classList.add('has-cursor');

  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.22, ease: 'power3' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.22, ease: 'power3' });

  let visible = false;

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return;
      if (!visible) {
        visible = true;
        gsap.set(cursor, { x: event.clientX, y: event.clientY });
        cursor.classList.add('is-visible');
      }
      xTo(event.clientX);
      yTo(event.clientY);
    },
    { passive: true },
  );

  document.addEventListener('pointerover', (event) => {
    const target = event.target instanceof Element ? event.target.closest('a, button, [data-cursor]') : null;
    cursor.classList.toggle('is-active', Boolean(target));
    cursor.classList.toggle('is-drag', Boolean(target && target.closest('[data-cursor="drag"]')));
  });

  document.addEventListener('pointerout', (event) => {
    if (!event.relatedTarget) cursor.classList.remove('is-visible');
  });

  window.addEventListener('blur', () => cursor.classList.remove('is-visible'));
}
