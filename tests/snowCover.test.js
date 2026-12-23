
import test from 'node:test';
import assert from 'node:assert/strict';

import { Branch } from '../src/nature/sakura/Branch.js';
import { sakuraConfig } from '../src/nature/sakura/sakuraConfig.js';

import {
  getScreenTangent,
  getUpperNormal,
  getSnowAccumulation,
  getBranchWidth,
  getSnowThickness,
} from '../src/nature/sakura/snowCover.js';

const EPSILON = 1e-10;

function createBranch() {
  return new Branch({
    id: 'test-branch',
    start: { x: 0, y: 0 },
    control1: { x: 0.25, y: 0.25 },
    control2: { x: 0.75, y: 0.75 },
    end: { x: 1, y: 1 },
    startWidth: 0.02,
    endWidth: 0.01,
  });
}

test('Screen tangent has unit length', () => {
  const branch = createBranch();

  const tangent = getScreenTangent(
    branch, 0.5, 1200, 800
  );

  const length = Math.hypot(
    tangent.x, tangent.y
  );

  assert.ok(Math.abs(length - 1) < EPSILON);
});

test('Screen tangent accounts for canvas proportions', () => {
  const branch = createBranch();

  const tangent = getScreenTangent(
    branch, 0.5, 1200, 800
  );

  assert.ok(
    Math.abs(tangent.x / tangent.y - 1.5) < EPSILON
  );
});

test('Upper normal points upward for right-facing branches', () => {
  const normal = getUpperNormal({ x: 1, y: 0 });

  assert.ok(Math.abs(normal.x) < EPSILON);
  assert.equal(normal.y, -1);
});

test('Upper normal points upward for left-facing branches', () => {
  const normal = getUpperNormal({ x: -1, y: 0 });

  assert.ok(Math.abs(normal.x) < EPSILON);
  assert.equal(normal.y, -1);
});

test('Upper normal is perpendicular to the tangent', () => {
  const tangent = { x: 0.6, y: 0.8 };
  const normal = getUpperNormal(tangent);

  const dotProduct =
    tangent.x * normal.x +
    tangent.y * normal.y;

  assert.ok(Math.abs(dotProduct) < EPSILON);
  assert.ok(normal.y <= 0);
});

test('Horizontal branches receive maximum accumulation', () => {
  assert.equal(
    getSnowAccumulation({ x: 1, y: 0 }),
    1
  );
});

test('Vertical branches receive no accumulation', () => {
  assert.equal(
    getSnowAccumulation({ x: 0, y: 1 }),
    0
  );
});

test('Accumulation decreases with branch inclination', () => {
  const horizontal = getSnowAccumulation({
    x: 1,
    y: 0,
  });

  const inclined = getSnowAccumulation({
    x: Math.SQRT1_2,
    y: Math.SQRT1_2,
  });

  assert.ok(horizontal > inclined);
  assert.ok(inclined > 0);
});

test('Accumulation is independent of growth direction', () => {
  const right = getSnowAccumulation({
    x: 0.6,
    y: 0.8,
  });

  const left = getSnowAccumulation({
    x: -0.6,
    y: -0.8,
  });

  assert.equal(right, left);
});

test('Branch width preserves the starting width', () => {
  const branch = createBranch();

  assert.equal(
    getBranchWidth(branch, 0),
    branch.startWidth
  );
});

test('Branch width preserves the ending width', () => {
  const branch = createBranch();

  assert.equal(
    getBranchWidth(branch, 1),
    branch.endWidth
  );
});

test('Branch width is interpolated correctly', () => {
  const branch = createBranch();

  assert.ok(
    Math.abs(
      getBranchWidth(branch, 0.5) - 0.015
    ) < EPSILON
  );
});

test('Very thin branches receive no snow', () => {
  const width =
    sakuraConfig.snow.minBranchWidth / 2;

  assert.equal(getSnowThickness(width, 1), 0);
});

test('Steep branches receive no snow', () => {
  const accumulation =
    sakuraConfig.snow.minAccumulation / 2;

  assert.equal(
    getSnowThickness(0.02, accumulation),
    0
  );
});

test('Snow thickness matches the configured ratio', () => {
  const width = 0.02;
  const accumulation = 0.75;

  const expected =
    width *
    sakuraConfig.snow.thicknessRatio *
    accumulation;

  assert.ok(
    Math.abs(
      getSnowThickness(width, accumulation) -
      expected
    ) < EPSILON
  );
});

test('Thicker branches accumulate more snow', () => {
  assert.ok(
    getSnowThickness(0.02, 1) >
    getSnowThickness(0.01, 1)
  );
});

test('Zero-length tangent is handled safely', () => {
  const branch = new Branch({
    id: 'zero-length',
    start: { x: 0.5, y: 0.5 },
    control1: { x: 0.5, y: 0.5 },
    control2: { x: 0.5, y: 0.5 },
    end: { x: 0.5, y: 0.5 },
    startWidth: 0.02,
    endWidth: 0.01,
  });

  const tangent = getScreenTangent(
    branch, 0.5, 1200, 800
  );

  assert.deepEqual(tangent, { x: 0, y: 0 });
  assert.equal(getSnowAccumulation(tangent), 0);
});
