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

/**
 * Initialize the seasonal landscape and dynamic water.
 */
export function initLandscape(p) {
  console.time('Seasonal cache initialization');

  initLandscapeCache(p);

  console.timeEnd('Seasonal cache initialization');

  initWaterRipples(p);
}

/**
 * Render the cached landscape and dynamic water effects.
 */
export function drawLandscape(p, seasonState) {
  const landscape = getCachedLandscape(seasonState.currentSeason);

  // Render the static seasonal background.
  p.image(landscape.background, 0, 0);

  // Render the animated mountain and forest reflection.
  drawReflection(p, landscape.distant);

  // Render animated water ripples.
  drawWaterRipples(p);
}

/**
 * Regenerate the seasonal cache after resizing.
 */
export function resizeLandscape(p) {
  initLandscapeCache(p);
}

/**
 * Release landscape resources.
 */
export function destroyLandscape() {
  destroyLandscapeCache();
  destroyWaterRipples();
}
