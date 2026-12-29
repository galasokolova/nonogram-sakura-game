import { CELL } from '../../src/config/constants.js';

import { generateLinePatterns } from './linePatterns.js';

import {
  UNKNOWN,
  propagateConstraints,
  isBoardResolved,
} from './constraintPropagation.js';

/**
 * Create a board containing only unknown cells.
 */
function createUnknownBoard(rows, cols) {
  return Array.from(
    { length: rows },
    () => Array(cols).fill(UNKNOWN)
  );
}

/**
 * Find the first unresolved cell.
 */
function findUnknownCell(board) {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      if (board[r][c] === UNKNOWN) {
        return { row: r, col: c };
      }
    }
  }

  return null;
}

/**
 * Find nonogram solutions up to the specified limit.
 *
 * @param {object} level - Puzzle dimensions and hints.
 * @param {number} maxSolutions - Maximum solutions to find.
 * @returns {number[][][]} Found solutions.
 */
export function solveNonogram(level, maxSolutions = 2) {
  if (
    !Number.isInteger(maxSolutions) ||
    maxSolutions < 1
  ) {
    throw new RangeError(
      'Maximum solutions must be a positive integer.'
    );
  }

  const { rows, cols, rowHints, colHints } = level;

  const rowPatterns = rowHints.map(
    (hints) => generateLinePatterns(cols, hints)
  );

  const colPatterns = colHints.map(
    (hints) => generateLinePatterns(rows, hints)
  );

  const solutions = [];

  function search(board) {
    if (solutions.length >= maxSolutions) {
      return;
    }

    const resolved = propagateConstraints(
      board,
      rowPatterns,
      colPatterns
    );

    if (resolved === null) {
      return;
    }

    if (isBoardResolved(resolved)) {
      solutions.push(resolved);
      return;
    }

    const { row, col } = findUnknownCell(resolved);

    for (const value of [CELL.EMPTY, CELL.FILLED]) {
      const nextBoard = resolved.map(
        (line) => [...line]
      );

      nextBoard[row][col] = value;

      search(nextBoard);

      if (solutions.length >= maxSolutions) {
        return;
      }
    }
  }

  search(createUnknownBoard(rows, cols));

  return solutions;
}

/**
 * Check whether a nonogram has exactly one solution.
 */
export function hasUniqueSolution(level) {
  return solveNonogram(level, 2).length === 1;
}
