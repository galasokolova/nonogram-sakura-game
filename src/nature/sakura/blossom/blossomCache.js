import { drawBlossoms } from './blossomRenderer.js';


let blossomBuffer = null;

/**
 * Create or update the cached blossom graphics.
 */
export function initBlossomCache(p, clusters) {
  if (!blossomBuffer) {
    blossomBuffer = p.createGraphics(
      p.width,
      p.height
    );

    blossomBuffer.pixelDensity(p.pixelDensity());
  } else if (
    blossomBuffer.width !== p.width ||
    blossomBuffer.height !== p.height
  ) {
    blossomBuffer.resizeCanvas(
      p.width,
      p.height
    );
  }

  blossomBuffer.clear();

  drawBlossoms(blossomBuffer, clusters);
}

/**
 * Return the cached blossom graphics.
 */
export function getCachedBlossoms() {
  return blossomBuffer;
}

/**
 * Release the blossom graphics buffer.
 */
export function destroyBlossomCache() {
  if (blossomBuffer) {
    blossomBuffer.remove();
    blossomBuffer = null;
  }
}
