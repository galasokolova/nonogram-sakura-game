import {
  generateSky,
  drawSky,
  destroySky,
} from './sky.js';

import {
  generateMountains,
  drawMountains,
  destroyMountains,
} from './mountains.js';

/**
 * Initialize landscape resources.
 */
export function initLandscape(p) {
  generateSky(p);
  generateMountains(p);
}

/**
 * Render all landscape layers in the correct order.
 */
export function drawLandscape(p) {
  drawSky(p);
  drawMountains(p);
}

/**
 * Regenerate landscape resources after resizing.
 */
export function resizeLandscape(p) {
  generateSky(p);
  generateMountains(p);
}

/**
 * Release landscape resources.
 */
export function destroyLandscape() {
  destroySky();
  destroyMountains();
}