import { rainConfig } from './rainConfig.js';

import { landscapeConfig } from '../../landscape/landscapeConfig.js';

import { createSeededRandom } from '../../sakura/seededRandom.js';

import { lerpNumber } from '../../seasons/interpolation.js';

const config = rainConfig.ripples;

let ripples = [];
let random = null;
let spawnAccumulator = 0;

/**
 * Represents a raindrop impact on the lake surface.
 */
class RainRipple {
  constructor() {
    this.active = false;
  }

  /**
   * Activate or recycle the ripple.
   */
  reset(random) {
    this.x = random();
    this.depth = random();

    this.age = 0;

    this.lifetime = lerpNumber(
      config.minLifetime,
      config.maxLifetime,
      random()
    );

    this.size = lerpNumber(0.7, 1.3, random());

    this.active = true;
  }

  /**
   * Update the ripple lifecycle.
   */
  update(deltaTime) {
    this.age += deltaTime;

    if (this.age >= this.lifetime) {
      this.active = false;
    }
  }

  /**
   * Render an expanding elliptical water ring.
   */
  draw(p) {
    const progress = this.age / this.lifetime;

    const perspective = Math.pow(
      this.depth,
      config.perspectivePower
    );

    const horizonY =
      p.height * landscapeConfig.horizon;

    const lakeHeight = p.height - horizonY;

    const x = this.x * p.width;

    const y =
      horizonY + this.depth * lakeHeight;

    const maxRadius =
      Math.min(p.width, p.height) *
      lerpNumber(
        config.minRadius,
        config.maxRadius,
        perspective
      ) *
      this.size;

    const radius =
      maxRadius * (0.15 + progress * 0.85);

    const radiusY =
      radius * config.verticalScale;

    const opacity =
      config.opacity *
      (1 - progress) *
      (0.3 + perspective * 0.7);

    const ctx = p.drawingContext;

    const lightColor = config.lightColor.join(',');
    const shadowColor = config.shadowColor.join(',');

    ctx.lineWidth =
      config.lineWidth *
      (0.5 + perspective * 0.5);

    // Render the darker lower edge.
    ctx.strokeStyle =
      `rgba(${shadowColor}, ${opacity * 0.7})`;

    ctx.beginPath();

    ctx.ellipse(
      x,
      y + 0.6,
      radius,
      radiusY,
      0,
      0,
      Math.PI * 2
    );

    ctx.stroke();

    // Render the illuminated upper edge.
    ctx.strokeStyle =
      `rgba(${lightColor}, ${opacity})`;

    ctx.beginPath();

    ctx.ellipse(
      x,
      y,
      radius,
      radiusY,
      0,
      0,
      Math.PI * 2
    );

    ctx.stroke();
  }
}

/**
 * Initialize the rain ripple particle pool.
 */
export function initRainRipples() {
  random = createSeededRandom(config.seed);

  ripples = Array.from(
    { length: config.maxParticles },
    () => new RainRipple()
  );

  spawnAccumulator = 0;
}

/**
 * Activate an available ripple.
 */
function spawnRipple() {
  const ripple = ripples.find(
    (particle) => !particle.active
  );

  if (ripple) {
    ripple.reset(random);
  }
}

/**
 * Update existing ripples and generate new impacts.
 */
export function updateRainRipples(
  deltaTime,
  intensity
) {
  for (const ripple of ripples) {
    if (ripple.active) {
      ripple.update(deltaTime);
    }
  }

  if (intensity <= 0) {
    spawnAccumulator = 0;
    return;
  }

  spawnAccumulator +=
    config.spawnRate * intensity * deltaTime;

  while (spawnAccumulator >= 1) {
    spawnRipple();

    spawnAccumulator -= 1;
  }
}

/**
 * Render rain impacts within the lake boundaries.
 */
export function drawRainRipples(p) {
  const horizonY =
    p.height * landscapeConfig.horizon;

  const ctx = p.drawingContext;

  ctx.save();

  ctx.beginPath();

  ctx.rect(
    0,
    horizonY,
    p.width,
    p.height - horizonY
  );

  ctx.clip();

  for (const ripple of ripples) {
    if (ripple.active) {
      ripple.draw(p);
    }
  }

  ctx.restore();
}

/**
 * Release rain ripple resources.
 */
export function destroyRainRipples() {
  ripples = [];
  random = null;
  spawnAccumulator = 0;
}
