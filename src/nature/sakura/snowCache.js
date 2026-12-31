import { generateTreeSnow } from './snowGeometry.js';
import { drawSnow } from './snowRenderer.js';

let snowBuffer = null;
let snowAnchors = [];

/**
 * Extract visible snow particle origins from snow patches.
 */
function createSnowAnchors(p, patches) {
  const anchors = [];

  for (const patch of patches) {
    for (let i = 0; i < patch.upper.length; i += 4) {
      const upper = patch.upper[i];
      const lower = patch.lower[i];

      const thickness = Math.hypot(
        upper.x - lower.x,
        upper.y - lower.y,
      );

      if (thickness < 2) continue;

      const x = (upper.x + lower.x) / 2 / p.width;
      const y = (upper.y + lower.y) / 2 / p.height;

      if (x < 0 || x > 1 || y < 0 || y > 1) {
        continue;
      }

      anchors.push({
        x,
        y,
        size: thickness * 0.5,
      });
    }
  }

  return anchors;
}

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

  snowAnchors = createSnowAnchors(p, patches);

  drawSnow(snowBuffer, patches);
}

/**
 * Return the cached snow graphics.
 */
export function getCachedSnow() {
  return snowBuffer;
}

/**
 * Return cached snow particle origins.
 */
export function getSnowAnchors() {
  return snowAnchors;
}

/**
 * Release the snow graphics buffer.
 */
export function destroySnowCache() {
  if (snowBuffer) {
    snowBuffer.remove();
    snowBuffer = null;
  }

  snowAnchors = [];
}
