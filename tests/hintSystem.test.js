import test from 'node:test';
import assert from 'node:assert/strict';

import {
  MAX_HINTS,
  findIncorrectCells,
  getHint,
} from '../src/model/hintSystem.js';

import { CELL } from '../src/config/constants.js';

const level = {
  rows: 2,
  cols: 2,
  solution: [
    [CELL.FILLED, CELL.EMPTY],
    [CELL.EMPTY, CELL.FILLED],
  ],
};

test('Each puzzle has a limit of 10 hints', () => {
  assert.equal(MAX_HINTS, 10);
});

test('Missing filled cells are detected', () => {
  const board = [
    [CELL.EMPTY, CELL.EMPTY],
    [CELL.EMPTY, CELL.FILLED],
  ];

  assert.deepEqual(findIncorrectCells(level, board), [
    {
      row: 0,
      col: 0,
      value: CELL.FILLED,
    },
  ]);
});

test('Incorrectly filled cells are replaced with crosses', () => {
  const board = [
    [CELL.FILLED, CELL.FILLED],
    [CELL.EMPTY, CELL.FILLED],
  ];

  assert.deepEqual(getHint(level, board), {
    row: 0,
    col: 1,
    value: CELL.MANUAL_CROSS,
  });
});

test('Correct empty cells and crosses do not require hints', () => {
  const board = [
    [CELL.FILLED, CELL.MANUAL_CROSS],
    [CELL.AUTO_CROSS, CELL.FILLED],
  ];

  assert.deepEqual(findIncorrectCells(level, board), []);
  assert.equal(getHint(level, board), null);
});

test('A random hint always selects an incorrect cell', () => {
  const board = [
    [CELL.EMPTY, CELL.FILLED],
    [CELL.EMPTY, CELL.FILLED],
  ];

  const candidates = findIncorrectCells(level, board);
  const hint = getHint(level, board);

  assert.equal(candidates.length, 2);

  assert.ok(
    candidates.some(
      (cell) =>
        cell.row === hint.row &&
        cell.col === hint.col &&
        cell.value === hint.value
    )
  );
});

test('Generating a hint does not modify the board or solution', () => {
  const board = [
    [CELL.EMPTY, CELL.FILLED],
    [CELL.DOT, CELL.MANUAL_CROSS],
  ];

  const originalBoard = structuredClone(board);
  const originalSolution = structuredClone(level.solution);

  getHint(level, board);

  assert.deepEqual(board, originalBoard);
  assert.deepEqual(level.solution, originalSolution);
});
