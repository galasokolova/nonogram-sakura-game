import { CELL } from '../config/constants.js';

/**
 * Check whether the user board matches the puzzle solution.
 */
export function checkWin(level, userBoard) {
  for (let r = 0; r < level.rows; r++) {
    for (let c = 0; c < level.cols; c++) {
      const expected = level.solution[r][c];
      const actual =
        userBoard[r][c] === CELL.FILLED ? CELL.FILLED : CELL.EMPTY;

      if (expected !== actual) {
        return false;
      }
    }
  }

  return true;
}
