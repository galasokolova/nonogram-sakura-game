import test from 'node:test';
import assert from 'node:assert/strict';

import {
  solveNonogram,
  hasUniqueSolution,
} from '../scripts/nonogram/nonogramSolver.js';

import {
  createLevel,
} from '../src/utils/levelFactory.js';

test('Finds a unique solution', () => {
  const level = createLevel([
    [0, 1, 0],
    [1, 1, 1],
    [0, 1, 0],
  ]);

  const solutions = solveNonogram(level);

  assert.equal(solutions.length, 1);
  assert.deepEqual(solutions[0], level.solution);
  assert.equal(hasUniqueSolution(level), true);
});

test('Detects multiple solutions', () => {
  const level = createLevel([
    [1, 0],
    [0, 1],
  ]);

  const solutions = solveNonogram(level);

  assert.equal(solutions.length, 2);

  assert.deepEqual(solutions, [
    [
      [0, 1],
      [1, 0],
    ],
    [
      [1, 0],
      [0, 1],
    ],
  ]);

  assert.equal(hasUniqueSolution(level), false);
});

test('Detects a puzzle without a solution', () => {
  const level = {
    rows: 1,
    cols: 1,
    rowHints: [[1]],
    colHints: [[0]],
  };

  assert.deepEqual(solveNonogram(level), []);
  assert.equal(hasUniqueSolution(level), false);
});

test('Stops at the requested solution limit', () => {
  const level = createLevel([
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]);

  assert.equal(solveNonogram(level, 1).length, 1);
  assert.equal(solveNonogram(level, 2).length, 2);
  assert.equal(solveNonogram(level, 10).length, 6);
});

test('Supports rectangular puzzles', () => {
  const level = createLevel([
    [1, 1, 1, 1, 1],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
  ]);

  assert.deepEqual(
    solveNonogram(level),
    [level.solution]
  );
});

test('Solves puzzles without accessing the original solution', () => {
  const level = {
    rows: 2,
    cols: 2,
    rowHints: [[2], [0]],
    colHints: [[1], [1]],
  };

  assert.deepEqual(solveNonogram(level), [
    [
      [1, 1],
      [0, 0],
    ],
  ]);
});

test('Rejects invalid solution limits', () => {
  const level = createLevel([[1]]);

  assert.throws(
    () => solveNonogram(level, 0),
    RangeError
  );

  assert.throws(
    () => solveNonogram(level, 1.5),
    RangeError
  );
});
