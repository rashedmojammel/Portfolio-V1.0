'use client';

// Ported from @23rd/radiant-lines (https://23rd.dev) into plain JSX so it
// works without Tailwind / TypeScript / shadcn's `cn` util.
// Hyperspace starfield: colored streaks radiate from the center, with warp
// speed driven by scroll velocity. Transparent canvas over the light hero.

import { useEffect, useRef } from 'react';

const DEPTH = 1000;
const STIFFNESS = 70;
const DAMPING = 32;
const MASS = 0.5;
const TRAVEL_PER_SEC = 2.4 * 60;
const TRAIL_DT = 1 / 60;

// Deep enough to read on a light page (from the registry's light palette).
export const LIGHT_COLORS = [
  '#E0472A',
  '#0E9484',
  '#C98A00',
  '#2A66D1',
  '#D2347F',
  '#5E8F0B',
  '#5B6B80',
];

export const DARK_COLORS = [
  '#FF6B4A',
  '#2DD4BF',
  '#FBBF24',
  '#60A5FA',
  '#F472B6',
  '#A3E635',
  '#94A3B8',
];

function paletteOf(colors, dark) {
  if (colors && colors.length > 0) return colors;
  return dark ? DARK_COLORS : LIGHT_COLORS;
}

function displacementOf(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 1;
  return Math.max(0, value);
}

function createStars(count, colors) {
  const stars = [];
  for (let i = 0; i < count; i++) {
    const z = Math.random() * DEPTH;
    stars.push({
      x: (Math.random() - 0.5) * DEPTH,
      y: (Math.random() - 0.5) * DEPTH,
      z,
      pz: z,
      color: colors[i % colors.length],
    });
  }
  return stars;
}

