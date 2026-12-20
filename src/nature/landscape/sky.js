let skyBuffer = null;

/**
 * Generate the sky gradient in an offscreen graphics buffer.
 */
export function generateSky(p) {
  if (!skyBuffer) {
    skyBuffer = p.createGraphics(p.width, p.height);
  } else {
    skyBuffer.resizeCanvas(p.width, p.height);
  }

  skyBuffer.clear();

  const topColor = p.color(135, 175, 200);
  const bottomColor = p.color(250, 225, 210);

  skyBuffer.noStroke();

  for (let y = 0; y < skyBuffer.height; y++) {
    const amount = p.map(y, 0, skyBuffer.height, 0, 1);
    const color = p.lerpColor(topColor, bottomColor, amount);

    skyBuffer.fill(color);
    skyBuffer.rect(0, y, skyBuffer.width, 1);
  }
}

/**
 * Draw the cached sky gradient.
 */
export function drawSky(p) {
  if (!skyBuffer) {
    generateSky(p);
  }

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
}
