import {
  generateSky,
  drawSky,
  destroySky,
} from './sky.js';

import {
    generateMountains,
    drawMountains,
    drawMountainReflection,
    destroyMountains,
} from './mountains.js';

import { drawLake } from './lake.js';

import {
    initWaterRipples,
    drawWaterRipples,
    destroyWaterRipples,
} from './waterRipples.js';

/**
 * Initialize landscape resources.
 */
export function initLandscape(p) {
  generateSky(p);
  generateMountains(p);
  initWaterRipples(p);
}

/**
 * Render all landscape layers in the correct order.
 */
export function drawLandscape(p) {
    drawSky(p);
    drawMountains(p);
    drawLake(p);
    drawMountainReflection(p);
    drawWaterRipples(p);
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
  destroyWaterRipples();
}