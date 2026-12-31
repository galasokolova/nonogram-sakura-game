import { landscapeConfig } from './landscapeConfig.js';

const RIDGE_CONFIG = {
  primaryCount: 18,
  maxDepth: 3,
  segments: 40,
  roughness: 0.018,
  branchProbability: 0.85,
  primaryWidth: 0.012,
  widthReduction: 0.42,
};

/**
 * Blend two RGB colors.
 */
function mixColor(a, b, amount) {
  return a.map((value, i) =>
    Math.round(value + (b[i] - value) * amount),
  );
}

/**
 * Calculate global mountain illumination.
 */
function getMountainIllumination(x, y) {
  const { mountain, horizon } = landscapeConfig;

  const heightProgress = Math.max(
    0,
    Math.min(
      1,
      (y - mountain.peakY) /
        (horizon - mountain.peakY),
    ),
  );

  const center =
    mountain.peakX + heightProgress * 0.015;

  const transitionWidth =
    0.025 + heightProgress * 0.12;

  const t = Math.max(
    0,
    Math.min(
      1,
      (x - center + transitionWidth) /
        (transitionWidth * 2),
    ),
  );

  // Smooth transition between light and shadow.
  return 1 - t * t * (3 - 2 * t);
}

/**
 * Generate and render hierarchical mountain ridges.
 */
export function drawMountainRidges(p, g, palette, snow) {
  const { mountain, horizon } = landscapeConfig;
  const { seed } = mountain.ridges;

  const ridges = [];

  const peak = {
    x: mountain.peakX,
    y: mountain.peakY,
  };

  for (let i = 0; i < RIDGE_CONFIG.primaryCount; i++) {
    const t = i / (RIDGE_CONFIG.primaryCount - 1);

    const ridgeSeed = seed + i * 137;

    const baseX = p.lerp(0.06, 1.12, t);

    const startProgress =
      p.noise(ridgeSeed, 11) * 0.18;

    const endProgress =
      0.45 + p.noise(ridgeSeed, 23) * 0.4;

    const start = {
      x: p.lerp(peak.x, baseX, startProgress),
      y: p.lerp(peak.y, horizon, startProgress),
    };

    const end = {
      x: p.lerp(peak.x, baseX, endProgress),
      y: p.lerp(peak.y, horizon, endProgress),
    };

    generateRidge(
      p,
      ridges,
      start,
      end,
      RIDGE_CONFIG.primaryWidth,
      0,
      ridgeSeed,
    );
  }

  // Render upper formations before lower formations.
  ridges.sort(
    (a, b) => a.start.y - b.start.y || a.depth - b.depth,
  );

  const ctx = g.drawingContext;

  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';

  for (const ridge of ridges) {
    drawRidge(p, g, ridge, palette, snow);
  }

  ctx.restore();
}

/**
 * Recursively generate connected ridge formations.
 */
function generateRidge(
  p,
  ridges,
  start,
  end,
  width,
  depth,
  seed,
) {
  const points = [];

  const segments = Math.max(
    12,
    RIDGE_CONFIG.segments - depth * 8,
  );

  const length = Math.hypot(
    end.x - start.x,
    end.y - start.y,
  );

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;

    const envelope = Math.sin(Math.PI * t);

    const largeNoise =
      p.noise(seed, t * 5) - 0.5;

    const smallNoise =
      p.noise(seed + 31, t * 24) - 0.5;

    const roughness =
      RIDGE_CONFIG.roughness *
      Math.pow(0.65, depth);

    const displacement =
      (largeNoise + smallNoise * 0.35) *
      roughness *
      envelope;

    const x =
      p.lerp(start.x, end.x, Math.pow(t, 1.35)) +
      displacement;

    const y = p.lerp(start.y, end.y, t);

    const widthVariation =
      0.7 + p.noise(seed + 71, t * 6) * 0.6;

    const taper = Math.pow(envelope, 0.7);

    points.push({
      x,
      y,
      width: width * taper * widthVariation,
    });
  }

  ridges.push({
    start,
    end,
    points,
    depth,
    seed,
  });

  if (
    depth >= RIDGE_CONFIG.maxDepth ||
    length < 0.055
  ) {
    return;
  }

  const branchCount = depth === 0 ? 2 : 1;

  for (let i = 0; i < branchCount; i++) {
    const branchSeed = seed + (i + 1) * 173;

    if (
      p.noise(branchSeed, 17) >
      RIDGE_CONFIG.branchProbability
    ) {
      continue;
    }

    const position =
      0.22 +
      (i / branchCount) * 0.45 +
      p.noise(branchSeed, 21) * 0.1;

    const pointIndex = Math.floor(
      position * segments,
    );

    const parentPoint = points[pointIndex];

    const direction =
      p.noise(branchSeed, 43) > 0.5 ? 1 : -1;

    const branchLength =
      (end.y - parentPoint.y) *
      (0.18 + p.noise(branchSeed, 57) * 0.22);

    const spread =
      width *
      (0.8 + p.noise(branchSeed, 91) * 1.4);

    const branchStart = {
      x: parentPoint.x,
      y: parentPoint.y,
    };

    const branchEnd = {
      x:
        p.lerp(
          parentPoint.x,
          end.x,
          branchLength / (end.y - parentPoint.y),
        ) +
        direction * spread,

      y: parentPoint.y + branchLength,
    };

    generateRidge(
      p,
      ridges,
      branchStart,
      branchEnd,
      width * RIDGE_CONFIG.widthReduction,
      depth + 1,
      branchSeed,
    );
  }
}

