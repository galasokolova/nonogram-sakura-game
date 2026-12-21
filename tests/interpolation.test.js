import test from 'node:test';
import assert from 'node:assert/strict';

import {
  lerpNumber,
  lerpColor,
  interpolateValues,
} from '../src/nature/seasons/interpolation.js';

// Numerical interpolation

test('Interpolation starts at the initial value', () => {
  assert.equal(lerpNumber(10, 20, 0), 10);
});

test('Interpolation ends at the target value', () => {
  assert.equal(lerpNumber(10, 20, 1), 20);
});

test('Numerical midpoint is calculated correctly', () => {
  assert.equal(lerpNumber(10, 20, 0.5), 15);
});

test('Decreasing values are interpolated correctly', () => {
  assert.equal(lerpNumber(20, 10, 0.25), 17.5);
});

test('Decimal values are interpolated within tolerance', () => {
  const result = lerpNumber(0.2, 0.7, 0.5);

  assert.ok(Math.abs(result - 0.45) < 1e-10);
});

// RGB interpolation

test('Color interpolation preserves the starting color', () => {
  assert.deepEqual(
    lerpColor([135, 175, 200], [85, 159, 210], 0),
    [135, 175, 200]
  );
});

test('Color interpolation preserves the target color', () => {
  assert.deepEqual(
    lerpColor([135, 175, 200], [85, 159, 210], 1),
    [85, 159, 210]
  );
});

test('RGB channels are interpolated independently', () => {
  assert.deepEqual(
    lerpColor([135, 175, 200], [85, 159, 210], 0.5),
    [110, 167, 205]
  );
});

test('Interpolated RGB channels are rounded', () => {
  assert.deepEqual(
    lerpColor([0, 0, 0], [255, 255, 255], 0.5),
    [128, 128, 128]
  );
});

test('Color interpolation does not modify input arrays', () => {
  const start = [135, 175, 200];
  const end = [85, 159, 210];

  lerpColor(start, end, 0.5);

  assert.deepEqual(start, [135, 175, 200]);
  assert.deepEqual(end, [85, 159, 210]);
});

// Recursive interpolation

test('Nested seasonal parameters are interpolated correctly', () => {
  const start = {
    sky: {
      topColor: [100, 150, 200],
    },
    mountain: {
      snow: {
        coverage: 0.4,
      },
    },
  };

  const end = {
    sky: {
      topColor: [200, 200, 240],
    },
    mountain: {
      snow: {
        coverage: 0,
      },
    },
  };

  assert.deepEqual(interpolateValues(start, end, 0.5), {
    sky: {
      topColor: [150, 175, 220],
    },
    mountain: {
      snow: {
        coverage: 0.2,
      },
    },
  });
});

test('Recursive interpolation creates independent objects', () => {
  const start = {
    sky: {
      color: [100, 150, 200],
    },
  };

  const end = {
    sky: {
      color: [200, 200, 240],
    },
  };

  const result = interpolateValues(start, end, 0.5);

  result.sky.color[0] = 0;

  assert.deepEqual(start.sky.color, [100, 150, 200]);
  assert.deepEqual(end.sky.color, [200, 200, 240]);
});
