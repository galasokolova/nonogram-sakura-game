let skyBuffer = null;
let cachedSkyKey = null;

/**
 * Draw the sky gradient into the provided graphics buffer.
 */
export function renderSky(p, g, palette) {
  const topColor = p.color(...palette.topColor);
  const bottomColor = p.color(...palette.bottomColor);

  g.push();
  g.noStroke();

  for (let y = 0; y < g.height; y++) {
    const amount = p.map(y, 0, g.height, 0, 1);
    const color = p.lerpColor(topColor, bottomColor, amount);

    g.fill(color);
    g.rect(0, y, g.width, 1);
  }

  g.pop();
}

/**
 * Create a cache key from sky dimensions and colors.
 */
function getSkyKey(p, palette) {
  return [p.width, p.height, ...palette.topColor, ...palette.bottomColor].join(
    ','
  );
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
  } else if (skyBuffer.width !== p.width || skyBuffer.height !== p.height) {
    skyBuffer.resizeCanvas(p.width, p.height);
  }

  skyBuffer.clear();

  renderSky(p, skyBuffer, palette);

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
