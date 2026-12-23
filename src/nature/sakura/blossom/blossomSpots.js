import { blossomConfig } from './blossomConfig.js';
import { generateGaussianPair } from './gaussianRandom.js';
import { createSeededRandom } from '../seededRandom.js';

function randomRange(random, min, max) {
  return min + random() * (max - min);
}

function randomColor(random, colors) {
  const index = Math.floor(random() * colors.length);

  return [...colors[index]];
}

/**
 * Generate a local position inside a blossom cluster.
 */
function generateOffset(random, radius) {
  const gaussian = generateGaussianPair(random);
  const spread = blossomConfig.distribution.spread;

  return {
    x: gaussian.x * radius * spread,
    y: gaussian.y * radius * spread,
  };
}

/**
 * Generate a pink blossom ellipse.
 */
function createBlossomSpot(cluster, random) {
  const config = blossomConfig.spots;

  const offset = generateOffset(random, cluster.radius);

  const isShadow =
    random() < config.shadowProbability;

  const palette = isShadow
    ? blossomConfig.colors.shadows
    : blossomConfig.colors.blossoms;

  return {
    ...offset,

    width: randomRange(
      random,
      config.minWidth,
      config.maxWidth
    ),

    height: randomRange(
      random,
      config.minHeight,
      config.maxHeight
    ),

    rotation: random() * Math.PI * 2,

    opacity: randomRange(
    random,
    config.minOpacity,
    config.maxOpacity
    ),

    color: randomColor(random, palette),
    };
}

/**
 * Generate a small young leaf.
 */
function createLeafSpot(cluster, random) {
  const config = blossomConfig.leaves;

  const offset = generateOffset(random, cluster.radius);

  const size = randomRange(
    random,
    config.minSize,
    config.maxSize
  );

  const aspectRatio = randomRange(
    random,
    config.minAspectRatio,
    config.maxAspectRatio
  );

  return {
    ...offset,

    width: size * aspectRatio,
    height: size,

    rotation: random() * Math.PI * 2,

    color: randomColor(
      random,
      blossomConfig.colors.leaves
    ),
  };
}

/**
 * Generate a tiny yellowish-white highlight.
 */
function createHighlightSpot(cluster, random) {
  const config = blossomConfig.highlights;

  const offset = generateOffset(
    random,
    cluster.radius * config.centerRadiusRatio
  );

  const size = randomRange(
    random,
    config.minSize,
    config.maxSize
  );

  return {
    ...offset,

    width: size,
    height: size,

    rotation: 0,

    color: randomColor(
      random,
      blossomConfig.colors.highlights
    ),
  };
}

/**
 * Populate a blossom cluster with visual elements.
 */
export function generateClusterSpots(cluster, random) {
  const blossoms = [];
  const leaves = [];
  const highlights = [];

  for (let i = 0; i < cluster.spotCount; i++) {
    blossoms.push(createBlossomSpot(cluster, random));

    if (random() < blossomConfig.leaves.probability) {
      leaves.push(createLeafSpot(cluster, random));
    }

    if (random() < blossomConfig.highlights.probability) {
      highlights.push(
        createHighlightSpot(cluster, random)
      );
    }
  }

  return {
    ...cluster,
    blossoms,
    leaves,
    highlights,
  };
}

/**
 * Generate all blossom clusters for the tree.
 */
export function generateTreeBlossoms(clusters) {
  const random = createSeededRandom(
    blossomConfig.seed + 1
  );

  return clusters.map((cluster) =>
    generateClusterSpots(cluster, random)
  );
}
