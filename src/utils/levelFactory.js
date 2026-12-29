import { CELL } from '../config/constants.js';
import { getColumns, getHintFromLine } from './hintCalc.js';

/**
 * Create a validated nonogram level from a solution matrix.
 *
 * @param {number[][]} solution - Puzzle solution matrix.
 * @returns {object} Complete nonogram level.
 */
export function createLevel(solution) {
  if (
    !Array.isArray(solution) ||
    solution.length === 0 ||
    !Array.isArray(solution[0]) ||
    solution[0].length === 0
  ) {
    throw new Error('Solution must be a non-empty matrix.');
  }

  const rows = solution.length;
  const cols = solution[0].length;

  for (const row of solution) {
    if (!Array.isArray(row) || row.length !== cols) {
      throw new Error('All solution rows must have the same length.');
    }

    for (const cell of row) {
      if (cell !== CELL.EMPTY && cell !== CELL.FILLED) {
        throw new Error('Invalid cell value in solution matrix.');
      }
    }
  }

  const rowHints = solution.map(getHintFromLine);

  const colHints = getColumns(solution).map(getHintFromLine);

  return {
    rows,
    cols,
    solution,
    rowHints,
    colHints,
  };
}
