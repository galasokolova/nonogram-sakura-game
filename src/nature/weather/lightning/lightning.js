
import { landscapeConfig } from '../../landscape/landscapeConfig.js';

const lightningConfig = {
  color: [255, 255, 220],

  duration: 0.25,

  initialDelay: [2, 4],
  interval: [8, 16],

  startX: [0.2, 0.8],
  startY: [0.015, 0.09],

  horizontalStep: [-0.035, 0.045],
  verticalStep: [0.025, 0.055],

  branchProbability: 0.5,
  secondaryBranchProbability: 0.35,

  mainWidth: 1.8,
  branchWidth: 0.9,
  secondaryWidth: 0.5,

  flashOpacity: 50,
};

let strike = null;
let delay = null;

const reducedMotion = globalThis.matchMedia?.(
  '(prefers-reduced-motion: reduce)'
);

function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Generate a branching lightning channel.
 */
function createBranch(
  startX,
  startY,
  direction,
  endY,
  segments,
  secondary = false
) {
  const branch = [];

  let currentX = startX;
  let currentY = startY;

  for (let i = 0; i < segments; i++) {
    if (currentY >= endY) {
      break;
    }

    const horizontalOffset = secondary
      ? randomRange(0.008, 0.025)
      : randomRange(0.012, 0.045);

    const verticalOffset = secondary
      ? randomRange(0.008, 0.022)
      : randomRange(0.012, 0.035);

    const nextX = clamp(
      currentX +
        direction * horizontalOffset +
        randomRange(-0.012, 0.012),
      0.01,
      0.99
    );

    const nextY = Math.min(
      endY,
      currentY + verticalOffset
    );

    branch.push({
      x1: currentX,
      y1: currentY,
      x2: nextX,
      y2: nextY,
    });

    currentX = nextX;
    currentY = nextY;
  }

  return branch;
}

/**
 * Generate a lightning strike using a random walk.
 */
function createStrike() {
  const config = lightningConfig;

  const segments = [];
  const branches = [];
  const secondaryBranches = [];

  let currentX = randomRange(...config.startX);
  let currentY = randomRange(...config.startY);

  const endY = landscapeConfig.horizon - 0.02;

  let branchCount = 0;

  while (currentY < endY) {
    const nextX = clamp(
      currentX + randomRange(...config.horizontalStep),
      0.02,
      0.98
    );

    const nextY = Math.min(
      endY,
      currentY + randomRange(...config.verticalStep)
    );

    segments.push({
      x1: currentX,
      y1: currentY,
      x2: nextX,
      y2: nextY,
    });

    const canBranch = nextY < endY - 0.08;

    const shouldBranch =
      Math.random() < config.branchProbability ||
      (branchCount < 3 && segments.length % 3 === 0);

    if (canBranch && shouldBranch) {
      const direction = branchCount % 2 === 0 ? -1 : 1;

      const branch = createBranch(
        nextX,
        nextY,
        direction,
        endY,
        Math.floor(randomRange(2, 5))
      );

      branches.push(...branch);
      branchCount++;

      for (const segment of branch) {
        if (
          Math.random() <
          config.secondaryBranchProbability
        ) {
          const secondaryBranch = createBranch(
            segment.x2,
            segment.y2,
            direction,
            endY,
            Math.floor(randomRange(1, 3)),
            true
          );

          secondaryBranches.push(...secondaryBranch);
        }
      }
    }

    currentX = nextX;
    currentY = nextY;
  }

  return {
    segments,
    branches,
    secondaryBranches,
    age: 0,
  };
}

/**
 * Reset lightning state.
 */
export function resetLightning() {
  strike = null;
  delay = null;
}

/**
 * Update lightning independently of the frame rate.
 */
export function updateLightning(deltaTime, storm) {
  if (!storm || reducedMotion?.matches) {
    resetLightning();
    return;
  }

  if (strike) {
    strike.age += deltaTime;

    if (strike.age >= lightningConfig.duration) {
      strike = null;
    }

    return;
  }

  if (delay === null) {
    delay = randomRange(...lightningConfig.initialDelay);
  }

  delay -= deltaTime;

  if (delay <= 0) {
    strike = createStrike();
    delay = randomRange(...lightningConfig.interval);
  }
}

/**
 * Draw a normalized lightning segment.
 */
function drawSegment(p, segment) {
  p.line(
    segment.x1 * p.width,
    segment.y1 * p.height,
    segment.x2 * p.width,
    segment.y2 * p.height
  );
}

/**
 * Render lightning and atmospheric illumination.
 */
export function drawLightning(p) {
  if (!strike) {
    return;
  }

  const config = lightningConfig;

  const progress = strike.age / config.duration;
  const intensity = Math.max(0, 1 - progress);

  p.push();

  // Brief atmospheric illumination.
  p.noStroke();
  p.fill(255, 255, 240, config.flashOpacity * intensity);
  p.rect(0, 0, p.width, p.height);

  p.strokeCap(p.ROUND);
  p.strokeJoin(p.ROUND);

  // Secondary branches.
  p.stroke(...config.color, 190 * intensity);
  p.strokeWeight(config.secondaryWidth);

  for (const segment of strike.secondaryBranches) {
    drawSegment(p, segment);
  }

  // Primary branches.
  p.stroke(...config.color, 230 * intensity);
  p.strokeWeight(config.branchWidth);

  for (const segment of strike.branches) {
    drawSegment(p, segment);
  }

  // Main lightning channel.
  p.stroke(...config.color, 255 * intensity);
  p.strokeWeight(config.mainWidth);

  for (const segment of strike.segments) {
    drawSegment(p, segment);
  }

  p.pop();
}
