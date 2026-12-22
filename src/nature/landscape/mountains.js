import { landscapeConfig } from './landscapeConfig.js';
import { drawSnowCap } from './snowCap.js';
import { drawMountainRidges } from './mountainRidges.js';

export function drawMountains(p, buffer, palette) {
  drawMountainShape(buffer, palette);

  drawSnowCap(p, buffer, palette.snow);

  console.time('Mountain ridges rendering');

  drawMountainRidges(p, buffer, palette.ridges, palette.snow);

  console.timeEnd('Mountain ridges rendering');

  drawMountainShadow(buffer, palette);
}

/**
 * Draw the permanent silhouette and mountain shading.
 */
function drawMountainShape(g, palette) {
  const w = g.width;
  const h = g.height;

  const horizonY = h * landscapeConfig.horizon;

  const { peakX: normalizedPeakX, peakY: normalizedPeakY } =
    landscapeConfig.mountain;

  const { color, lightColor } = palette;

  const peakX = w * normalizedPeakX;
  const peakY = h * normalizedPeakY;

  g.push();
  g.noStroke();

  // Create the mountain surface gradient.
  const ctx = g.drawingContext;

  const gradient = ctx.createLinearGradient(peakX, peakY, peakX, horizonY);

  gradient.addColorStop(0, `rgb(${lightColor.join(',')})`);
  gradient.addColorStop(1, `rgb(${color.join(',')})`);

  ctx.fillStyle = gradient;

  g.beginShape();

  g.vertex(0, horizonY);

  // Long left mountain slope.
  g.bezierVertex(
    w * 0.35,
    h * 0.65,
    peakX - w * 0.14,
    peakY + h * 0.18,
    peakX - w * 0.018,
    peakY + h * 0.012
  );

  // Sharper lower left summit.
  g.bezierVertex(
    peakX - w * 0.012,
    peakY + h * 0.006,
    peakX - w * 0.007,
    peakY - h * 0.001,
    peakX - w * 0.01,
    peakY + h * 0.003
  );

  // Shallow depression between the summits.
  g.bezierVertex(
    peakX - w * 0.0035,
    peakY + h * 0.006,
    peakX - w * 0.0015,
    peakY + h * 0.0035,
    peakX,
    peakY + h * 0.0004
  );

  // Sharper higher right summit.
  g.bezierVertex(
    peakX + w * 0.002,
    peakY + h * 0.001,
    peakX + w * 0.0035,
    peakY - h * 0.006,
    peakX + w * 0.005,
    peakY
  );

  // Depression after the main summit.
  g.bezierVertex(
    peakX + w * 0.008,
    peakY + h * 0.002,
    peakX + w * 0.011,
    peakY + h * 0.004,
    peakX + w * 0.013,
    peakY + h * 0.004
  );

  // Third small summit.
  g.bezierVertex(
    peakX + w * 0.015,
    peakY + h * 0.004,
    peakX + w * 0.017,
    peakY - h * 0.001,
    peakX + w * 0.019,
    peakY + h * 0.003
  );

  // Shallow depression.
  g.bezierVertex(
    peakX + w * 0.021,
    peakY + h * 0.006,
    peakX + w * 0.023,
    peakY + h * 0.007,
    peakX + w * 0.025,
    peakY + h * 0.006
  );

  // Fourth small summit.
  g.bezierVertex(
    peakX + w * 0.027,
    peakY + h * 0.005,
    peakX + w * 0.029,
    peakY + h * 0.004,
    peakX + w * 0.031,
    peakY + h * 0.008
  );

  // Right summit shoulder.
  g.bezierVertex(
    peakX + w * 0.036,
    peakY + h * 0.009,
    peakX + w * 0.045,
    peakY + h * 0.014,
    peakX + w * 0.055,
    peakY + h * 0.028
  );

  // Gradual right mountain slope.
  g.bezierVertex(
    peakX + w * 0.1,
    peakY + h * 0.065,
    w * 0.95,
    h * 0.5,
    w,
    h * 0.53
  );

  g.vertex(w, horizonY);

  g.endShape(g.CLOSE);

  g.pop();
}

/**
 * Apply directional shading to the mountain surface.
 */
function drawMountainShadow(g, palette) {
  const w = g.width;

  const peakX = w * landscapeConfig.mountain.peakX;

  const { shadowColor } = palette;

  const ctx = g.drawingContext;

  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';

  const gradient = ctx.createLinearGradient(
    peakX + w * 0.015,
    0,
    peakX + w * 0.16,
    0
  );

  gradient.addColorStop(0, `rgba(${shadowColor.join(',')}, 0)`);

  gradient.addColorStop(0.2, `rgba(${shadowColor.join(',')}, 0.25)`);

  gradient.addColorStop(0.55, `rgba(${shadowColor.join(',')}, 0.65)`);

  gradient.addColorStop(1, `rgba(${shadowColor.join(',')}, 0.90)`);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, g.width, g.height);

  ctx.restore();
}
