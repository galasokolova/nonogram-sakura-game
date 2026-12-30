import {screen} from '../gpu/device.js';
import { getState } from '../model/state.js';
import { getSeasonState } from '../nature/seasons/seasonEngine.js';

const CELEBRATION_CONFIG = {
  particleCount: 350,
  duration: 3500,
  fadeDuration: 1200,
  minSize: 5,
  maxSize: 13,
};

const COLORS = {
  spring: ['#f8c8dc', '#ed9fbc', '#db759e', '#ffe4ed'],
  summer: ['#79a85b', '#a8c96c', '#f4d77b', '#fff1c4'],
  autumn: ['#c94b32', '#e88b36', '#efc34d', '#a83c29'],
  winter: ['#ffffff', '#e1efff', '#c4ddf5'],
};

function random(min, max) {
  return min + Math.random() * (max - min);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

/**
 * Create a seasonal celebration particle.
 */
function createParticle(season, radius) {
  const angle = random(0, Math.PI * 2);
  const distance = random(radius * 0.25, radius * 0.9);

  const type =
    season === 'summer'
      ? randomItem(['flower', 'leaf', 'butterfly'])
      : season;

  return {
    type,
    angle,
    distance,
    size: random(
      CELEBRATION_CONFIG.minSize,
      CELEBRATION_CONFIG.maxSize
    ),
    rotation: random(0, Math.PI * 2),
    rotationSpeed: random(-2, 2),
    speed: random(1.5, 3.5),
    phase: random(0, Math.PI * 2),
    color: randomItem(COLORS[season]),
  };
}

/**
 * Draw a Sakura petal.
 */
function drawPetal(ctx, size) {
  ctx.beginPath();
  ctx.moveTo(0, size);

  ctx.bezierCurveTo(
    -size, 0,
    -size, -size,
    -size * 0.2, -size
  );

  ctx.lineTo(0, -size * 0.65);

  ctx.bezierCurveTo(
    size, -size * 1.3,
    size, 0,
    0, size
  );

  ctx.fill();
}

/**
 * Draw a green leaf.
 */
function drawLeaf(ctx, size) {
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.quadraticCurveTo(0, -size, size, 0);
  ctx.quadraticCurveTo(0, size, -size, 0);
  ctx.fill();

  ctx.strokeStyle = '#52763d';
  ctx.lineWidth = 0.7;

  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.lineTo(size, 0);
  ctx.stroke();
}

/**
 * Draw a five-petal summer flower.
 */
function drawFlower(ctx, size) {
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;

    ctx.beginPath();

    ctx.arc(
      Math.cos(angle) * size * 0.5,
      Math.sin(angle) * size * 0.5,
      size * 0.45,
      0,
      Math.PI * 2
    );

    ctx.fill();
  }

  ctx.fillStyle = '#d99d32';

  ctx.beginPath();
  ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draw a butterfly with animated wings.
 */
function drawButterfly(ctx, size, time, phase) {
  const wingScale =
    0.15 + Math.abs(Math.sin(time * 12 + phase)) * 0.85;

  ctx.save();
  ctx.scale(wingScale, 1);

  for (const direction of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);

    ctx.bezierCurveTo(
      direction * size * 1.6, -size * 1.7,
      direction * size * 1.8, size * 0.2,
      direction * size * 0.3, size * 0.3
    );

    ctx.bezierCurveTo(
      direction * size * 1.4, size * 1.5,
      direction * size * 0.2, size * 1.6,
      0, size * 0.3
    );

    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  ctx.fillStyle = '#504735';

  ctx.beginPath();
  ctx.ellipse(
    0,
    0,
    size * 0.12,
    size * 0.65,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Antennae.
  ctx.strokeStyle = '#504735';
  ctx.lineWidth = 0.8;

  ctx.beginPath();
  ctx.moveTo(0, -size * 0.5);
  ctx.lineTo(-size * 0.3, -size);
  ctx.moveTo(0, -size * 0.5);
  ctx.lineTo(size * 0.3, -size);
  ctx.stroke();
}

/**
 * Draw a stylized autumn maple leaf.
 */
function drawAutumnLeaf(ctx, size) {
  const points = [
    [0, -1],
    [0.25, -0.45],
    [0.8, -0.7],
    [0.55, -0.1],
    [1, 0.2],
    [0.35, 0.5],
    [0.08, 0.4],
    [0.08, 1],
    [-0.08, 1],
    [-0.08, 0.4],
    [-0.35, 0.5],
    [-1, 0.2],
    [-0.55, -0.1],
    [-0.8, -0.7],
    [-0.25, -0.45],
  ];

  ctx.beginPath();

  points.forEach(([x, y], index) => {
    if (index === 0) {
      ctx.moveTo(x * size, y * size);
    } else {
      ctx.lineTo(x * size, y * size);
    }
  });

  ctx.closePath();
  ctx.fill();
}

/**
 * Draw a six-armed snowflake.
 */
function drawSnowflake(ctx, size, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);

    ctx.beginPath();

    ctx.moveTo(0, 0);
    ctx.lineTo(0, size);

    ctx.moveTo(-size * 0.3, size * 0.5);
    ctx.lineTo(0, size * 0.75);
    ctx.lineTo(size * 0.3, size * 0.5);

    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Render a single seasonal particle.
 */
function drawParticle(ctx, particle, x, y, time, opacity) {
  ctx.save();

  ctx.translate(x, y);

  ctx.rotate(
    particle.rotation + particle.rotationSpeed * time
  );

  ctx.globalAlpha = opacity;
  ctx.fillStyle = particle.color;

  switch (particle.type) {
    case 'spring':
      drawPetal(ctx, particle.size);
      break;

    case 'leaf':
      drawLeaf(ctx, particle.size);
      break;

    case 'flower':
      drawFlower(ctx, particle.size);
      break;

    case 'butterfly':
      drawButterfly(
        ctx,
        particle.size,
        time,
        particle.phase
      );
      break;

    case 'autumn':
      drawAutumnLeaf(ctx, particle.size);
      break;

    case 'winter':
      drawSnowflake(
        ctx,
        particle.size,
        particle.color
      );
      break;
  }

  ctx.restore();
}

/**
 * Start a temporary seasonal particle burst.
 * Return a cleanup function.
 */
export function startVictoryCelebration(container) {
  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return () => {};
  }

  const gameCanvas = document.getElementById('nonogram');

  if (!gameCanvas) {
    return () => {};
  }

  const { currentSeason } = getSeasonState(
    getState().nature.time
  );

  const bounds = gameCanvas.getBoundingClientRect();

  const width = Math.max(1, bounds.width);
  const height = Math.max(1, bounds.height);
  const radius = Math.min(width, height) / 2;

  const canvas = document.createElement('canvas');

  const pixelRatio = Math.min(
    window.devicePixelRatio || 1,
    2
  );

  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);

  canvas.setAttribute('aria-hidden', 'true');

  Object.assign(canvas.style, {
    position: 'fixed',
    left: `${bounds.left}px`,
    top: `${bounds.top}px`,
    width: `${width}px`,
    height: `${height}px`,
    pointerEvents: 'none',
    zIndex: '1',
  });

  const ctx = screen(canvas);

  if (!ctx) {
    return () => {};
  }

  ctx.scale(pixelRatio, pixelRatio);

  container.appendChild(canvas);

  const particles = Array.from(
    { length: CELEBRATION_CONFIG.particleCount },
    () => createParticle(currentSeason, radius)
  );

  const centerX = width / 2;
  const centerY = height / 2;

  let frameId = null;
  let startTime = null;

  function stop() {
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }

    canvas.remove();

    window.removeEventListener('resize', stop);
  }

  function animate(timestamp) {
    if (startTime === null) {
      startTime = timestamp;
    }

    const elapsed = timestamp - startTime;

    if (elapsed >= CELEBRATION_CONFIG.duration) {
      stop();
      return;
    }

    const time = elapsed / 1000;

    const opacity = Math.min(
      1,
      (CELEBRATION_CONFIG.duration - elapsed) /
        CELEBRATION_CONFIG.fadeDuration
    );

    ctx.clearRect(0, 0, width, height);

    for (const particle of particles) {
      const progress =
        1 - Math.exp(-time * particle.speed);

      const distance = particle.distance * progress;

      const x =
        centerX + Math.cos(particle.angle) * distance;

      const y =
        centerY + Math.sin(particle.angle) * distance;

      drawParticle(
        ctx,
        particle,
        x,
        y,
        time,
        opacity
      );
    }

    frameId = requestAnimationFrame(animate);
  }

  window.addEventListener('resize', stop);

  frameId = requestAnimationFrame(animate);

  return stop;
}
