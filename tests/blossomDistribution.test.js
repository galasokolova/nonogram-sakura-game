import test from 'node:test';
import assert from 'node:assert/strict';

import { Branch } from '../src/nature/sakura/Branch.js';

import { generateTreeGeometry } from '../src/nature/sakura/treeGeometry.js';

import { createSeededRandom } from '../src/nature/sakura/seededRandom.js';

import { blossomConfig } from '../src/nature/sakura/blossom/blossomConfig.js';

import {
  generateBranchClusters,
  generateTreeClusters,
} from '../src/nature/sakura/blossom/blossomDistribution.js';

function createTestBranch() {
  return new Branch({
    id: 'test-branch',

    start: { x: 0.1, y: 0.3 },
    control1: { x: 0.2, y: 0.25 },
    control2: { x: 0.3, y: 0.2 },
    end: { x: 0.4, y: 0.15 },

    startWidth: 0.002,
    endWidth: 0.001,
  });
}

test('Empty branch collections generate no blossom clusters', () => {
  assert.deepEqual(generateTreeClusters([]), []);
});

test('Zero-length branches generate no blossom clusters', () => {
  const branch = new Branch({
    id: 'zero-length',

    start: { x: 0.2, y: 0.2 },
    control1: { x: 0.2, y: 0.2 },
    control2: { x: 0.2, y: 0.2 },
    end: { x: 0.2, y: 0.2 },

    startWidth: 0.002,
    endWidth: 0.001,
  });

  const random = createSeededRandom(blossomConfig.seed);

  assert.deepEqual(
    generateBranchClusters(branch, random),
    []
  );
});

test('Thick branches generate no blossom clusters', () => {
  const branch = createTestBranch();

  branch.startWidth = 0.02;
  branch.endWidth = 0.01;

  const random = createSeededRandom(blossomConfig.seed);

  assert.deepEqual(
    generateBranchClusters(branch, random),
    []
  );
});

test('Suitable branches generate blossom clusters', () => {
  const branch = createTestBranch();
  const random = createSeededRandom(blossomConfig.seed);

  const clusters = generateBranchClusters(branch, random);

  assert.ok(clusters.length > 0);
});

test('Blossom cluster generation is deterministic', () => {
  const branches = generateTreeGeometry();

  assert.deepEqual(
    generateTreeClusters(branches),
    generateTreeClusters(branches)
  );
});

test('Blossom clusters contain finite coordinates', () => {
  const clusters = generateTreeClusters(generateTreeGeometry());

  assert.ok(clusters.length > 0);

  for (const cluster of clusters) {
    assert.ok(Number.isFinite(cluster.x));
    assert.ok(Number.isFinite(cluster.y));
  }
});

test('Blossom clusters have positive radii', () => {
  const clusters = generateTreeClusters(generateTreeGeometry());

  for (const cluster of clusters) {
    assert.ok(Number.isFinite(cluster.radius));
    assert.ok(cluster.radius > 0);
  }
});

test('Blossom clusters contain valid spot counts', () => {
  const clusters = generateTreeClusters(generateTreeGeometry());

  for (const cluster of clusters) {
    assert.ok(Number.isInteger(cluster.spotCount));
    assert.ok(cluster.spotCount > 0);
  }
});

test('Blossom clusters reference existing branches', () => {
  const branches = generateTreeGeometry();
  const clusters = generateTreeClusters(branches);

  const branchIds = new Set(
    branches.map((branch) => branch.id)
  );

  for (const cluster of clusters) {
    assert.ok(branchIds.has(cluster.branchId));
  }
});

test('Blossom generation preserves branch geometry', () => {
  const branches = generateTreeGeometry();
  const original = JSON.stringify(branches);

  generateTreeClusters(branches);

  assert.equal(JSON.stringify(branches), original);
});
