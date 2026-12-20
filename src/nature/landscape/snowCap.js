import { landscapeConfig } from './landscapeConfig.js';

/**
 * Draw the seasonal snow cover inside the mountain layer.
 */
export function drawSnowCap(p, g) {
  const w = g.width;
  const h = g.height;

  const { horizon, mountain } = landscapeConfig;

  const peakY = h * mountain.peakY;
  const horizonY = h * horizon;
  const mountainHeight = horizonY - peakY;

  const {
    coverage,
    roughness,
    lightColor,
    shadowColor,
  } = mountain.snow;

  // Skip snow rendering when the mountain is snow-free.
  if (coverage <= 0) {
    return;
  }

  const snowLine = peakY + mountainHeight * coverage;

  const ctx = g.drawingContext;

  ctx.save();

  // Restrict snow to existing mountain pixels.
  ctx.globalCompositeOperation = 'source-atop';

  // Create the snow surface gradient.
  const gradient = ctx.createLinearGradient(
    w * 0.60,
    peakY,
    w * 0.95,
    snowLine
  );

  gradient.addColorStop(0, `rgb(${lightColor.join(',')})`);
  gradient.addColorStop(1, `rgb(${shadowColor.join(',')})`);

  ctx.fillStyle = gradient;

  // Create an irregular snow boundary.
  ctx.beginPath();

  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);

  const segments = 240;

  for (let i = segments; i >= 0; i--) {
    const t = i / segments;
    const x = t * w;

    const variation =
        (p.noise(t * 45, 17) - 0.5) *
        mountainHeight *
        roughness *
        2;

    ctx.lineTo(x, snowLine + variation);
  }

  ctx.closePath();
  ctx.fill();

  ctx.restore();
}
