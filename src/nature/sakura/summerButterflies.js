import { createSeededRandom } from './seededRandom.js';

const BUTTERFLY_COUNT = 5;

const COLORS = [
  '#E5C76B',
  '#F2E6BF',
  '#D99A57',
  '#91B9CF',
  '#E8D8A4',
];

/**
 * Render a small butterfly with animated wings.
 */
function drawButterfly(ctx, item, width, height, opacity) {
  const flap = 0.15 + 0.85 * Math.abs(Math.sin(item.phase));

  ctx.save();

  ctx.translate(item.x * width, item.y * height);
  ctx.rotate(item.angle);
  ctx.scale(item.size * flap, item.size);

  ctx.globalAlpha = opacity;
  ctx.fillStyle = item.color;

  ctx.beginPath();

  for (const side of [-1, 1]) {
    ctx.moveTo(0, 0);

    // Upper wing.
    ctx.bezierCurveTo(
      side * 0.4, -1.2,
      side * 1.5, -1.1,
      side * 0.95, 0,
    );

    // Lower wing.
    ctx.bezierCurveTo(
      side * 1.3, 0.8,
      side * 0.35, 0.95,
      0, 0,
    );

    ctx.closePath();
  }

  ctx.fill();
  ctx.restore();
}

/**
 * Create lightweight summer butterfly animation.
 */
export function createSummerButterflies() {
  const random = createSeededRandom(827);

  const butterflies = Array.from(
    { length: BUTTERFLY_COUNT },
    (_, index) => ({
      x: 0.15 + random() * 0.7,
      y: 0.18 + random() * 0.35,
      size: 4 + random() * 2.5,
      angle: random() * Math.PI * 2,
      phase: random() * Math.PI * 2,
      flightPhase: random() * Math.PI * 2,
      flapSpeed: 14 + random() * 10,
      speed: 0.015 + random() * 0.025,
      turnSpeed: 0.7 + random() * 0.8,
      color: COLORS[index % COLORS.length],
    }),
  );

  return (p, season, dt, wind, nightlight) => {
    if (season !== 'summer') return;

    const opacity = 0.95 * Math.max(0, 1 - nightlight * 1.5);

    if (opacity <= 0) return;

    const ctx = p.drawingContext;

    for (const item of butterflies) {
      item.phase += dt * item.flapSpeed;
      item.flightPhase += dt * item.turnSpeed;

      item.angle +=
        Math.sin(item.flightPhase) * dt * 1.4;

      item.x += dt * (
        Math.sin(item.angle) * item.speed +
        wind * 0.055
      );

      item.y += dt * (
        -Math.cos(item.angle) * item.speed * 0.6 +
        Math.sin(item.flightPhase * 2) * 0.008
      );

      // Keep butterflies within the upper landscape.
      if (item.y < 0.12) {
        item.y = 0.12;
        item.angle = Math.PI - item.angle;
      }

      if (item.y > 0.58) {
        item.y = 0.58;
        item.angle = Math.PI - item.angle;
      }

      // Seamless horizontal movement.
      if (item.x > 1.02) item.x = -0.02;
      if (item.x < -0.02) item.x = 1.02;

      drawButterfly(
        ctx,
        item,
        p.width,
        p.height,
        opacity,
      );
    }
  };
}
