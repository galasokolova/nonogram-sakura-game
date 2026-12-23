import { sakuraConfig } from './sakuraConfig.js';

/**
 * Convert a branch tangent into a normalized screen-space vector.
 */
export function getScreenTangent(branch, t, width, height) {
  const tangent = branch.getTangent(t);

  const x = tangent.x * width;
  const y = tangent.y * height;

  const length = Math.hypot(x, y);

  if (length === 0) {
    return { x: 0, y: 0 };
  }

  return {
    x: x / length,
    y: y / length,
  };
}

/**
 * Calculate the upward-facing normal vector.
 */
export function getUpperNormal(tangent) {
  const normal = {
    x: -tangent.y,
    y: tangent.x,
  };

  if (normal.y > 0) {
    return {
      x: -normal.x,
      y: -normal.y,
    };
  }

  return normal;
}

/**
 * Calculate snow accumulation based on branch inclination.
 */
export function getSnowAccumulation(tangent) {
  const horizontal = Math.min(1, Math.abs(tangent.x));

  return Math.pow(
    horizontal,
    sakuraConfig.snow.inclinationPower
  );
}

/**
 * Calculate the interpolated branch width.
 */
export function getBranchWidth(branch, t) {
  return (
    branch.startWidth +
    (branch.endWidth - branch.startWidth) * t
  );
}

/**
 * Calculate the base snow thickness at a branch point.
 */
export function getSnowThickness(branchWidth, accumulation) {
  const config = sakuraConfig.snow;

  if (
    branchWidth < config.minBranchWidth ||
    accumulation < config.minAccumulation
  ) {
    return 0;
  }

  return (
    branchWidth *
    config.thicknessRatio *
    accumulation
  );
}
