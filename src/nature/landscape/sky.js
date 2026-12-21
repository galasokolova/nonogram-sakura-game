let skyBuffer = null;
let cachedSkyKey = null;

/**
 * Create a cache key from sky dimensions and colors.
 */
function getSkyKey(p, palette) {
  return [
    p.width,
    p.height,
    ...palette.topColor,
    ...palette.bottomColor,
  ].join(',');
}

/**
 * Generate the sky gradient in an offscreen graphics buffer.
 */
export function generateSky(p, palette) {
  const skyKey = getSkyKey(p, palette);

  if (skyBuffer && cachedSkyKey === skyKey) {
    return;
  }

  if (!skyBuffer) {
    skyBuffer = p.createGraphics(p.width, p.height);
  } else if (
    skyBuffer.width !== p.width ||
    skyBuffer.height !== p.height
  ) {
    skyBuffer.resizeCanvas(p.width, p.height);
  }

  skyBuffer.clear();

  const topColor = p.color(...palette.topColor);
  const bottomColor = p.color(...palette.bottomColor);

  skyBuffer.noStroke();

  for (let y = 0; y < skyBuffer.height; y++) {
    const amount = p.map(y, 0, skyBuffer.height, 0, 1);
    const color = p.lerpColor(topColor, bottomColor, amount);

    skyBuffer.fill(color);
    skyBuffer.rect(0, y, skyBuffer.width, 1);
  }

  cachedSkyKey = skyKey;
}

/**
 * Draw the cached sky gradient.
 */
export function drawSky(p, palette) {
  generateSky(p, palette);

  p.image(skyBuffer, 0, 0);
}

/**
 * Release the sky graphics buffer.
 */
export function destroySky() {
  if (skyBuffer) {
    skyBuffer.remove();
    skyBuffer = null;
  }

  cachedSkyKey = null;
}
