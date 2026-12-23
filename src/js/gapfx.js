import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReduced, qs, qsa } from './utils.js';

/**
 * Living backgrounds for The Gap: one canvas per scene, each drawing its own idea.
 * silos: two swarms that never mix · journey: signals that die halfway
 * experience: a 3D land split by a rift · idea: a sunburst with orbits
 */
const TAU = Math.PI * 2;
const BLUE = '43,63,255';
const INK = '11,11,11';
const CREAM = '246,243,234';
const LIME = '212,255,58';
const ORANGE = '255,90,31';
const rgba = (c, a) => `rgba(${c},${a})`;
const rand = (a, b) => a + Math.random() * (b - a);

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function dot(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

const SCENES = {
  silos() {
    const dust = Array.from({ length: 90 }, (_, i) => ({ k: i % 3, u: rand(-1, 1), v: Math.random(), s: rand(0.02, 0.07) }));
    const COLORS = [BLUE, LIME, ORANGE];
    return (ctx, { w, h, cx, cy, sw, t, mouse }) => {
      const floor = cy + sw * 0.4;
      const sway = mouse.active ? (mouse.x / w - 0.5) * 30 : 0;

      // A floor running to the horizon.
      ctx.lineWidth = 1;
      for (let i = -14; i <= 14; i += 1) {
        ctx.strokeStyle = rgba(CREAM, 0.09);
        line(ctx, cx + i * 36 - sway, floor - 60, cx + i * 190 - sway * 3, h);
      }
      for (let i = 0; i < 9; i += 1) {
        const k = ((i + (t * 0.25) % 1) / 9) ** 2;
        ctx.strokeStyle = rgba(CREAM, 0.14 * k);
        line(ctx, 0, floor - 60 + k * (h - floor + 60), w, floor - 60 + k * (h - floor + 60));
      }

      // One spotlight per silo; their light and dust never mix.
      COLORS.forEach((color, k) => {
        const x = cx + (k - 1) * sw * 0.35;
        const half = sw * 0.155;
        const beam = ctx.createLinearGradient(0, 0, 0, floor);
        beam.addColorStop(0, rgba(color, 0.04));
        beam.addColorStop(1, rgba(color, 0.34 + 0.06 * Math.sin(t * 1.4 + k * 2)));
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(x - half * 0.2 + sway, 0);
        ctx.lineTo(x + half * 0.2 + sway, 0);
        ctx.lineTo(x + half, floor);
        ctx.lineTo(x - half, floor);
        ctx.fill();
        for (let r = 0; r < 4; r += 1) {
          const p = (r / 4 + t * 0.18 + k * 0.1) % 1;
          ctx.beginPath();
          ctx.ellipse(x, floor, half * (0.7 + p), half * (0.7 + p) * 0.24, 0, 0, TAU);
          ctx.strokeStyle = rgba(color, 0.75 * (1 - p));
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        dust.filter((d) => d.k === k).forEach((d) => {
          const v = (d.v + t * d.s) % 1;
          const y = floor * (1 - v);
          const spread = half * (0.2 + 0.8 * (y / floor));
          dot(ctx, x + d.u * spread + sway * (1 - y / floor), y, 1.8, rgba(color, Math.sin(v * Math.PI)));
        });
      });
    };
  },

  journey() {
    const stars = Array.from({ length: 110 }, () => [Math.random(), Math.random(), rand(0.6, 2)]);
    const SIGNS = [[3, 'Problem', -1], [7, 'Lessons', 1], [11, 'Quizzes', -1], [15, 'Certificate', 1]];
    const END = 20;
    const FEET = 0.91; // how far ahead of the camera the learner stands
    const REACH = 0.64; // share of the half road the swerve covers
    const curve = (z) => Math.sin(z * 0.62) * 0.8;
    // -1 = left, 1 = right: each sign pulls the learner to its side.
    const lane = (z) => -Math.cos(((z - 3) * Math.PI) / 4) * Math.max(0, Math.min(1, (END - 1 - z) / 3));
    let cam = 0;

    const mascot = (ctx, x, y, r, ring, pupil, look) => {
      ctx.beginPath();
      ctx.arc(x, y, r * 0.735, 0, TAU);
      ctx.strokeStyle = ring;
      ctx.lineWidth = r * 0.53;
      ctx.stroke();
      [-1, 1].forEach((side) => dot(ctx, x + side * r * 0.16 + look * r * 0.1, y, r * 0.125, pupil));
    };

    const pill = (ctx, text, x, y, size, bg, fg) => {
      ctx.font = `800 ${size}px Unbounded, sans-serif`;
      const width = ctx.measureText(text.toUpperCase()).width + size * 1.6;
      ctx.beginPath();
      ctx.roundRect(x - width / 2, y - size * 1.1, width, size * 2.2, size * 1.1);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text.toUpperCase(), x, y + size * 0.05);
    };

    return (ctx, { w, h, cx, sw, t, dt, p, mouse }) => {
      const narrow = w < 900;
      const hy = h * (narrow ? 0.56 : 0.44);
      const look = mouse.active ? mouse.x / w - 0.5 : 0;
      const vx = cx - look * 40;
      const half = narrow ? w * 0.42 : sw * 0.42;
      const drop = h - hy;
      cam += (p * (END - 2.2) - cam) * (dt ? Math.min(1, dt * 7) : 1);

      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#070a33');
      sky.addColorStop(hy / h, '#2b3fff');
      sky.addColorStop(Math.min(1, hy / h + 0.02), '#10165c');
      sky.addColorStop(1, '#070a33');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      stars.forEach(([x, y, r], i) => dot(ctx, x * w, y * hy * 0.95, r, rgba(CREAM, 0.35 + 0.35 * Math.sin(t * 2 + i))));
      glow(ctx, vx, hy, w * 0.34, '150,170,255', 0.85);

      // The real users: always on the horizon, never any closer.
      const uy = hy - h * 0.1;
      glow(ctx, vx, uy, sw * 0.3, LIME, 0.3);
      [-2, -1, 0, 1, 2].forEach((i) => {
        const y = uy + Math.sin(t * 2 + i) * 5 + Math.abs(i) * 6;
        mascot(ctx, vx + i * sw * 0.085, y, sw * (i ? 0.028 : 0.04), rgba(LIME, 1), rgba(CREAM, 1), -look);
      });
      pill(ctx, 'Real users', vx, uy - sw * 0.085, Math.max(10, sw * 0.022), rgba(LIME, 1), '#0b0b0b');

      const at = (z) => {
        const d = Math.max(0.35, z - cam);
        const k = 1.6 / (d + 0.6);
        const bend = (curve(z) - curve(cam + FEET)) * half * Math.min(1.1, k);
        return { d, k, y: hy + drop * Math.min(1.4, k * 0.62), x: vx + bend + look * 60 * Math.min(1, k) };
      };

      // The road winds left and right and stops at END; past it there is nothing.
      const near = at(cam + 0.35);
      const far = at(END);
      const edge = (q, side) => q.x + side * half * q.k;
      const points = [];
      for (let z = cam + 0.35; z < END; z += 0.2) points.push(at(z));
      points.push(far);
      ctx.beginPath();
      points.forEach((q) => ctx.lineTo(edge(q, -1), q.y));
      [...points].reverse().forEach((q) => ctx.lineTo(edge(q, 1), q.y));
      ctx.fillStyle = rgba(INK, 0.9);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = rgba(LIME, 1);
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        points.forEach((q) => ctx.lineTo(edge(q, side), q.y));
        ctx.stroke();
      });
      for (let z = Math.floor(cam) + 1; z < END - 0.5; z += 1) {
        const a = at(z);
        const b = at(z + 0.5);
        ctx.lineWidth = Math.max(1, 9 * a.k);
        ctx.strokeStyle = rgba(CREAM, 0.35);
        line(ctx, a.x, a.y, b.x, b.y);
      }

      // The learner's zigzag: from one station to the next.
      for (let z = cam + 0.45; z < END - 1; z += 0.28) {
        const q = at(z);
        const done = z < cam + FEET;
        dot(ctx, q.x + lane(z) * half * q.k * REACH, q.y, Math.max(1, 5 * q.k), rgba(LIME, done ? 0.95 : 0.4));
      }

      // Barrier at the end of the course.
      const bw = half * far.k * 2.3;
      const bh = bw * 0.13;
      ctx.save();
      ctx.beginPath();
      ctx.rect(far.x - bw / 2, far.y - bh * 2, bw, bh);
      ctx.fillStyle = rgba(CREAM, 1);
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = rgba(ORANGE, 1);
      for (let i = -1; i < 9; i += 1) {
        const x = far.x - bw / 2 + (i * bw) / 8;
        ctx.beginPath();
        ctx.moveTo(x, far.y - bh);
        ctx.lineTo(x + bh, far.y - bh * 2);
        ctx.lineTo(x + bh + bw / 16, far.y - bh * 2);
        ctx.lineTo(x + bw / 16, far.y - bh);
        ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = rgba(CREAM, 1);
      [-0.38, 0.38].forEach((o) => ctx.fillRect(far.x + o * bw, far.y - bh, bw * 0.03, bh));
      if (far.k > 0.3) pill(ctx, 'Course ends here', far.x, far.y - bh * 2 - sw * 0.05, Math.max(9, sw * 0.024 * Math.min(1, far.k * 1.6)), rgba(ORANGE, 1), '#0b0b0b');

      // Milestones rushing past, farthest first.
      [...SIGNS].reverse().forEach(([z, text, side]) => {
        if (z - cam < 0.5) return;
        const q = at(z);
        const x = q.x + side * half * q.k * 1.25;
        const size = Math.min(sw * 0.038, sw * 0.055 * q.k);
        const top = q.y - drop * q.k * 0.42;
        ctx.globalAlpha = Math.min(1, (z - cam - 0.5) * 1.5);
        ctx.lineWidth = Math.max(1, 6 * q.k);
        ctx.strokeStyle = rgba(CREAM, 0.8);
        line(ctx, x, q.y, x, top);
        if (size > 4) pill(ctx, text, x, top, size, rgba(CREAM, 1), '#0b0b0b');
        ctx.globalAlpha = 1;
      });

      // The learner, swerving right and left on the way to the edge.
      const r = sw * 0.085;
      const moving = Math.abs(p * (END - 2.2) - cam) > 0.05;
      const bob = moving ? Math.abs(Math.sin(cam * 6)) * r * 0.35 : Math.sin(t * 2) * 3;
      const feet = at(cam + FEET);
      const wx = feet.x + lane(cam + FEET) * half * feet.k * REACH;
      const heading = Math.max(-1, Math.min(1, (lane(cam + FEET + 0.5) - lane(cam + FEET - 0.5)) * 1.4));
      const wy = hy + drop * 0.66;
      ctx.beginPath();
      ctx.ellipse(wx, wy + r * 1.1, r * 0.8, r * 0.18, 0, 0, TAU);
      ctx.fillStyle = rgba(LIME, 0.3);
      ctx.fill();
      ctx.save();
      ctx.translate(wx, wy - bob);
      ctx.rotate(heading * 0.3);
      mascot(ctx, 0, 0, r, rgba(CREAM, 1), rgba(LIME, 1), heading * 1.6 + look);
      ctx.restore();
    };
  },

  exp() {
    return (ctx, { w, h, cx, t, mouse }) => {
      const horizon = h * 0.36;
      const vx = cx + (mouse.active ? (mouse.x - w / 2) * 0.04 : 0);
      glow(ctx, vx, horizon, w * 0.5, CREAM, 0.95);

      // A low sun on the horizon.
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.arc(vx, horizon, 46 + i * 34 + Math.sin(t + i) * 4, Math.PI, TAU);
        ctx.strokeStyle = rgba(BLUE, 0.3 - i * 0.05);
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      const depth = (h - horizon) * 1.05;
      const project = (x, z, lift) => [vx + (x * w * 0.42) / z, horizon + (depth - lift) / z];
      const height = (x, z) => Math.max(0, Math.abs(x) - 0.55)
        * (26 + 24 * Math.sin(x * 3.1) * Math.cos(z * 1.7));
      const scroll = (t * 0.35) % 0.4;
      const rift = (z) => 0.2 + 0.05 * Math.sin((z + Math.floor(t * 0.35 / 0.4) * 0.4 - scroll) * 7);

      [-1, 1].forEach((side) => {
        const color = side < 0 ? BLUE : INK;
        ctx.lineWidth = 1.3;
        for (let z = 0.8; z < 7; z += 0.4) {
          const zz = z - scroll;
          ctx.beginPath();
          for (let i = 0; i <= 18; i += 1) {
            const x = side * (rift(zz) + i * i * 0.02);
            ctx.lineTo(...project(x, zz, height(x, z)));
          }
          ctx.strokeStyle = rgba(color, Math.min(0.42, 0.75 / zz));
          ctx.stroke();
        }
        for (let i = 0; i <= 18; i += 1) {
          ctx.beginPath();
          for (let z = 0.6; z < 7; z += 0.25) {
            const x = side * (rift(z) + i * i * 0.02);
            ctx.lineTo(...project(x, z, height(x, z + scroll)));
          }
          ctx.strokeStyle = rgba(color, i === 0 ? 0.75 : 0.17);
          ctx.lineWidth = i === 0 ? 3 : 1;
          ctx.stroke();
        }
      });
    };
  },

  idea() {
    return (ctx, { w, h, cx, cy, t, mouse }) => {
      const R = Math.hypot(w, h);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.06);
      for (let i = 0; i < 24; i += 2) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, R, (i / 24) * TAU, ((i + 1) / 24) * TAU);
        ctx.fillStyle = rgba('255,150,60', 0.3);
        ctx.fill();
      }
      ctx.restore();
      glow(ctx, cx, cy, Math.min(w, h) * 0.8, CREAM, 0.55);
      glow(ctx, 0, h, w * 0.6, '170,30,0', 0.35);

      const base = Math.min(w, h) * 0.3;
      const tilt = mouse.active ? (mouse.x - w / 2) / w : 0;
      for (let k = 0; k < 4; k += 1) {
        const rx = base * (1.15 + k * 0.42);
        const ry = rx * 0.36;
        const rot = -0.5 + k * 0.36 + tilt * 0.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, rot, 0, TAU);
        ctx.strokeStyle = rgba(INK, 0.22);
        ctx.lineWidth = 1.4;
        ctx.stroke();
        for (let s = 0; s < 18; s += 1) {
          const a = t * (0.55 - k * 0.09) + k * 2 - s * 0.035;
          const x = Math.cos(a) * rx;
          const y = Math.sin(a) * ry;
          dot(
            ctx,
            cx + x * Math.cos(rot) - y * Math.sin(rot),
            cy + x * Math.sin(rot) + y * Math.cos(rot),
            (7 - k) * (1 - s / 18),
            rgba(k % 2 ? CREAM : INK, 1 - s / 18),
          );
        }
      }
    };
  },
};

