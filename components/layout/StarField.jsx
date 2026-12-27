// Subtle moving starfield for the light editorial portfolio.
// Renders fixed behind the page content; stars drift upward slowly.
'use client';

function makeRandom(seed) {
  return function random() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIELD_WIDTH = 2560;
const FIELD_HEIGHT = 1800;

function buildStars(count, seed, spread, palette, alphaMin, alphaMax) {
  const random = makeRandom(seed);
  const out = [];

  for (let i = 0; i < count; i++) {
    const x = Math.floor(random() * FIELD_WIDTH);
    const y = Math.floor(random() * FIELD_HEIGHT);
    const alpha = (alphaMin + random() * (alphaMax - alphaMin)).toFixed(3);
    const color = palette[Math.floor(random() * palette.length)];
    out.push(`${x}px ${y}px 0 ${spread}px rgba(${color}, ${alpha})`);
  }

  return out.join(',');
}

const INK = ['50, 48, 44', '31, 92, 74', '120, 114, 104'];
const ACCENT = ['31, 92, 74', '184, 107, 62', '60, 110, 92'];

const LAYERS = [
  { id: 'far', shadows: buildStars(340, 12345, 0, INK, 0.34, 0.58), drift: 220, twinkle: 9, size: 2 },
  { id: 'mid', shadows: buildStars(190, 67890, 0.55, INK, 0.38, 0.66), drift: 150, twinkle: 7, size: 2 },
  { id: 'near', shadows: buildStars(80, 24680, 1.2, ACCENT, 0.42, 0.78), drift: 100, twinkle: 5.5, size: 3 },
];

const CSS = `
.starfield {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  background:
    radial-gradient(ellipse 70% 40% at 15% 10%, rgba(31,92,74,0.06), transparent 60%),
    radial-gradient(ellipse 50% 35% at 85% 20%, rgba(184,107,62,0.045), transparent 60%),
    var(--bg, #F6F4F0);
}
.starfield__layer {
  position: absolute;
  top: 0;
  left: 0;
  background: transparent;
  border-radius: 999px;
  will-change: transform, opacity;
}
.starfield__layer::after {
  content: '';
  position: absolute;
  top: ${FIELD_HEIGHT}px;
  left: 0;
  width: inherit;
  height: inherit;
  background: transparent;
  border-radius: inherit;
  box-shadow: inherit;
}
@keyframes starfield-drift {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(0, -${FIELD_HEIGHT}px, 0); }
}
@keyframes starfield-twinkle {
  0%, 100% { opacity: 0.58; }
  50% { opacity: 1; }
}
@media (max-width: 700px) {
  .starfield__layer--far { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .starfield__layer { animation: none !important; will-change: auto; opacity: 0.65; }
}
`;

export default function StarField() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="starfield" aria-hidden="true">
        {LAYERS.map((layer) => (
          <div
            key={layer.id}
            className={`starfield__layer starfield__layer--${layer.id}`}
            style={{
              width: `${layer.size}px`,
              height: `${layer.size}px`,
              boxShadow: layer.shadows,
              animation: `starfield-drift ${layer.drift}s linear infinite, starfield-twinkle ${layer.twinkle}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>
    </>
  );
}
