import { foliageConfig } from './foliageConfig.js';
import { generateTreeClusters } from '../clusterDistribution.js';
import { createSeededRandom } from '../seededRandom.js';
import { generateGaussianPair } from '../blossom/gaussianRandom.js';

/**
 * Generate a random value within a given range.
 */
function randomRange(random, min, max) {
  return min + random() * (max - min);
}

/**
 * Select a random color from a seasonal palette.
 */
function randomColor(random, colors) {
  const index = Math.floor(random() * colors.length);

  return [...colors[index]];
}

/**
 * Generate a leaf inside a cluster.
 */
function createLeaf(cluster, random, config) {
  const gaussian = generateGaussianPair(random);

  const spread = config.distribution.spread;
  const shape = config.leaves;

  const size = randomRange(
    random,
    shape.minSize,
    shape.maxSize
  );

  const aspectRatio = randomRange(
    random,
    shape.minAspectRatio,
    shape.maxAspectRatio
  );

  return {
    x: gaussian.x * cluster.radius * spread,
    y: gaussian.y * cluster.radius * spread,

    width: size * aspectRatio,
    height: size,

    rotation: random() * Math.PI * 2,

    opacity: randomRange(
      random,
      shape.minOpacity,
      shape.maxOpacity
    ),

    color: randomColor(random, config.colors),
  };
}

/**
 * Generate all leaves inside a cluster.
 */
function generateClusterLeaves(cluster, random, config) {
  const leaves = [];

  for (let i = 0; i < cluster.spotCount; i++) {
    leaves.push(
      createLeaf(cluster, random, config)
    );
  }

  return {
    ...cluster,
    leaves,
  };
}

/**
 * Generate seasonal foliage for the entire tree.
 */
export function generateTreeFoliage(branches, season) {
  const config = foliageConfig[season];

  if (!config) {
    return [];
  }

  const clusters = generateTreeClusters(
    branches,
    config.distribution,
    config.seed
  );

  const random = createSeededRandom(config.seed + 1);

  return clusters.map((cluster) =>
    generateClusterLeaves(cluster, random, config)
  );
}
