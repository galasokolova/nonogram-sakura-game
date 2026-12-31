import { landscapeConfig } from './landscapeConfig.js';

/**
 * Draw the distant shoreline and forest layers.
 */
export function drawShoreline(
  p,
  g,
  palette = landscapeConfig.shoreline,
) {
  drawGround(p, g, palette.groundColor);

  const layers = Object.keys(
    landscapeConfig.shoreline.forest,
  );

  layers.forEach((layerName, layerIndex) => {
    const layerPalette =
      palette.forest[layerName] ??
      landscapeConfig.shoreline.forest[layerName];

    drawForest(
      p,
      g,
      layerName,
      layerIndex,
      layerPalette,
    );
  });

  drawTallTrees(p, g, palette);
  drawShorelineDetails(p, g, palette);
}

/**
 * Calculate the procedural shoreline elevation.
 */
function getGroundY(p, g, x) {
  const { horizon, shoreline } = landscapeConfig;

  const variation =
    (p.noise(x * shoreline.frequency, shoreline.seed) - 0.5) *
    shoreline.roughness;

  return g.height * (horizon - shoreline.height - variation);
}

/**
 * Draw the distant ground silhouette.
 */
function drawGround(p, g, groundColor) {
  const { horizon } = landscapeConfig;

  const w = g.width;
  const h = g.height;
  const horizonY = h * horizon;

  g.push();

  g.noStroke();
  g.fill(...groundColor);

  g.beginShape();

  g.vertex(0, horizonY);

  const segments = 200;

  for (let i = 0; i <= segments; i++) {
    const x = i / segments;

    g.vertex(x * w, getGroundY(p, g, x));
  }

  g.vertex(w, horizonY);

  g.endShape(g.CLOSE);

  g.pop();
}

/**
 * Draw a soft forest layer.
 */
function drawForest(p, g, layerName, layerIndex, palette) {
  const { horizon, shoreline } = landscapeConfig;
  const layer = shoreline.forest[layerName];

  const w = g.width;
  const h = g.height;
  const horizonY = h * horizon;

  const ctx = g.drawingContext;

  g.push();
  g.noStroke();

  ctx.save();

  // Soften distant tree silhouettes.
  ctx.globalAlpha = layer.opacity;

  for (let i = 0; i < layer.count; i++) {
    const seed = shoreline.seed + layerIndex * 100;

    const positionNoise = p.noise(i * 1.73, seed);
    const heightNoise = p.noise(i * 0.93, seed + 1);
    const widthNoise = p.noise(i * 1.37, seed + 2);
    const shapeNoise = p.noise(i * 2.13, seed + 3);
    const colorNoise = p.noise(i * 1, seed + 4);

    // Create irregular spacing.
    const x = (i + positionNoise * 2) / layer.count;

    // Create natural groups of taller and shorter trees.
    const clusterNoise = p.noise(x * 18, seed + 5);

    const heightVariation = p.lerp(
      0.65,
      1.35,
      clusterNoise,
    );

    const treeHeight =
      h *
      p.lerp(layer.minHeight, layer.maxHeight, heightNoise) *
      heightVariation;

    const treeWidth = treeHeight * p.lerp(0.4, 1.2, widthNoise);

    const baseY =
      layerIndex === 0
        ? getGroundY(p, g, x)
        : p.lerp(getGroundY(p, g, x), horizonY, positionNoise);

    // Introduce subtle color variations.
    const colorOffset = (colorNoise - 0.5) * layer.colorVariation * 2;

    const color = palette.color.map((value) =>
      p.constrain(value + colorOffset, 0, 255)
    );

    g.fill(...color);

    drawTreeSilhouette(g, x * w, baseY, treeWidth, treeHeight, shapeNoise);
  }

  ctx.restore();

  g.pop();
}

/**
 * Draw an irregular distant tree silhouette.
 */
function drawTreeSilhouette(g, x, y, w, h, variation) {
  const lean = (variation - 0.5) * w;

  g.beginShape();

  g.vertex(x - w * 0.5, y);

  g.bezierVertex(
    x - w * 0.8,
    y - h * 0.25,
    x - w * 0.6,
    y - h * 0.85,
    x + lean,
    y - h
  );

  g.bezierVertex(
    x + w * 0.3 + lean,
    y - h * 1.05,
    x + w * 0.8,
    y - h * 0.45,
    x + w * 0.5,
    y
  );

  g.endShape(g.CLOSE);
}

/**
 * Draw scattered tall and narrow trees.
 */
function drawTallTrees(p, g, palette) {
  const { shoreline, horizon } = landscapeConfig;

  const w = g.width;
  const h = g.height;
  const seed = shoreline.seed + 500;

  const count = 45;

  const color =
    palette.forest.firstLine.color;

  g.push();
  g.noStroke();

  for (let i = 0; i < count; i++) {
    const x = p.noise(i * 7.31, seed);

    const height =
      h * p.lerp(
        0.015,
        0.048,
        p.noise(i * 3.17, seed + 1),
      );

    const width =
      height * p.lerp(
        0.08,
        0.18,
        p.noise(i * 2.71, seed + 2),
      );

    const baseY = h * horizon - h * 0.002;

    const variation =
      p.noise(i * 4.13, seed + 3);

    g.fill(...color, 155);

    drawTreeSilhouette(
      g,
      x * w,
      baseY,
      width,
      height,
      variation,
    );
  }

  g.pop();
}

/**
 * Add small irregular shoreline details.
 */
function drawShorelineDetails(p, g, palette) {
  const { shoreline, horizon } = landscapeConfig;

  const w = g.width;
  const h = g.height;
  const seed = shoreline.seed + 700;

  const count = 350;

  const color = palette.forest.firstLine.color.map(
    (value) => Math.round(value * 0.65),
  );

  g.push();
  g.noStroke();

  for (let i = 0; i < count; i++) {
    const x =
      (i + p.noise(i * 2.71, seed)) / count;

    const y =
      h * horizon -
      h * p.noise(i * 1.37, seed + 1) * 0.004;

    const size =
      h * p.lerp(
        0.0008,
        0.003,
        p.noise(i * 3.13, seed + 2),
      );

    const opacity =
      p.lerp(
        60,
        160,
        p.noise(i * 4.17, seed + 3),
      );

    g.fill(...color, opacity);

    g.ellipse(
      x * w,
      y,
      size * 1.6,
      size,
    );
  }

  g.pop();
}
