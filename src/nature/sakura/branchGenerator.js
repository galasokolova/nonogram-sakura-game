import { Branch } from './Branch.js';
import { sakuraConfig } from './sakuraConfig.js';
import { createSeededRandom } from './seededRandom.js';
import { getGrowthAngle } from './growthDirection.js';

/**
 * Calculate a point at a given distance and angle.
 */
function offsetPoint(start, length, angle) {
  return {
    x: start.x + Math.cos(angle) * length,
    y: start.y + Math.sin(angle) * length,
  };
}

/**
 * Generate a thinner continuation of a parent branch.
 */
export function createContinuation(
  parent,
  random = createSeededRandom(sakuraConfig.seed),
  depth = 0
) {
  const config = sakuraConfig.branching;

  const dx = parent.end.x - parent.control2.x;
  const dy = parent.end.y - parent.control2.y;

  const parentAngle = Math.atan2(dy, dx);

  const growthAngle = getGrowthAngle(parentAngle, random, config);

  const parentLength = Math.hypot(
    parent.end.x - parent.start.x,
    parent.end.y - parent.start.y
  );

  const lengthRatio =
    depth === 0 ? config.continuationLengthRatio : config.recursiveLengthRatio;

  const length = parentLength * lengthRatio;

  const start = { ...parent.end };

  const startWidth = parent.endWidth * config.continuationWidthRatio;

  const bend = (random() * 2 - 1) * config.continuationBend;

  return new Branch({
    id: `${parent.id}-continuation`,

    start,

    control1: offsetPoint(start, length * 0.33, parentAngle),

    control2: offsetPoint(start, length * 0.66, growthAngle + bend),

    end: offsetPoint(start, length, growthAngle),

    startWidth,

    endWidth: startWidth * config.continuationEndWidthRatio,
  });
}

/**
 * Generate a side branch at a given parent curve position.
 */
export function createSideBranch(parent, t, index, random) {
  const config = sakuraConfig.branching;

  const start = parent.getPoint(t);

  const parentAngle = Math.atan2(
    parent.end.y - parent.start.y,
    parent.end.x - parent.start.x
  );

  const growthAngle = getGrowthAngle(parentAngle, random, config);

  const parentLength = Math.hypot(
    parent.end.x - parent.start.x,
    parent.end.y - parent.start.y
  );

  const lengthRatio =
    config.sideBranchMinLengthRatio +
    random() *
      (config.sideBranchMaxLengthRatio - config.sideBranchMinLengthRatio);
  const length = parentLength * lengthRatio * config.recursiveLengthRatio;

  const parentWidth =
    parent.startWidth + (parent.endWidth - parent.startWidth) * t;

  const startWidth = parentWidth * config.sideBranchWidthRatio;

  const bend = (random() * 2 - 1) * config.continuationBend;

  return new Branch({
    id: `${parent.id}-side-${index}`,

    start,

    control1: offsetPoint(start, length * 0.33, growthAngle + bend),

    control2: offsetPoint(start, length * 0.66, growthAngle - bend),

    end: offsetPoint(start, length, growthAngle),

    startWidth,

    endWidth: startWidth * config.sideBranchEndWidthRatio,
  });
}

/**
 * Generate distributed side branches along a parent curve.
 */
export function createSideBranches(parent, random) {
  const config = sakuraConfig.branching;

  const branches = [];

  const count = config.sideBranchCount;

  const range = config.sideBranchMaxPosition - config.sideBranchMinPosition;

  const interval = range / count;

  for (let i = 0; i < count; i++) {
    const t = config.sideBranchMinPosition + interval * (i + random());

    branches.push(createSideBranch(parent, t, i, random));
  }

  return branches;
}
