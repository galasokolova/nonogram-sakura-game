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
  } else if (
    buffer.width !== p.width ||
    buffer.height !== p.height
  ) {
    buffer.resizeCanvas(p.width, p.height);
  }

  buffer.clear();

  return buffer;
}

/**
 * Generate independent cached landscape layers.
 */
export function generateSeasonalLandscape(
  p,
  palette,
  existingLandscape = null
) {
  const sky = prepareBuffer(
    p,
    existingLandscape?.sky
  );

  const distant = prepareBuffer(
    p,
    existingLandscape?.distant
  );

  const lake = prepareBuffer(
    p,
    existingLandscape?.lake
  );

  renderSky(p, sky, palette.sky);

  drawMountains(p, distant, palette.mountain);
  drawShoreline(p, distant, palette.shoreline);

  renderLake(lake, palette.lake);

  return {
    sky,
    distant,
    lake,
  };
}

/**
 * Release all cached landscape layers.
 */
export function destroySeasonalLandscape(landscape) {
  landscape.sky.remove();
  landscape.distant.remove();
  landscape.lake.remove();
}
