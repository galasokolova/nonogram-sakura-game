import { dayNightConfig } from '../../dayNight/dayNightConfig.js';

export const SPARKLE_CONFIG = {
  minDepth: 0.3,

  illuminationRadius: 0.85,
  falloffPower: 0.65,

  minInterval: 0.4,
  maxInterval: 1.5,

  flashDuration: 0.005,

  rain: {
    baseBrightness: 0.25,
    flashBrightness: 2.5,
    sizeMultiplier: 2.8,
  },

  snow: {
    baseBrightness: 0.20,
    flashBrightness: 3.5,
    sizeMultiplier: 2.8,
  },
};

/**
 * Create an independent sparkle cycle.
 */
export function createSparkleCycle() {
  const {
    minInterval,
    maxInterval,
  } = SPARKLE_CONFIG;

  const interval =
    minInterval +
    Math.random() * (maxInterval - minInterval);

  return {
    interval,
    offset: Math.random() * interval,
  };
}

/**
 * Calculate light attenuation around the celestial body.
 */
export function getLightInfluence(
  x,
  y,
  depth,
  width,
  height
) {
  if (depth < SPARKLE_CONFIG.minDepth) {
    return 0;
  }

  const { position } = dayNightConfig.celestial;

  const dx = (x - position.x) * width;
  const dy = (y - position.y) * height;

  const distance = Math.hypot(dx, dy);

  const radius =
    Math.min(width, height) *
    SPARKLE_CONFIG.illuminationRadius;

  const influence = Math.max(
    0,
    1 - distance / radius
  );

  return Math.pow(
    influence,
    SPARKLE_CONFIG.falloffPower
  );
}

/**
 * Calculate the brightness of a short flash.
 */
export function getSparkleIntensity(
  time,
  cycle,
  illumination
) {
  if (illumination <= 0) {
    return 0;
  }

  const { flashDuration } = SPARKLE_CONFIG;

  const phase =
    (time + cycle.offset) % cycle.interval;

  if (phase >= flashDuration) {
    return 0;
  }

  const progress = phase / flashDuration;

  return (
    Math.pow(Math.sin(progress * Math.PI), 2) *
    illumination
  );
}