export function initGapFx() {
  const reduced = prefersReduced();
  const panels = qsa('[data-chasm]');

  const items = panels.map((panel, index) => {
    const canvas = qs('.chasm__fx', panel);
    const scene = qs('.chasm__scene', panel);
    const item = {
      panel,
      canvas,
      ctx: canvas.getContext('2d'),
      next: panels[index + 1],
      draw: SCENES[panel.dataset.chasm](),
      state: { sw: 0, p: reduced ? 0.6 : 0, w: 0, h: 0, cx: 0, cy: 0, t: 0, dt: 0, mouse: { x: -999, y: -999, active: false } },
      visible: false,
    };

    item.resize = () => {
      const w = panel.clientWidth;
      const h = panel.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      item.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const a = panel.getBoundingClientRect();
      const b = scene.getBoundingClientRect();
      Object.assign(item.state, {
        w,
        h,
        cx: b.left - a.left + b.width / 2,
        cy: b.top - a.top + b.height / 2,
        sw: b.width,
      });
      if (reduced) item.render(0);
    };

    item.render = (dt) => {
      item.state.dt = dt;
      item.state.t += dt;
      item.ctx.clearRect(0, 0, item.state.w, item.state.h);
      item.draw(item.ctx, item.state);
    };

    panel.addEventListener('pointermove', (event) => {
      const rect = panel.getBoundingClientRect();
      Object.assign(item.state.mouse, {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        active: true,
      });
    }, { passive: true });
    panel.addEventListener('pointerleave', () => {
      Object.assign(item.state.mouse, { x: -999, y: -999, active: false });
    });

    new ResizeObserver(item.resize).observe(panel);
    new IntersectionObserver(([entry]) => {
      item.visible = entry.isIntersecting;
    }).observe(panel);

    if (!reduced && panel.dataset.chasm === 'journey') {
      ScrollTrigger.create({
        trigger: panel,
        start: 'top 25%',
        end: '+=95%',
        onUpdate: (self) => {
          item.state.p = self.progress;
        },
      });
    }

    // The giant outlined word drifts against the scroll.
    if (!reduced) {
      gsap.fromTo(qs('.chasm__word', panel), { xPercent: 12 }, {
        xPercent: -22,
        ease: 'none',
        scrollTrigger: { trigger: panel, start: 'top bottom', end: '+=250%', scrub: true },
      });
    }

    return item;
  });

  if (reduced) return;

  gsap.ticker.add((time, delta) => {
    items.forEach((item) => {
      if (!item.visible) return;
      // Skip a scene that the next one has fully covered.
      if (item.next && item.next.getBoundingClientRect().top <= 1) return;
      item.render(Math.min(delta / 1000, 0.05));
    });
  });
}
