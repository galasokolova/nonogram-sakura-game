import { generateTreeSnow } from './snowGeometry.js';
import { drawSnow } from './snowRenderer.js';

let snowBuffer = null;

/**
 * Initialize or rebuild the snow graphics cache.
 */
export function initSnowCache(p, branches) {
  if (!snowBuffer) {
    snowBuffer = p.createGraphics(p.width, p.height);
    snowBuffer.pixelDensity(p.pixelDensity());
  } else if (
    snowBuffer.width !== p.width ||
    snowBuffer.height !== p.height
  ) {
    snowBuffer.resizeCanvas(p.width, p.height);
  }

  snowBuffer.clear();

  const patches = generateTreeSnow(p, branches);

  drawSnow(snowBuffer, patches);
}

/**
 * Return the cached snow graphics.
 */
export function getCachedSnow() {
  return snowBuffer;
}

/**
 * Release the snow graphics buffer.
 */
export function destroySnowCache() {
  if (snowBuffer) {
    snowBuffer.remove();
    snowBuffer = null;
  }
}
