import { test } from 'node:test';
import assert from 'node:assert/strict';

import { calculateProgress } from '../src/utils/calculateProgress.js';
import { CELL } from '../src/config/constants.js';

const level = {
  rows: 2,
  cols: 2,
  solution: [
    [CELL.FILLED, CELL.EMPTY],
    [CELL.EMPTY, CELL.FILLED],
  ],
};

test('Empty board has zero progress', () => {
  const board = [
    [CELL.EMPTY, CELL.EMPTY],
    [CELL.EMPTY, CELL.EMPTY],
  ];

  assert.equal(calculateProgress(level, board), 0);
});

test('One correct cell gives 50 percent progress', () => {
  const board = [
    [CELL.FILLED, CELL.EMPTY],
    [CELL.EMPTY, CELL.EMPTY],
  ];

  assert.equal(calculateProgress(level, board), 0.5);
});

test('Incorrect cells reduce progress', () => {
  const board = [
    [CELL.FILLED, CELL.FILLED],
    [CELL.EMPTY, CELL.FILLED],
  ];

  assert.equal(calculateProgress(level, board), 0.5);
});

test('Progress cannot be negative', () => {
  const board = [
    [CELL.EMPTY, CELL.FILLED],
    [CELL.FILLED, CELL.EMPTY],
  ];

  assert.equal(calculateProgress(level, board), 0);
});

test('Filling every cell does not solve the puzzle', () => {
  const board = [
    [CELL.FILLED, CELL.FILLED],
    [CELL.FILLED, CELL.FILLED],
  ];

  assert.equal(calculateProgress(level, board), 0);
});

test('Correct solution gives full progress', () => {
  const board = [
    [CELL.FILLED, CELL.EMPTY],
    [CELL.EMPTY, CELL.FILLED],
  ];

  assert.equal(calculateProgress(level, board), 1);
});

test('Crosses and dots do not reduce progress', () => {
  const board = [
    [CELL.FILLED, CELL.MANUAL_CROSS],
    [CELL.DOT, CELL.FILLED],
  ];

  assert.equal(calculateProgress(level, board), 1);
});

test('An empty solution is handled correctly', () => {
  const emptyLevel = {
    rows: 1,
    cols: 1,
    solution: [[CELL.EMPTY]],
  };

  assert.equal(calculateProgress(emptyLevel, [[CELL.EMPTY]]), 1);

  assert.equal(calculateProgress(emptyLevel, [[CELL.FILLED]]), 0);
});
