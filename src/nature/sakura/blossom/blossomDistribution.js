import { blossomConfig } from './blossomConfig.js';
import { createSeededRandom } from '../seededRandom.js';

const LENGTH_EPSILON = 1e-10;

/**
 * Generate a random value within a given range.
 */
function randomRange(random, min, max) {
  return min + random() * (max - min);
}

/**
 * Generate a random integer within an inclusive range.
 */
function randomInteger(random, min, max) {
  return Math.floor(
    randomRange(random, min, max + 1)
  );
}

/**
 * Approximate the length of a Bézier branch.
 */
function getBranchLength(branch) {
  const points = branch.samplePoints();
  let length = 0;

  for (let i = 1; i < points.length; i++) {
    length += Math.hypot(
      points[i].x - points[i - 1].x,
      points[i].y - points[i - 1].y
    );
  }

  return length;
}

/**
 * Generate smaller blossom groups around an anchor.
 */
function generateSubclusters(
  branchId,
  anchor,
  random
) {
  const config = blossomConfig.distribution;

  const count = randomInteger(
    random,
    config.minSubclusters,
    config.maxSubclusters
  );

  const clusters = [];

  let remainingSpots = anchor.spotCount;

  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;

    const distance =
      Math.sqrt(random()) *
      anchor.radius *
      config.maxCenterOffsetRatio;

    const radius = anchor.radius * randomRange(
      random,
      config.minSubclusterRadiusRatio,
      config.maxSubclusterRadiusRatio
    );

    const remainingClusters = count - i;

    const spotCount = remainingClusters === 1
      ? remainingSpots
      : Math.max(
          1,
          Math.floor(
            (remainingSpots / remainingClusters) *
            randomRange(random, 0.6, 1.4)
          )
        );

    remainingSpots -= spotCount;

    clusters.push({
      branchId,

      x: anchor.x + Math.cos(angle) * distance,
      y: anchor.y + Math.sin(angle) * distance,

      radius,
      spotCount,
    });
  }

  return clusters;
}

/**
 * Generate hierarchical blossom clusters along a branch.
 */
export function generateBranchClusters(branch, random) {
  const config = blossomConfig.distribution;

  const length = getBranchLength(branch);

    if (length <= LENGTH_EPSILON) {
      return [];
    }

  const count = Math.max(
    1,
    Math.round(length * config.clusterDensity)
  );

  const clusters = [];

  for (let i = 0; i < count; i++) {
    const t = (i + random()) / count;

    const width =
      branch.startWidth +
      (branch.endWidth - branch.startWidth) * t;

    if (
      width < config.minBranchWidth ||
      width > config.maxBranchWidth
    ) {
      continue;
    }

    if (random() < config.gapProbability) {
      continue;
    }

    const point = branch.getPoint(t);

    const anchor = {
      x: point.x,
      y: point.y,

      radius: randomRange(
        random,
        config.minClusterRadius,
        config.maxClusterRadius
      ),

      spotCount: randomInteger(
        random,
        config.minSpotsPerCluster,
        config.maxSpotsPerCluster
      ),
    };

    clusters.push(
      ...generateSubclusters(
        branch.id,
        anchor,
        random
      )
    );
  }

  return clusters;
}

/**
 * Generate blossom clusters for the entire tree.
 */
export function generateTreeClusters(branches) {
  const random = createSeededRandom(
    blossomConfig.seed
  );

  return branches.flatMap((branch) =>
    generateBranchClusters(branch, random)
  );
}
