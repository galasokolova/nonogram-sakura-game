import {
  initLandscapeCache,
  getCachedLandscape,
  destroyLandscapeCache,
} from './landscapeCache.js';

import {
  initWaterRipples,
  drawWaterRipples,
  destroyWaterRipples,
} from './waterRipples.js';

import { drawReflection } from './reflection.js';
import { drawWaterLight } from './waterLight.js';

import { drawSun, drawMoon } from '../dayNight/celestialBodies.js';

import {
  initMoonTexture,
  destroyMoonTexture,
} from '../dayNight/moonTexture.js';

import { initStars, drawStars, destroyStars } from '../dayNight/stars.js';

import { drawNightSky } from '../dayNight/nightSky.js';

import { landscapeConfig } from './landscapeConfig.js';

import {
  renderCloudBuffer,
  drawClouds,
  getCloudBuffer,
} from '../weather/clouds/clouds.js';

import {
  drawMountainMist,
  destroyMountainMist,
} from './mountainMist.js';

/**
 * Initialize the seasonal landscape and celestial resources.
 */
export function initLandscape(p) {
  initLandscapeCache(p);
  initWaterRipples(p);
  initMoonTexture(p);
  initStars();
}

/**
 * Render the landscape with day and night illumination.
 */
export function drawLandscape(
  p,
  seasonState,
  dayNightState,
  weatherState,
  wind,
) {
  const landscape = getCachedLandscape(seasonState.currentSeason);

  const { daylight, nightlight } = dayNightState;

  // Render the daytime sky.
  p.image(landscape.sky, 0, 0);

  // Blend the nighttime sky over the daytime sky.
  drawNightSky(p, nightlight);

  // Render celestial objects behind the landscape.
  drawStars(p, nightlight);
  drawSun(p, seasonState, daylight);
  drawMoon(p, nightlight);
  // Render clouds behind the distant landscape.
  renderCloudBuffer(p, dayNightState);
  drawClouds(p);

  // Apply lighting at draw time; cached geometry remains unchanged.
  const ctx = p.drawingContext;
  ctx.save();

  const brightness = 1 - nightlight * 0.64;
  const saturation = 1 - nightlight * 0.3;
  p.light(brightness, saturation);

  // Render mountains, forest, lake and their mirrored image.
  p.lit(landscape.distant);
  p.lit(landscape.lake);

  ctx.restore();

  // Reflect the already illuminated clouds.
  drawReflection(p, getCloudBuffer(), landscapeConfig.lake.cloudReflection);

  // Reuse the mountain lighting matrix for its reflection.
  drawReflection(p, landscape.distant);
  // Render mountain mist and its lake reflection.
  drawMountainMist(p, seasonState, dayNightState);

  // Surface ripples remain visible but become subtler at night.
  ctx.save();
  ctx.globalAlpha = 1 - nightlight * 0.5;
  drawWaterRipples(p);
  ctx.restore();

  // Reflection streaks widen and shimmer toward the foreground.
  drawWaterLight(p, dayNightState, weatherState, wind);
}

/**
 * Regenerate the seasonal cache after resizing.
 */
export function resizeLandscape(p) {
  initLandscapeCache(p);
}

/**
 * Release landscape and celestial resources.
 */
export function destroyLandscape() {
  destroyMountainMist();
  destroyMoonTexture();
  destroyStars();
  destroyLandscapeCache();
  destroyWaterRipples();
}
