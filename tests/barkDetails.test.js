
import test from 'node:test';
import assert from 'node:assert/strict';

import { Branch } from '../src/nature/sakura/Branch.js';
import {
  generateBarkDetails,
  generateTreeBarkDetails,
} from '../src/nature/sakura/barkDetails.js';
import { createSeededRandom } from '../src/nature/sakura/seededRandom.js';
import { generateTreeGeometry } from '../src/nature/sakura/treeGeometry.js';
import { sakuraConfig } from '../src/nature/sakura/sakuraConfig.js';

/**
 * Create a predictable branch for unit testing.
 */
function createTestBranch(overrides = {}) {
  return new Branch({
    id: 'test-branch',
    start: { x: 0.1, y: 0.2 },
    control1: { x: 0.2, y: 0.15 },
    control2: { x: 0.4, y: 0.1 },
    end: { x: 0.6, y: 0.1 },
    startWidth: 0.02,
    endWidth: 0.01,
    ...overrides,
  });
}

test('Thick branches generate bark details', () => {
  const branch = createTestBranch();
  const random = createSeededRandom(42);

  const details = generateBarkDetails(branch, random);

  assert.ok(details.length > 0);
});

test('Thin branches do not generate bark details', () => {
  const branch = createTestBranch({
    startWidth: sakuraConfig.barkDetails.minBranchWidth / 2,
    endWidth: sakuraConfig.barkDetails.minBranchWidth / 4,
  });

  const details = generateBarkDetails(
    branch,
    createSeededRandom(42)
  );

  assert.deepEqual(details, []);
});

test('Zero-length branches do not generate bark details', () => {
  const point = { x: 0.2, y: 0.2 };

  const branch = createTestBranch({
    start: point,
    control1: point,
    control2: point,
    end: point,
  });

  const details = generateBarkDetails(
    branch,
    createSeededRandom(42)
  );

  assert.deepEqual(details, []);
});

test('Bark detail count matches the configured density', () => {
  const branch = createTestBranch();

  const length = Math.hypot(
    branch.end.x - branch.start.x,
    branch.end.y - branch.start.y
  );

  const expected = Math.round(
    length * sakuraConfig.barkDetails.density
  );

  const details = generateBarkDetails(
    branch,
    createSeededRandom(42)
  );

  assert.equal(details.length, expected);
});

test('Identical seeds produce identical bark details', () => {
  const branch = createTestBranch();

  const first = generateBarkDetails(
    branch,
    createSeededRandom(42)
  );

  const second = generateBarkDetails(
    branch,
    createSeededRandom(42)
  );

  assert.deepEqual(first, second);
});

test('Different seeds produce different bark details', () => {
  const branch = createTestBranch();

  const first = generateBarkDetails(
    branch,
    createSeededRandom(42)
  );

  const second = generateBarkDetails(
    branch,
    createSeededRandom(43)
  );

  assert.notDeepEqual(first, second);
});

test('Bark details have positive dimensions', () => {
  const details = generateBarkDetails(
    createTestBranch(),
    createSeededRandom(42)
  );

  assert.ok(details.length > 0);

  for (const detail of details) {
    assert.ok(detail.width > 0);
    assert.ok(detail.height > 0);
  }
});

test('Bark details contain finite numerical values', () => {
  const details = generateBarkDetails(
    createTestBranch(),
    createSeededRandom(42)
  );

  assert.ok(details.length > 0);

  for (const detail of details) {
    const values = [
      detail.x,
      detail.y,
      detail.width,
      detail.height,
      detail.tangent.x,
      detail.tangent.y,
      detail.offset,
      detail.rotationOffset,
    ];

    for (const value of values) {
      assert.ok(Number.isFinite(value));
    }
  }
});

test('Bark detail aspect ratios remain within configured limits', () => {
  const config = sakuraConfig.barkDetails;

  const details = generateBarkDetails(
    createTestBranch(),
    createSeededRandom(42)
  );

  const tolerance = 1e-10;

  assert.ok(details.length > 0);

  for (const detail of details) {
    const ratio = detail.width / detail.height;

    assert.ok(ratio >= config.minAspectRatio - tolerance);
    assert.ok(ratio <= config.maxAspectRatio + tolerance);
  }
});

test('Bark detail colors match the configured palette', () => {
  const colors = sakuraConfig.barkDetails.colors;

  const details = generateBarkDetails(
    createTestBranch(),
    createSeededRandom(42)
  );

  assert.ok(details.length > 0);

  for (const detail of details) {
    const validColor = colors.some((color) =>
      color.every(
        (channel, index) => channel === detail.color[index]
      )
    );

    assert.equal(validColor, true);
    assert.equal(detail.color.length, 3);
  }
});

test('Bark detail generation preserves branch geometry', () => {
  const branch = createTestBranch();
  const original = createTestBranch();

  generateBarkDetails(
    branch,
    createSeededRandom(42)
  );

  assert.deepEqual(branch, original);
});

test('Complete tree bark detail generation is deterministic', () => {
  const branches = generateTreeGeometry();

  const first = generateTreeBarkDetails(branches);
  const second = generateTreeBarkDetails(branches);

  assert.ok(first.length > 0);
  assert.deepEqual(first, second);
});
