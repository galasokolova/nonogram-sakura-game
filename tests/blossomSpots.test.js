import test from 'node:test';
import assert from 'node:assert/strict';

import { blossomConfig } from '../src/nature/sakura/blossom/blossomConfig.js';

import {
  generateClusterSpots,
  generateTreeBlossoms,
} from '../src/nature/sakura/blossom/blossomSpots.js';

import { createSeededRandom } from '../src/nature/sakura/seededRandom.js';

function createTestCluster() {
  return {
    branchId: 'test-branch',
    x: 0.3,
    y: 0.2,
    radius: 0.02,
    spotCount: 10000,
  };
}

function createTestSpots() {
  return generateClusterSpots(
    createTestCluster(),
    createSeededRandom(blossomConfig.seed)
  );
}

function isWithinRange(value, min, max) {
  return value >= min && value <= max;
}

function belongsToPalette(color, palette) {
  return palette.some((candidate) =>
    candidate.every((value, index) => value === color[index])
  );
}

test('Empty cluster collections generate no blossoms', () => {
  assert.deepEqual(generateTreeBlossoms([]), []);
});

test('Blossom count matches the cluster configuration', () => {
  const cluster = createTestCluster();
  const result = createTestSpots();

  assert.equal(result.blossoms.length, cluster.spotCount);
});

test('Blossom dimensions remain within configured limits', () => {
  const { blossoms } = createTestSpots();
  const config = blossomConfig.spots;

  for (const spot of blossoms) {
    assert.ok(
      isWithinRange(spot.width, config.minWidth, config.maxWidth)
    );

    assert.ok(
      isWithinRange(spot.height, config.minHeight, config.maxHeight)
    );
  }
});

test('Blossom opacity remains within configured limits', () => {
  const { blossoms } = createTestSpots();
  const config = blossomConfig.spots;

  for (const spot of blossoms) {
    assert.ok(
      isWithinRange(spot.opacity, config.minOpacity, config.maxOpacity)
    );
  }
});

test('Blossom rotation remains within a complete revolution', () => {
  const { blossoms } = createTestSpots();

  for (const spot of blossoms) {
    assert.ok(spot.rotation >= 0);
    assert.ok(spot.rotation < Math.PI * 2);
  }
});

test('All visual elements contain finite coordinates', () => {
  const { blossoms, leaves, highlights } = createTestSpots();

  for (const spot of [...blossoms, ...leaves, ...highlights]) {
    assert.ok(Number.isFinite(spot.x));
    assert.ok(Number.isFinite(spot.y));
  }
});

test('Blossom colors belong to the configured palettes', () => {
  const { blossoms } = createTestSpots();

  const palette = [
    ...blossomConfig.colors.blossoms,
    ...blossomConfig.colors.shadows,
  ];

  for (const spot of blossoms) {
    assert.ok(belongsToPalette(spot.color, palette));
  }
});

test('Leaves have the configured elongated shape', () => {
  const { leaves } = createTestSpots();
  const config = blossomConfig.leaves;

  assert.ok(leaves.length > 0);

  for (const leaf of leaves) {
    const aspectRatio = leaf.width / leaf.height;

    assert.ok(
      isWithinRange(
        aspectRatio,
        config.minAspectRatio,
        config.maxAspectRatio
      )
    );

    assert.ok(
      isWithinRange(leaf.height, config.minSize, config.maxSize)
    );
  }
});

test('Highlights have circular geometry', () => {
  const { highlights } = createTestSpots();
  const config = blossomConfig.highlights;

  assert.ok(highlights.length > 0);

  for (const spot of highlights) {
    assert.equal(spot.width, spot.height);
    assert.equal(spot.rotation, 0);

    assert.ok(
      isWithinRange(spot.width, config.minSize, config.maxSize)
    );
  }
});

test('Blossom spot generation is deterministic', () => {
  assert.deepEqual(createTestSpots(), createTestSpots());
});

test('Blossom spot generation preserves the original cluster', () => {
  const cluster = createTestCluster();
  const original = JSON.stringify(cluster);

  generateClusterSpots(
    cluster,
    createSeededRandom(blossomConfig.seed)
  );

  assert.equal(JSON.stringify(cluster), original);
});
