import { createSeededRandom } from './seededRandom.js';

const CONFIG = {
  seed: 2415,

  maxParticles: 24,

  spawnRate: 0.65,
  windSpawnRate: 3.5,

  minSize: 2,
  maxSize: 6,

  gravity: 0.32,
  initialSpeed: 0.025,

  windInfluence: 0.045,

  lightColor: '#f5f7fa',
  shadowColor: '#b7c7da',
};

function drawParticle(p, particle) {
  const ctx = p.drawingContext;
  const size = particle.size;

  ctx.save();

  ctx.translate(
    particle.x * p.width,
    particle.y * p.height,
  );

  ctx.rotate(particle.angle);

  // Irregular snow cluster shadow.
  ctx.fillStyle = CONFIG.shadowColor;

  ctx.beginPath();
  ctx.ellipse(
    0, size * 0.15,
    size, size * 0.65,
    0, 0, Math.PI * 2,
  );
  ctx.fill();

  // Main snow body.
  ctx.fillStyle = CONFIG.lightColor;

  ctx.beginPath();
  ctx.moveTo(-size, 0);

  ctx.bezierCurveTo(
    -size * 0.9, -size * 0.7,
    -size * 0.3, -size * 0.9,
    0, -size * 0.6,
  );

  ctx.bezierCurveTo(
    size * 0.4, -size,
    size, -size * 0.5,
    size, 0,
  );

  ctx.bezierCurveTo(
    size * 0.5, size * 0.5,
    -size * 0.6, size * 0.5,
    -size, 0,
  );

  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function createFallingSnow() {
  const random = createSeededRandom(CONFIG.seed);

  const particles = [];

  let budget = 0;
  let previousSeason = null;

  function spawn(anchors) {
    if (!anchors.length) return;

    const anchor =
      anchors[Math.floor(random() * anchors.length)];

    particles.push({
      x: anchor.x,
      y: anchor.y,

      size: Math.max(
        CONFIG.minSize,
        Math.min(
          CONFIG.maxSize,
          anchor.size * (0.7 + random() * 0.6),
        ),
      ),

      velocity: CONFIG.initialSpeed,
      angle: random() * Math.PI * 2,
      spin: (random() * 2 - 1) * 2,
      drift: (random() * 2 - 1) * 0.015,
    });
  }

  return (p, season, dt, wind, anchors) => {
    if (season !== previousSeason) {
      previousSeason = season;
      particles.length = 0;
      budget = 0;
    }

    if (season !== 'winter') return;

    const step = Math.min(dt, 0.1);

    budget += step * (
      CONFIG.spawnRate +
      CONFIG.windSpawnRate * wind
    );

    while (budget >= 1) {
      budget--;

      if (particles.length < CONFIG.maxParticles) {
        spawn(anchors);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const particle = particles[i];

      particle.velocity += CONFIG.gravity * step;

      particle.y += particle.velocity * step;

      particle.x += step * (
        particle.drift +
        CONFIG.windInfluence * wind
      );

      particle.angle += particle.spin * step;

      if (
        particle.y > 1.02 ||
        particle.x > 1.03 ||
        particle.x < -0.03
      ) {
        particles.splice(i, 1);
        continue;
      }

      drawParticle(p, particle);
    }
  };
}
