
import test from 'node:test';
import assert from 'node:assert/strict';

import { Branch } from '../src/nature/sakura/Branch.js';
import { sakuraConfig } from '../src/nature/sakura/sakuraConfig.js';
import { generateTreeGeometry } from '../src/nature/sakura/treeGeometry.js';

import {
  createSnowSample,
  generateBranchSnow,
  generateTreeSnow,
} from '../src/nature/sakura/snowGeometry.js';

const EPSILON = 1e-10;

function createMockP5(
  width = 1200,
  height = 800,
  noiseValue = 0.5
) {
  return {
    width,
    height,
    noise: () => noiseValue,
  };
}

function createBranch(overrides = {}) {
  return new Branch({
    id: 'test-branch',
    start: { x: 0.1, y: 0.3 },
    control1: { x: 0.3, y: 0.3 },
    control2: { x: 0.5, y: 0.3 },
    end: { x: 0.7, y: 0.3 },
    startWidth: 0.02,
    endWidth: 0.01,
    ...overrides,
  });
}

test('Horizontal branches generate snow samples', () => {
  const sample = createSnowSample(
    createMockP5(),
    createBranch(),
    0.5,
    0
  );

  assert.ok(sample);
  assert.ok(sample.thickness > 0);
});

test('Snow is positioned above the branch center', () => {
  const p = createMockP5();
  const branch = createBranch();

  const sample = createSnowSample(
    p, branch, 0.5, 0
  );

  const centerY = branch.getPoint(0.5).y * p.height;

  assert.ok(sample.lower.y < centerY);
  assert.ok(sample.upper.y < sample.lower.y);
});

test('Left-facing branches receive snow on top', () => {
  const branch = createBranch({
    start: { x: 0.7, y: 0.3 },
    control1: { x: 0.5, y: 0.3 },
    control2: { x: 0.3, y: 0.3 },
    end: { x: 0.1, y: 0.3 },
  });

  const sample = createSnowSample(
    createMockP5(), branch, 0.5, 0
  );

  assert.ok(sample.upper.y < sample.lower.y);
});

test('Vertical branches generate no snow samples', () => {
  const branch = createBranch({
    start: { x: 0.3, y: 0.1 },
    control1: { x: 0.3, y: 0.3 },
    control2: { x: 0.3, y: 0.5 },
    end: { x: 0.3, y: 0.7 },
  });

  assert.equal(
    createSnowSample(createMockP5(), branch, 0.5, 0),
    null
  );
});

test('Very thin branches generate no snow patches', () => {
  const width = sakuraConfig.snow.minBranchWidth / 2;

  const branch = createBranch({
    startWidth: width,
    endWidth: width,
  });

  assert.deepEqual(
    generateBranchSnow(createMockP5(), branch, 0),
    []
  );
});

test('Noise influences snow thickness', () => {
  const branch = createBranch();

  const thin = createSnowSample(
    createMockP5(1200, 800, 0),
    branch, 0.5, 0
  );

  const thick = createSnowSample(
    createMockP5(1200, 800, 1),
    branch, 0.5, 0
  );

  assert.ok(thick.thickness > thin.thickness);
});

test('Horizontal branches generate one continuous patch', () => {
  const patches = generateBranchSnow(
    createMockP5(),
    createBranch(),
    0
  );

  assert.equal(patches.length, 1);
});

test('Steep sections separate snow patches', () => {
  const branch = createBranch({
    start: { x: 0.1, y: 0.8 },
    control1: { x: 0.5, y: 0.8 },
    control2: { x: 0.1, y: 0.2 },
    end: { x: 0.5, y: 0.2 },
  });

  const patches = generateBranchSnow(
    createMockP5(), branch, 0
  );

  assert.equal(patches.length, 2);
});

test('Continuous patches preserve the sample count', () => {
  const [patch] = generateBranchSnow(
    createMockP5(),
    createBranch(),
    0
  );

  assert.equal(
    patch.upper.length,
    sakuraConfig.snow.samples + 1
  );

  assert.equal(
    patch.lower.length,
    patch.upper.length
  );
});

test('Complete tree generates snow patches', () => {
  const patches = generateTreeSnow(
    createMockP5(),
    generateTreeGeometry()
  );

  assert.ok(patches.length > 0);
});

test('Snow patches contain valid boundaries', () => {
  const patches = generateTreeSnow(
    createMockP5(),
    generateTreeGeometry()
  );

  assert.ok(patches.length > 0);

  for (const patch of patches) {
    assert.ok(patch.upper.length >= 2);

    assert.equal(
      patch.upper.length,
      patch.lower.length
    );

    for (const point of [
      ...patch.upper,
      ...patch.lower,
    ]) {
      assert.ok(Number.isFinite(point.x));
      assert.ok(Number.isFinite(point.y));
    }
  }
});

test('Snow geometry is deterministic', () => {
  const p = {
    ...createMockP5(),
    noise: (x) => (Math.sin(x) + 1) / 2,
  };

  const branches = generateTreeGeometry();

  assert.deepEqual(
    generateTreeSnow(p, branches),
    generateTreeSnow(p, branches)
  );
});

test('Snow generation preserves branch geometry', () => {
  const branches = generateTreeGeometry();
  const original = JSON.stringify(branches);

  generateTreeSnow(createMockP5(), branches);

  assert.equal(
    JSON.stringify(branches),
    original
  );
});

test('Snow thickness scales with canvas dimensions', () => {
  const branch = createBranch();

  const small = createSnowSample(
    createMockP5(600, 400),
    branch, 0.5, 0
  );

  const large = createSnowSample(
    createMockP5(1200, 800),
    branch, 0.5, 0
  );

  assert.ok(
    Math.abs(
      large.thickness - small.thickness * 2
    ) < EPSILON
  );
});

test('Empty branch collections generate no snow', () => {
  assert.deepEqual(
    generateTreeSnow(createMockP5(), []),
    []
  );
});
