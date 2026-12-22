import { landscapeConfig } from './landscapeConfig.js';

/**
 * Draw the lake surface into the provided rendering target.
 */
export function renderLake(g, palette) {
  const w = g.width;
  const h = g.height;

  const horizonY = h * landscapeConfig.horizon;

  const { horizonColor, foregroundColor } = palette;

  const ctx = g.drawingContext;

  ctx.save();

  // Create a vertical water gradient.
  const gradient = ctx.createLinearGradient(0, horizonY, 0, h);

  gradient.addColorStop(0, `rgb(${horizonColor.join(',')})`);

  gradient.addColorStop(1, `rgb(${foregroundColor.join(',')})`);

  ctx.fillStyle = gradient;

  // Fill the area below the horizon.
  ctx.fillRect(0, horizonY, w, h - horizonY);

  ctx.restore();
}

/**
 * Draw the lake using the default color configuration.
 */
export function drawLake(p) {
  renderLake(p, landscapeConfig.lake);
}
