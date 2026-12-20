import { landscapeConfig } from './landscapeConfig.js';
import { drawSnowCap } from './snowCap.js';
import { drawMountainRidges } from './mountainRidges.js';

let mountainBuffer = null;

/**
 * Generate and cache the mountain layer.
 */
export function generateMountains(p) {
  if (!mountainBuffer) {
    mountainBuffer = p.createGraphics(p.width, p.height);
  } else {
    mountainBuffer.resizeCanvas(p.width, p.height);
  }

  mountainBuffer.clear();

  drawMountainShape(mountainBuffer);
  drawSnowCap(p, mountainBuffer);
  drawMountainRidges(p, mountainBuffer);
}

/**
 * Draw the permanent silhouette and mountain shading.
 */
function drawMountainShape(g) {
  const w = g.width;
  const h = g.height;

  const horizonY = h * landscapeConfig.horizon;

  const {
    peakX: normalizedPeakX,
    peakY: normalizedPeakY,
    color,
    lightColor,
    shadowColor,
  } = landscapeConfig.mountain;

  const peakX = w * normalizedPeakX;
  const peakY = h * normalizedPeakY;

  g.push();
  g.noStroke();

  // Create the mountain surface gradient.
  const ctx = g.drawingContext;

  const gradient = ctx.createLinearGradient(
    peakX,
    peakY,
    peakX,
    horizonY
  );

  gradient.addColorStop(0, `rgb(${lightColor.join(',')})`);
  gradient.addColorStop(1, `rgb(${color.join(',')})`);

  ctx.fillStyle = gradient;

  // Main mountain silhouette.
  g.beginShape();

  g.vertex(0, horizonY);

  // Left slope
  g.bezierVertex(
    w * 0.35, h * 0.65,
    peakX - w * 0.14, peakY + h * 0.18,
    peakX - w * 0.015, peakY
  );

  // Summit
  g.bezierVertex(
    peakX - w * 0.005, peakY - h * 0.004,
    peakX + w * 0.005, peakY - h * 0.004,
    peakX + w * 0.015, peakY
  );

  // Right slope
  g.bezierVertex(
    peakX + w * 0.06, peakY + h * 0.06,
    w * 0.94, h * 0.52,
    w, h * 0.57
  );

  g.vertex(w, horizonY);

  g.endShape(g.CLOSE);

  // Create the shaded mountain slope.
  // Apply soft directional mountain shading.
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';

  const shadowGradient = ctx.createLinearGradient(
    peakX - w * 0.12,
    0,
    w,
    0
  );

    shadowGradient.addColorStop(
    0,
    `rgba(${shadowColor.join(',')}, 0)`
    );

    shadowGradient.addColorStop(
    0.35,
    `rgba(${shadowColor.join(',')}, 0)`
    );

    shadowGradient.addColorStop(
    0.65,
    `rgba(${shadowColor.join(',')}, 0.45)`
    );

    shadowGradient.addColorStop(
    1,
    `rgba(${shadowColor.join(',')}, 0.95)`
    );

    ctx.fillStyle = shadowGradient;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
    
    g.pop();
}

/**
 * Render the cached mountain layer.
 */
export function drawMountains(p) {
  if (mountainBuffer) {
    p.image(mountainBuffer, 0, 0);
  }
}

/**
 * Release mountain graphics resources.
 */
export function destroyMountains() {
  if (mountainBuffer) {
    mountainBuffer.remove();
    mountainBuffer = null;
  }
}