export function createRadiantLines(canvas, initial = {}) {
  let options = {
    starCount: 420,
    displacement: 1,
    container: null,
    dark: false,
    ...initial,
  };

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return null;

  let stars = createStars(options.starCount ?? 420, paletteOf(options.colors, options.dark));

  const recolor = () => {
    const colors = paletteOf(options.colors, options.dark);
    for (let i = 0; i < stars.length; i++) {
      stars[i].color = colors[i % colors.length];
    }
  };

  const size = { w: 0, h: 0 };
  let speed = 0.28;
  let speedVel = 0;
  let speedTarget = 0.28;
  let dir = -1;
  let reduce = false;
  let raf = 0;
  let destroyed = false;
  let onScreen = true;
  let lastFrame = performance.now();
  let lastScrollY = 0;
  let lastScrollT = performance.now();
  let attached = null;

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    size.w = w;
    size.h = h;
    const width = Math.floor(w * dpr);
    const height = Math.floor(h * dpr);
    if (canvas.width === width && canvas.height === height) return false;
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wake();
    return true;
  };

  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onReduce = () => {
    reduce = mqReduce.matches;
    if (reduce) {
      speedTarget = 0.06;
      dir = -1;
    }
    wake();
  };

  const readScrollY = () =>
    options.container ? options.container.scrollTop : window.scrollY;

  const applyWarp = (v) => {
    if (reduce) {
      speedTarget = 0.06;
      dir = -1;
      return;
    }
    if (Math.abs(v) > 2) dir = v > 0 ? 1 : -1;
    const boost = Math.min(8, Math.abs(v) / 80);
    speedTarget = 0.22 + boost;
  };

  const onScroll = () => {
    const now = performance.now();
    const y = readScrollY();
    const dt = now - lastScrollT;
    const v = dt > 0 ? ((y - lastScrollY) / dt) * 1000 : 0;
    lastScrollY = y;
    lastScrollT = now;
    applyWarp(v);
  };

  const unbindScroll = () => {
    if (!attached) return;
    attached.removeEventListener('scroll', onScroll);
    attached = null;
  };

  const bindScroll = () => {
    const next = options.container ?? window;
    if (attached === next) return;
    unbindScroll();
    attached = next;
    lastScrollY = readScrollY();
    lastScrollT = performance.now();
    attached.addEventListener('scroll', onScroll, { passive: true });
  };

  bindScroll();

  const moving = () =>
    onScreen && !reduce && document.visibilityState !== 'hidden';

  function wake() {
    if (raf || destroyed) return;
    lastFrame = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function redraw() {
    if (destroyed) return;
    cancelAnimationFrame(raf);
    raf = 0;
    lastFrame = performance.now();
    tick(lastFrame);
  }

  const tick = (now) => {
    raf = 0;
    if (destroyed) return;

    const live = moving();
    const dt = live ? Math.min(0.05, Math.max(0, (now - lastFrame) / 1000)) : 0;
    lastFrame = now;

    if (now - lastScrollT > 40 && !reduce) applyWarp(0);

    const accel = (STIFFNESS * (speedTarget - speed) - DAMPING * speedVel) / MASS;
    speedVel += accel * dt;
    speed += speedVel * dt;

    const { w, h } = size;
    if (w === 0 || h === 0) {
      if (live) raf = requestAnimationFrame(tick);
      return;
    }

    const cx = w / 2;
    const cy = h / 2;
    const warp = reduce ? 0 : speed;
    const focal = Math.max(w, h) * 0.5;
    const colors = paletteOf(options.colors, options.dark);
    const travel = warp * TRAVEL_PER_SEC * displacementOf(options.displacement);

    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < stars.length; i++) {
      const star = stars[i];
      star.z -= dir * travel * dt;

      if (star.z <= 1) {
        star.z = DEPTH;
        star.pz = DEPTH;
        star.x = (Math.random() - 0.5) * DEPTH;
        star.y = (Math.random() - 0.5) * DEPTH;
        star.color = colors[Math.floor(Math.random() * colors.length)];
      } else if (star.z >= DEPTH) {
        star.z = 1.5;
        star.pz = 1.5;
        star.x = (Math.random() - 0.5) * DEPTH;
        star.y = (Math.random() - 0.5) * DEPTH;
        star.color = colors[Math.floor(Math.random() * colors.length)];
      } else {
        star.pz = Math.min(DEPTH, Math.max(1.01, star.z + dir * travel * TRAIL_DT));
      }

      const k = focal / star.z;
      const x = cx + star.x * k;
      const y = cy + star.y * k;
      const pk = focal / star.pz;
      const px = cx + star.x * pk;
      const py = cy + star.y * pk;

      if (
        (x < -50 && px < -50) ||
        (x > w + 50 && px > w + 50) ||
        (y < -50 && py < -50) ||
        (y > h + 50 && py > h + 50)
      ) {
        continue;
      }

      const near = 1 - star.z / DEPTH;
      const dark = options.dark;
      const lineW = Math.max(dark ? 0.8 : 1, near * (1.8 + warp * 0.12));
      const alpha = dark ? 0.35 + near * 0.65 : 0.55 + near * 0.45;

      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(x, y);
      ctx.strokeStyle = star.color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = lineW;
      ctx.lineCap = 'round';
      ctx.stroke();

      if (near > 0.45) {
        ctx.beginPath();
        ctx.arc(x, y, lineW * 0.9, 0, Math.PI * 2);
        ctx.fillStyle = star.color;
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    if (live) raf = requestAnimationFrame(tick);
  };

  resize();

  const ro = new ResizeObserver(() => {
    if (resize()) redraw();
  });
  if (canvas.parentElement) ro.observe(canvas.parentElement);

  const io = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      wake();
    },
    { threshold: 0 }
  );
  io.observe(canvas);

  const onVisibility = () => wake();
  document.addEventListener('visibilitychange', onVisibility);
  onReduce();
  mqReduce.addEventListener('change', onReduce);

  return {
    setOptions(next) {
      const prevCount = options.starCount ?? 420;
      const prevColors = paletteOf(options.colors, options.dark).join(',');
      options = { ...options, ...next };
      const nextCount = options.starCount ?? 420;
      const nextColors = paletteOf(options.colors, options.dark).join(',');
      if (nextCount !== prevCount) {
        stars = createStars(nextCount, paletteOf(options.colors, options.dark));
      } else if (nextColors !== prevColors) {
        recolor();
      }
      bindScroll();
      wake();
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      unbindScroll();
      document.removeEventListener('visibilitychange', onVisibility);
      mqReduce.removeEventListener('change', onReduce);
    },
  };
}

export function RadiantLines({
  className = '',
  colors,
  starCount = 420,
  displacement = 1,
  theme = 'light',
  containerRef,
}) {
  const canvasRef = useRef(null);
  const instanceRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    instanceRef.current = createRadiantLines(canvas, {
      colors,
      starCount,
      displacement,
      dark: theme === 'dark',
      container: containerRef?.current ?? null,
    });
    return () => {
      instanceRef.current?.destroy();
      instanceRef.current = null;
    };
    // Engine reads live options via setOptions; mount once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    instanceRef.current?.setOptions({
      colors,
      starCount,
      displacement,
      dark: theme === 'dark',
      container: containerRef?.current ?? null,
    });
  }, [colors, starCount, displacement, theme, containerRef]);

  return (
    <div
      data-slot="radiant-lines"
      aria-hidden="true"
      className={`radiant-lines ${className}`.trim()}
    >
      <canvas ref={canvasRef} className="radiant-lines-canvas" />
    </div>
  );
}

export default RadiantLines;