/**
 * Render both slopes of a ridge.
 */
function drawRidge(p, g, ridge, palette, snow) {
  const variation = p.noise(ridge.seed, 103);

  const contrast =
    (0.18 + variation * 0.12) *
    Math.pow(0.55, ridge.depth);

  // Illuminated slope.
  drawSlope(
    g,
    ridge,
    palette,
    snow,
    -1,
    0.75,
    contrast,
  );

  // Shaded slope.
  drawSlope(
    g,
    ridge,
    palette,
    snow,
    1,
    1.15,
    -contrast,
  );
}

/**
 * Render a slope using global and local illumination.
 */
function drawSlope(
  g,
  ridge,
  palette,
  snow,
  direction,
  widthScale,
  contrast,
) {
  const ctx = g.drawingContext;

  const w = g.width;
  const h = g.height;

  const { points } = ridge;

  const first = points[0];
  const last = points[points.length - 1];

  const gradient = ctx.createLinearGradient(
    0,
    first.y * h,
    0,
    last.y * h,
  );

  const stops = 16;

  for (let i = 0; i <= stops; i++) {
    const t = i / stops;

    const pointIndex = Math.round(
      t * (points.length - 1),
    );

    const point = points[pointIndex];

    const x =
      point.x +
      point.width * direction * widthScale * 0.5;

    const y =
      first.y + (last.y - first.y) * t;

    const globalLight =
      getMountainIllumination(x, y);

    const strength = Math.pow(
      Math.sin(Math.PI * t),
      0.7,
    );

    // Keep local shading within the global light range.
    const heightProgress = Math.max(
      0,
      Math.min(
        1,
        (y - landscapeConfig.mountain.peakY) /
          (landscapeConfig.horizon -
            landscapeConfig.mountain.peakY),
      ),
    );

    const elevationLight =
      1 - heightProgress * 0.45;

    const ambientLight =
      (0.15 + globalLight * 0.70) *
      elevationLight;

    const localLight = Math.max(
      0,
      Math.min(
        1,
        ambientLight +
          contrast * strength * elevationLight,
      ),
    );

    const terrainColor = mixColor(
      palette.shadowColor,
      palette.lightColor,
      localLight,
    );

    const { mountain, horizon } = landscapeConfig;

    const snowEnd =
      mountain.peakY +
      (horizon - mountain.peakY) *
        (snow?.coverage ?? 0);

    const snowAmount =
      snow?.coverage > 0
        ? Math.max(
            0,
            Math.min(
              1,
              (snowEnd - y) / 0.055,
            ),
          )
        : 0;

    const snowColor =
      snowAmount > 0
        ? mixColor(
            snow.shadowColor,
            snow.lightColor,
            localLight,
          )
        : terrainColor;

    const color = mixColor(
      terrainColor,
      snowColor,
      snowAmount,
    );

    const opacity =
      0.65 *
      Math.pow(Math.sin(Math.PI * t), 0.8) *
      Math.pow(0.85, ridge.depth);

    gradient.addColorStop(
      t,
      `rgba(${color.join(',')}, ${opacity})`,
    );
  }

  ctx.fillStyle = gradient;

  ctx.beginPath();
  ctx.moveTo(first.x * w, first.y * h);

  // Central ridge line.
  for (const point of points) {
    ctx.lineTo(
      point.x * w,
      point.y * h,
    );
  }

  // Outer slope boundary.
  for (let i = points.length - 1; i >= 0; i--) {
    const point = points[i];

    ctx.lineTo(
      (
        point.x +
        point.width * direction * widthScale
      ) * w,
      point.y * h,
    );
  }

  ctx.closePath();
  ctx.fill();
}
