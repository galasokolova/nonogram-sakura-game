import { renderSky } from './sky.js';
import { drawMountains } from './mountains.js';
import { drawShoreline } from './shoreline.js';
import { renderLake } from './lake.js';

/**
 * Create or resize a graphics buffer.
 */
function prepareBuffer(p, buffer) {
  if (!buffer) {
    buffer = p.createGraphics(p.width, p.height);
    buffer.pixelDensity(1);
  } else if (buffer.width !== p.width || buffer.height !== p.height) {
    buffer.resizeCanvas(p.width, p.height);
  }

  buffer.clear();

  return buffer;
}

/**
 * Generate or regenerate a static seasonal landscape.
 */
export function generateSeasonalLandscape(
  p,
  palette,
  existingLandscape = null
) {
  const background = prepareBuffer(p, existingLandscape?.background);

  const distant = prepareBuffer(p, existingLandscape?.distant);

  drawMountains(p, distant, palette.mountain);

  // Temporarily disabled for performance diagnostics.
  drawShoreline(p, distant, palette.shoreline);

  renderSky(p, background, palette.sky);
  background.image(distant, 0, 0);
  renderLake(background, palette.lake);

  return {
    background,
    distant,
  };
}

/**
 * Release the graphics resources of a seasonal landscape.
 */
export function destroySeasonalLandscape(landscape) {
  landscape.background.remove();
  landscape.distant.remove();
}
