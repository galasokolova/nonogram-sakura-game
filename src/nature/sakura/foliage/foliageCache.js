import { drawFoliage } from './foliageRenderer.js';

const foliageBuffers = new Map();

/**
 * Create or update the graphics buffer for a season.
 */
export function initFoliageCache(p, season, clusters) {
  let buffer = foliageBuffers.get(season);

  if (!buffer) {
    buffer = p.createGraphics(
      p.width,
      p.height
    );

    buffer.pixelDensity(p.pixelDensity());

    foliageBuffers.set(season, buffer);
  } else if (
    buffer.width !== p.width ||
    buffer.height !== p.height
  ) {
    buffer.resizeCanvas(
      p.width,
      p.height
    );
  }

  buffer.clear();

  drawFoliage(buffer, clusters);
}

/**
 * Return the cached foliage graphics for a season.
 */
export function getCachedFoliage(season) {
  return foliageBuffers.get(season) ?? null;
}

/**
 * Release all seasonal foliage graphics buffers.
 */
export function destroyFoliageCache() {
  for (const buffer of foliageBuffers.values()) {
    buffer.remove();
  }

  foliageBuffers.clear();
}
