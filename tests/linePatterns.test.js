import test from 'node:test';
import assert from 'node:assert/strict';

import {
  generateLinePatterns,
} from '../scripts/nonogram/linePatterns.js';

test('Generates all valid patterns for multiple groups', () => {
  assert.deepEqual(generateLinePatterns(5, [2, 1]), [
    [1, 1, 0, 1, 0],
    [1, 1, 0, 0, 1],
    [0, 1, 1, 0, 1],
  ]);
});

test('Generates all positions for a single group', () => {
  assert.deepEqual(generateLinePatterns(4, [2]), [
    [1, 1, 0, 0],
    [0, 1, 1, 0],
    [0, 0, 1, 1],
  ]);
});

test('Supports a completely filled line', () => {
  assert.deepEqual(generateLinePatterns(5, [5]), [
    [1, 1, 1, 1, 1],
  ]);
});

test('Supports an empty line', () => {
  assert.deepEqual(generateLinePatterns(5, [0]), [
    [0, 0, 0, 0, 0],
  ]);

  assert.deepEqual(generateLinePatterns(5, []), [
    [0, 0, 0, 0, 0],
  ]);
});

test('Returns no patterns when groups cannot fit', () => {
  assert.deepEqual(generateLinePatterns(5, [3, 3]), []);
  assert.deepEqual(generateLinePatterns(5, [3, 2]), []);
});

test('Rejects invalid line lengths', () => {
  assert.throws(
    () => generateLinePatterns(0, [1]),
    RangeError
  );

  assert.throws(
    () => generateLinePatterns(2.5, [1]),
    RangeError
  );
});

test('Rejects invalid hints', () => {
  assert.throws(
    () => generateLinePatterns(5, [2, -1]),
    RangeError
  );

  assert.throws(
    () => generateLinePatterns(5, [0, 2]),
    RangeError
  );

  assert.throws(
    () => generateLinePatterns(5, null),
    TypeError
  );
});

test('Returns independent pattern arrays', () => {
  const patterns = generateLinePatterns(4, [2]);

  patterns[0][0] = 0;

  assert.deepEqual(patterns[1], [0, 1, 1, 0]);
  assert.deepEqual(patterns[2], [0, 0, 1, 1]);
});
