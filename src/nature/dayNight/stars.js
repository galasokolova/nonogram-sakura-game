import { dayNightConfig } from './dayNightConfig.js';

let stars = [];

/**
 * Create a deterministic pseudo-random number generator.
 */
function createRandom(seed) {
  let state = seed >>> 0;

  return () => {
    state = (
      Math.imul(1664525, state) + 1013904223
    ) >>> 0;

    return state / 4294967296;
  };
}

/**
 * Interpolate between two numeric values.
 */
function interpolate(min, max, amount) {
  return min + (max - min) * amount;
}

/**
 * Generate a persistent procedural star field.
 */
export function initStars() {
  const config = dayNightConfig.stars;
  const random = createRandom(config.seed);

  stars = Array.from(
    { length: config.count },
    () => ({
      x: random(),
      y: random(),

      radius: interpolate(
        config.minRadius,
        config.maxRadius,
        random()
      ),

      brightness: interpolate(
        config.minBrightness,
        config.maxBrightness,
        random()
      ),

      twinkleSpeed: interpolate(
        config.minTwinkleSpeed,
        config.maxTwinkleSpeed,
        random()
      ),

      phase: random() * Math.PI * 2,
    })
  );
}

/**
 * Reduce star brightness near the moon.
 */
function getMoonAttenuation(x, y, moonX, moonY, scale) {
  const config = dayNightConfig.stars;

  const distance = Math.hypot(
    x - moonX,
    y - moonY
  );

  const radius =
    config.moonAttenuationRadius * scale;

  const proximity = Math.max(
    0,
    1 - distance / radius
  );

  return 1 -
    proximity * config.moonAttenuationStrength;
}

/**
 * Render stars with smooth twinkling and night visibility.
 */
export function drawStars(p, visibility = 1) {
  if (visibility <= 0 || stars.length === 0) {
    return;
  }

  const config = dayNightConfig.stars;
  const { position } = dayNightConfig.celestial;

  const scale = Math.min(p.width, p.height);
  const time = p.millis() / 1000;

  const moonX = p.width * position.x;
  const moonY = p.height * position.y;

  const ctx = p.drawingContext;

  ctx.save();

  ctx.fillStyle = `rgb(${config.color.join(',')})`;

  for (const star of stars) {
    const x = star.x * p.width;
    const y = star.y * p.height;

    const twinkle = 1 -
      config.twinkleIntensity *
      (
        0.5 + 0.5 * Math.sin(
          time * star.twinkleSpeed + star.phase
        )
      );

    const attenuation = getMoonAttenuation(
      x,
      y,
      moonX,
      moonY,
      scale
    );

    const brightness =
      star.brightness *
      twinkle *
      attenuation *
      visibility;

    ctx.globalAlpha = Math.max(
      0,
      Math.min(1, brightness)
    );

    ctx.beginPath();

    ctx.arc(
      x,
      y,
      star.radius * scale,
      0,
      Math.PI * 2
    );

    ctx.fill();
  }

  ctx.restore();
}

/**
 * Release the cached star geometry.
 */
export function destroyStars() {
  stars = [];
}
