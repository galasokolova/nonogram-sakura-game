import { createSeededRandom } from './seededRandom.js';
import { landscapeConfig } from '../landscape/landscapeConfig.js';

const CONFIG = {
    count: 40,
    driftSpeed: 0.006,
    windInfluence: 0.025,
    minDepth: 0.4,
    maxDepth: 0.96,
    verticalScale: 0.28,
    maxAngle: Math.PI / 18,
    shadowOpacity: 0.22,
    reflectionOpacity: 0.44,
    reflectionScale: 2.05,

  springColors: [
    '#f5c2d1',
    '#ed9fb8',
    '#ffdce5',
    '#e88eab',
  ],

  autumnColors: [
    '#b94a32',
    '#d87832',
    '#e3b34d',
    '#a63d32',
    '#cf933d',
  ],
};

function createParticlePath(ctx, leaf) {
  ctx.beginPath();
  ctx.moveTo(-1, 0);

  if (leaf) {
    ctx.quadraticCurveTo(0, -1, 1, 0);
    ctx.quadraticCurveTo(0, 1, -1, 0);
  } else {
    ctx.bezierCurveTo(
      0, -0.95,
      1.3, -0.7,
      0.78, -0.08
    );

    ctx.lineTo(0.52, 0);

    ctx.bezierCurveTo(
      1.3, 0.6,
      0, 0.96,
      -1, 0
    );
  }

  ctx.closePath();
}

export function createFloatingParticles() {
  const random = createSeededRandom(841);

  let particles = [];
  let previousSeason = null;

  function initialize(season) {
    particles = [];

    if (season !== 'spring' && season !== 'autumn') {
      return;
    }

    const colors =
      season === 'spring'
        ? CONFIG.springColors
        : CONFIG.autumnColors;

    const horizon = landscapeConfig.horizon;

    for (let i = 0; i < CONFIG.count; i++) {
      const depth =
        CONFIG.minDepth +
        random() * (CONFIG.maxDepth - CONFIG.minDepth);

      particles.push({
        x: random(),
        y: horizon + (1 - horizon) * depth,

        size: (0.65 + random() * 0.55) *
            Math.pow(depth, 1.8),

        angle: (random() * 2 - 1) * CONFIG.maxAngle,
        speed: 0.7 + random() * 0.6,

        color: colors[
          Math.floor(random() * colors.length)
        ],
      });
    }
  }

    function drawParticle(p, item, leaf) {
    const ctx = p.drawingContext;
    const size = item.size * (leaf ? 8 : 5);

    ctx.save();

    ctx.translate(
        item.x * p.width,
        item.y * p.height
    );

    ctx.rotate(item.angle);

    // Contact shadow
    ctx.save();

    ctx.globalAlpha = CONFIG.shadowOpacity;
    ctx.fillStyle = '#263d46';

    ctx.beginPath();

    ctx.ellipse(
        0,
        size * 0.12,
        size * 1.05,
        size * 0.16,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();
    ctx.restore();

    // Water reflection
    ctx.save();

    ctx.translate(0, size * 0.22);

    ctx.scale(
        size,
        -size *
        CONFIG.verticalScale *
        CONFIG.reflectionScale
    );

    ctx.globalAlpha = CONFIG.reflectionOpacity;
    ctx.fillStyle = item.color;

    createParticlePath(ctx, leaf);
    ctx.fill();

    ctx.restore();

    // Floating petal or leaf
    ctx.scale(
        size,
        size * CONFIG.verticalScale
    );

    ctx.globalAlpha = 0.85;
    ctx.fillStyle = item.color;

    createParticlePath(ctx, leaf);
    ctx.fill();

    // Leaf vein
    if (leaf) {
        ctx.beginPath();
        ctx.moveTo(-1.25, 0);
        ctx.lineTo(0.65, 0);

        ctx.strokeStyle = 'rgba(92,46,24,0.55)';
        ctx.lineWidth = 0.09;

        ctx.stroke();
    }

    ctx.restore();
    }

  return (p, season, dt, wind) => {
    if (season !== previousSeason) {
      previousSeason = season;
      initialize(season);
    }

    const leaf = season === 'autumn';

    for (const item of particles) {

      item.x += dt * item.speed * (
        CONFIG.driftSpeed +
        CONFIG.windInfluence * wind
      );

      if (item.x > 1.02) {
        item.x = -0.02;
      }

      drawParticle(p, item, leaf);
    }
  };
}
