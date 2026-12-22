import { landscapeConfig } from './landscapeConfig.js';

let ridgeBuffer = null;

/**
 * Draw overlapping procedural ridge regions.
 */
export function drawMountainRidges(p, g, palette, snow) {
  const { mountain } = landscapeConfig;
  const { regions } = mountain.ridges;

  // Create or resize the reusable graphics buffer.
  if (!ridgeBuffer) {
    ridgeBuffer = p.createGraphics(g.width, g.height);
  } else if (ridgeBuffer.width !== g.width || ridgeBuffer.height !== g.height) {
    ridgeBuffer.resizeCanvas(g.width, g.height);
  }

  ridgeBuffer.clear();

  // Generate overlapping ridge regions.
  for (let i = 0; i < regions.length; i++) {
    drawRidgeRegion(p, ridgeBuffer, regions[i], i, palette, snow);
  }

  const ctx = g.drawingContext;

  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';

  // Render fine procedural ridges.
  g.image(ridgeBuffer, 0, 0);

  ctx.restore();
}

/**
 * Generate an individual mountain ridge region.
 */
function drawRidgeRegion(p, g, region, regionIndex, palette, snow) {
  const w = g.width;
  const h = g.height;

  const { horizon, mountain } = landscapeConfig;

  const { count, seed, roughness, regions } = mountain.ridges;

  const { lightColor, shadowColor } = palette;

  const {
    streakDensity = 0,
    streakLength = 1,
    streakWidth = 1,
    streakOpacity = 0,
  } = snow ?? {};

  const originX = w * region.x;
  const originY = h * region.y;

  const leftX = w * region.left;
  const rightX = w * region.right;
  const horizonY = h * (region.endY ?? horizon);

  const { widthScale = 1, opacityScale = 1, densityScale = 1 } = region;

  const ridgeCount = Math.ceil((count / regions.length) * densityScale);

  const ctx = g.drawingContext;

  ctx.save();

  // Define the region boundary.
  ctx.beginPath();
  ctx.moveTo(originX, originY);

  ctx.quadraticCurveTo(
    p.lerp(originX, leftX, 0.3),
    p.lerp(originY, horizonY, 0.5),
    leftX,
    horizonY
  );

  ctx.lineTo(rightX, horizonY);

  ctx.quadraticCurveTo(
    p.lerp(originX, rightX, 0.3),
    p.lerp(originY, horizonY, 0.5),
    originX,
    originY
  );

  ctx.closePath();
  ctx.closePath();

  // Temporarily disable hard region clipping.
  // ctx.clip();

  // Remove underlying ridge lines inside this region.
  ctx.globalCompositeOperation = 'destination-out';

  const mask = ctx.createLinearGradient(0, originY, 0, horizonY);

  mask.addColorStop(0, 'rgba(0, 0, 0, 0)');
  mask.addColorStop(0.2, 'rgba(0, 0, 0, 0.10)');
  mask.addColorStop(0.5, 'rgba(0, 0, 0, 0.35)');
  mask.addColorStop(0.8, 'rgba(0, 0, 0, 0.20)');
  mask.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = mask;

  ctx.fillRect(0, originY, w, horizonY - originY);

  ctx.globalCompositeOperation = 'source-over';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 0; i < ridgeCount; i++) {
    const t = i / Math.max(1, ridgeCount - 1);

    const index = regionIndex * 1000 + i;

    const offset = p.noise(index * 0.47, seed);

    // Determine whether the ridge is covered with snow.
    const snowNoise = p.noise(index * 1.73, seed + 10);

    const isSnowCovered = snowNoise < streakDensity;

    // Preserve the original ridge length.
    const baseLength = 0.55 + p.noise(index * 0.71, seed + 1) * 0.45;

    // Adjust the length of snow-covered ridges.
    const length = isSnowCovered ? baseLength * streakLength : baseLength;

    if (length <= 0) {
      continue;
    }

    const startX = originX + (t - 0.5) * w * 0.025;

    const startY = originY + offset * h * 0.015;

    const endX = p.lerp(leftX, rightX, t);
    const endY = horizonY;

    const finalY = p.lerp(startY, endY, length);

    // Select the appropriate surface color.
    const color = isSnowCovered
      ? i % 3 === 0
        ? snow.shadowColor
        : snow.lightColor
      : i % 3 === 0
        ? lightColor
        : shadowColor;

    // Adjust the opacity according to the surface type.
    const opacity = Math.min(
      1,
      isSnowCovered
        ? streakOpacity * (0.4 + offset * 0.6) * opacityScale
        : (0.03 + offset * 0.12) * opacityScale
    );

    // Fade the beginning and end of each ridge.
    const gradient = ctx.createLinearGradient(0, startY, 0, finalY);

    gradient.addColorStop(0, `rgba(${color.join(',')}, 0)`);

    gradient.addColorStop(0.35, `rgba(${color.join(',')}, ${opacity})`);

    gradient.addColorStop(0.7, `rgba(${color.join(',')}, ${opacity})`);

    gradient.addColorStop(1, `rgba(${color.join(',')}, 0)`);

    ctx.strokeStyle = gradient;

    const baseWidth = (((0.5 + offset * 2.5) * h) / 900) * widthScale;

    ctx.lineWidth = isSnowCovered ? baseWidth * streakWidth : baseWidth;

    ctx.beginPath();
    ctx.moveTo(startX, startY);

    const segments = 60;

    for (let j = 1; j <= segments; j++) {
      const progress = (j / segments) * length;

      const spread = Math.pow(progress, region.curvature ?? 1.4);

      // Use shared noise to maintain ridge direction.
      const variation =
        (p.noise(regionIndex * 0.31, progress * 8, seed + 2) - 0.5) *
        w *
        roughness *
        progress;

      const x = p.lerp(startX, endX, spread) + variation;

      const y = p.lerp(startY, endY, progress);

      ctx.lineTo(x, y);
    }

    ctx.stroke();
  }

  ctx.restore();
}
