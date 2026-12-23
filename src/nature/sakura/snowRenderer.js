import { sakuraConfig } from './sakuraConfig.js';

/**
 * Draw a closed polygon between two boundaries.
 */
function drawSnowPolygon(g, upper, lower, color) {
  g.fill(...color);

  g.beginShape();

  for (const point of upper) {
    g.vertex(point.x, point.y);
  }

  for (let i = lower.length - 1; i >= 0; i--) {
    const point = lower[i];

    g.vertex(point.x, point.y);
  }

  g.endShape(g.CLOSE);
}

/**
 * Calculate the boundary between light and shadow.
 */
export function createShadowBoundary(patch) {
  const ratio = sakuraConfig.snow.shadowRatio;

  return patch.lower.map((lower, index) => {
    const upper = patch.upper[index];

    return {
      x: lower.x + (upper.x - lower.x) * ratio,
      y: lower.y + (upper.y - lower.y) * ratio,
    };
  });
}

/**
 * Render all snow patches with two-layer shading.
 */
export function drawSnow(g, patches) {
  const config = sakuraConfig.snow;

  g.push();
  g.noStroke();

  for (const patch of patches) {
    drawSnowPolygon(
      g,
      patch.upper,
      patch.lower,
      config.shadowColor
    );
  }

  for (const patch of patches) {
    const shadowBoundary = createShadowBoundary(patch);

    drawSnowPolygon(
      g,
      patch.upper,
      shadowBoundary,
      config.lightColor
    );
  }

  g.pop();
}
