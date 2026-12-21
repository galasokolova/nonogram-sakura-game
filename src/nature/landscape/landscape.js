import {
  generateSky,
  drawSky,
  destroySky,
} from './sky.js';

import {
  generateDistantLandscape,
  drawDistantLandscape,
  drawDistantReflection,
  destroyDistantLandscape,
} from './distantLandscape.js';

import { drawLake } from './lake.js';

import {
  initWaterRipples,
  drawWaterRipples,
  destroyWaterRipples,
} from './waterRipples.js';

/**
 * Initialize landscape resources.
 */
export function initLandscape(p, palette) {
  generateSky(p, palette.sky);
  generateDistantLandscape(p);
  initWaterRipples(p);
}

/**
 * Render all landscape layers in the correct order.
 */
export function drawLandscape(p, palette) {
  drawSky(p, palette.sky);
  drawDistantLandscape(p);
  drawLake(p);
  drawDistantReflection(p);
  drawWaterRipples(p);
}

/**
 * Regenerate landscape resources after resizing.
 */
export function resizeLandscape(p, palette) {
  generateSky(p, palette.sky);
  generateDistantLandscape(p);
}

/**
 * Release landscape resources.
 */
export function destroyLandscape() {
  destroySky();
  destroyDistantLandscape();
  destroyWaterRipples();
}
