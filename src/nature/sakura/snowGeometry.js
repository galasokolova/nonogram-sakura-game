import { sakuraConfig } from './sakuraConfig.js';
import { createSeededRandom } from './seededRandom.js';

import {
  getScreenTangent,
  getUpperNormal,
  getSnowAccumulation,
  getBranchWidth,
  getSnowThickness,
} from './snowCover.js';

/**
 * Generate the snow surface at a single branch point.
 */
export function createSnowSample(
  p,
  branch,
  t,
  noiseOffset
) {
  const config = sakuraConfig.snow;
  const scale = Math.min(p.width, p.height);

  const tangent = getScreenTangent(
    branch,
    t,
    p.width,
    p.height
  );

  const normal = getUpperNormal(tangent);
  const accumulation = getSnowAccumulation(tangent);
  const branchWidth = getBranchWidth(branch, t);

  const baseThickness = getSnowThickness(
    branchWidth,
    accumulation
  );

  if (baseThickness <= 0) {
    return null;
  }

  const noise = p.noise(
    noiseOffset + t * config.noiseScale
  );

  const variation =
    1 + (noise * 2 - 1) * config.noiseStrength;

  const thickness = baseThickness * variation * scale;

  const point = branch.getPoint(t);

  const center = {
    x: point.x * p.width,
    y: point.y * p.height,
  };

  const radius = (branchWidth * scale) / 2;

  const lower = {
    x: center.x + normal.x * radius * 0.65,
    y: center.y + normal.y * radius * 0.65,
  };

  const upper = {
    x: center.x + normal.x * (radius + thickness),
    y: center.y + normal.y * (radius + thickness),
  };

  return {
    t,
    lower,
    upper,
    thickness,
    accumulation,
  };
}

/**
 * Store a continuous snow patch.
 */
function appendPatch(patches, samples) {
  if (samples.length < 2) {
    return;
  }

  patches.push({
    lower: samples.map((sample) => sample.lower),
    upper: samples.map((sample) => sample.upper),
  });
}

/**
 * Generate continuous snow patches along a branch.
 */
export function generateBranchSnow(
  p,
  branch,
  noiseOffset
) {
  const config = sakuraConfig.snow;

  const patches = [];
  let samples = [];

  for (let i = 0; i <= config.samples; i++) {
    const t = i / config.samples;

    const sample = createSnowSample(
      p,
      branch,
      t,
      noiseOffset
    );

    if (sample) {
      samples.push(sample);
    } else {
      appendPatch(patches, samples);
      samples = [];
    }
  }

  appendPatch(patches, samples);

  return patches;
}

/**
 * Generate deterministic snow geometry for the tree.
 */
export function generateTreeSnow(p, branches) {
  const random = createSeededRandom(
    sakuraConfig.snow.seed
  );

  return branches.flatMap((branch) => {
    const noiseOffset = random() * 10000;

    return generateBranchSnow(
      p,
      branch,
      noiseOffset
    );
  });
}
