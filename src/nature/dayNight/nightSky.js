import { dayNightConfig } from './dayNightConfig.js';

/**
 * Render the night sky over the cached daytime sky.
 */
export function drawNightSky(p, visibility = 1) {
  if (visibility <= 0) {
    return;
  }

  const { topColor, bottomColor } =
    dayNightConfig.nightSky;

  const ctx = p.drawingContext;

  ctx.save();

  ctx.globalAlpha = Math.min(1, visibility);

  const gradient = ctx.createLinearGradient(
    0, 0,
    0, p.height
  );

  gradient.addColorStop(
    0,
    `rgb(${topColor.join(',')})`
  );

  gradient.addColorStop(
    1,
    `rgb(${bottomColor.join(',')})`
  );

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, p.width, p.height);

  ctx.restore();
}
