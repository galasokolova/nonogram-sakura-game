import { landscapeConfig } from './landscapeConfig.js';

/**
 * Render a soft snow cover over the mountain.
 */
export function drawSnowCap(p, g, palette) {
  const { coverage, lightColor, shadowColor } = palette;

  if (coverage <= 0) {
    return;
  }

  const w = g.width;
  const h = g.height;

  const peakY = h * landscapeConfig.mountain.peakY;
  const horizonY = h * landscapeConfig.horizon;

  const mountainHeight = horizonY - peakY;

  const snowDepth = mountainHeight * coverage;
  const snowEndY = peakY + snowDepth;

  const ctx = g.drawingContext;

  ctx.save();

  // Restrict the snow to the existing mountain shape.
  ctx.globalCompositeOperation = 'source-atop';

  // Create a gradual transition from snow to exposed rock.
  const gradient = ctx.createLinearGradient(0, peakY, 0, snowEndY);

  gradient.addColorStop(0, `rgba(${lightColor.join(',')}, 1)`);

  gradient.addColorStop(0.25, `rgba(${lightColor.join(',')}, 0.95)`);

  gradient.addColorStop(0.55, `rgba(${shadowColor.join(',')}, 0.65)`);

  gradient.addColorStop(0.8, `rgba(${shadowColor.join(',')}, 0.20)`);

  gradient.addColorStop(1, `rgba(${shadowColor.join(',')}, 0)`);

  ctx.fillStyle = gradient;

  ctx.fillRect(0, peakY, w, snowDepth);

  ctx.restore();
}
