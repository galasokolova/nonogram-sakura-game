import { CELL } from '../config/constants.js';

/**
 * Calculate puzzle progress based on correctly
 * and incorrectly filled cells.
 *
 * @param {Object} level - Puzzle level definition.
 * @param {number[][]} userBoard - Current player board.
 * @returns {number} Progress between 0 and 1.
 */
export function calculateProgress(level, userBoard) {
  let requiredCells = 0;
  let correctCells = 0;
  let incorrectCells = 0;

  for (let row = 0; row < level.rows; row++) {
    for (let col = 0; col < level.cols; col++) {
      const expected = level.solution[row][col];
      const actual = userBoard[row][col];

      if (expected === CELL.FILLED) {
        requiredCells++;
      }

      if (actual === CELL.FILLED) {
        if (expected === CELL.FILLED) {
          correctCells++;
        } else {
          incorrectCells++;
        }
      }
    }
  }
  // Division by 0 protection
  if (requiredCells === 0) {
    return incorrectCells === 0 ? 1 : 0;
  }
  // protection against negative result
  return Math.max(0, (correctCells - incorrectCells) / requiredCells);
}
