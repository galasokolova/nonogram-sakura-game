import test from 'node:test';
import assert from 'node:assert/strict';

import {
  UNKNOWN,
  isPatternCompatible,
  resolveLine,
  propagateConstraints,
  isBoardResolved,
} from '../scripts/nonogram/constraintPropagation.js';

import {
  generateLinePatterns,
} from '../scripts/nonogram/linePatterns.js';

test('Checks pattern compatibility with known cells', () => {
  const line = [0, UNKNOWN, UNKNOWN, UNKNOWN, UNKNOWN];

  assert.equal(
    isPatternCompatible([1, 1, 1, 0, 0], line),
    false
  );

  assert.equal(
    isPatternCompatible([0, 1, 1, 1, 0], line),
    true
  );
});

test('Resolves cells shared by all patterns', () => {
  const line = Array(5).fill(UNKNOWN);
  const patterns = generateLinePatterns(5, [3]);

  assert.deepEqual(
    resolveLine(line, patterns),
    [UNKNOWN, UNKNOWN, 1, UNKNOWN, UNKNOWN]
  );
});

test('Uses known cells to eliminate incompatible patterns', () => {
  const line = [0, UNKNOWN, UNKNOWN, UNKNOWN, UNKNOWN];
  const patterns = generateLinePatterns(5, [3]);

  assert.deepEqual(
    resolveLine(line, patterns),
    [0, UNKNOWN, 1, 1, UNKNOWN]
  );
});

test('Detects contradictory line constraints', () => {
  const patterns = generateLinePatterns(3, [3]);

  assert.equal(
    resolveLine([0, UNKNOWN, UNKNOWN], patterns),
    null
  );
});

test('Solves a puzzle through constraint propagation', () => {
  const board = Array.from(
    { length: 5 },
    () => Array(5).fill(UNKNOWN)
  );

  const rowHints = [[3], [3], [5], [3], [3]];
  const colHints = [[1], [5], [5], [5], [1]];

  const rowPatterns = rowHints.map(
    (hints) => generateLinePatterns(5, hints)
  );

  const colPatterns = colHints.map(
    (hints) => generateLinePatterns(5, hints)
  );

  const result = propagateConstraints(
    board,
    rowPatterns,
    colPatterns
  );

  assert.deepEqual(result, [
    [0, 1, 1, 1, 0],
    [0, 1, 1, 1, 0],
    [1, 1, 1, 1, 1],
    [0, 1, 1, 1, 0],
    [0, 1, 1, 1, 0],
  ]);

  assert.equal(isBoardResolved(result), true);

  // The original board must remain unchanged.
  assert.equal(board[0][0], UNKNOWN);
  assert.equal(board[2][2], UNKNOWN);
});

test('Stops when no further cells can be resolved', () => {
  const board = [
    [UNKNOWN, UNKNOWN],
    [UNKNOWN, UNKNOWN],
  ];

  const patterns = [
    generateLinePatterns(2, [1]),
    generateLinePatterns(2, [1]),
  ];

  const result = propagateConstraints(
    board,
    patterns,
    patterns
  );

  assert.deepEqual(result, board);
  assert.equal(isBoardResolved(result), false);
});

test('Detects contradictions between rows and columns', () => {
  const board = [[UNKNOWN]];

  const rowPatterns = [
    generateLinePatterns(1, [1]),
  ];

  const colPatterns = [
    generateLinePatterns(1, [0]),
  ];

  assert.equal(
    propagateConstraints(
      board,
      rowPatterns,
      colPatterns
    ),
    null
  );
});
