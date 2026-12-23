import test from 'node:test';
import assert from 'node:assert/strict';

import { Branch } from '../src/nature/sakura/Branch.js';

function createBranch() {
  return new Branch({
    id: 'test',
    start: { x: 0, y: 0 },
    control1: { x: 0, y: 1 },
    control2: { x: 1, y: 1 },
    end: { x: 1, y: 0 },
    startWidth: 0.04,
    endWidth: 0.004,
  });
}

test('Curve starts at the initial point', () => {
  const branch = createBranch();

  assert.deepEqual(branch.getPoint(0), {
    x: 0,
    y: 0,
  });
});

test('Curve ends at the final point', () => {
  const branch = createBranch();

  assert.deepEqual(branch.getPoint(1), {
    x: 1,
    y: 0,
  });
});

test('Cubic Bézier midpoint is calculated correctly', () => {
  const branch = createBranch();

  assert.deepEqual(branch.getPoint(0.5), {
    x: 0.5,
    y: 0.75,
  });
});

test('Calculated point is independent of branch geometry', () => {
  const branch = createBranch();

  const point = branch.getPoint(0);

  point.x = 100;

  assert.equal(branch.start.x, 0);
});

test('Repeated calculations produce identical points', () => {
  const branch = createBranch();

  assert.deepEqual(branch.getPoint(0.35), branch.getPoint(0.35));
});

test('Sampling returns segments plus one points', () => {
  const branch = createBranch();

  const points = branch.samplePoints(10);

  assert.equal(points.length, 11);
});

test('Sampling uses 32 segments by default', () => {
  const branch = createBranch();

  assert.equal(branch.samplePoints().length, 33);
});

test('Sampling preserves the curve endpoints', () => {
  const branch = createBranch();

  const points = branch.samplePoints(10);

  assert.deepEqual(points[0], branch.start);
  assert.deepEqual(points[points.length - 1], branch.end);
});

test('Sampling calculates intermediate points correctly', () => {
  const branch = createBranch();

  const points = branch.samplePoints(4);

  assert.deepEqual(points[2], {
    x: 0.5,
    y: 0.75,
  });
});

test('Sampling supports a single segment', () => {
  const branch = createBranch();

  assert.deepEqual(branch.samplePoints(1), [branch.start, branch.end]);
});

test('Sampling rejects invalid segment counts', () => {
  const branch = createBranch();

  for (const segments of [0, -1, 2.5, NaN, Infinity, '10']) {
    assert.throws(() => branch.samplePoints(segments), RangeError);
  }
});

test('Sampling produces independent point collections', () => {
  const branch = createBranch();

  const first = branch.samplePoints(4);
  const second = branch.samplePoints(4);

  first[0].x = 100;

  assert.equal(second[0].x, 0);
  assert.equal(branch.start.x, 0);
});
