import { CELL } from '../config/constants.js';

export const MAX_HINTS = 10;

/**
 * Find cells that do not match the correct solution.
 */
export function findIncorrectCells(level, userBoard) {
  const incorrectCells = [];

  for (let row = 0; row < level.rows; row++) {
    for (let col = 0; col < level.cols; col++) {
      const shouldBeFilled =
        level.solution[row][col] === CELL.FILLED;

      const isFilled =
        userBoard[row][col] === CELL.FILLED;

      if (shouldBeFilled !== isFilled) {
        incorrectCells.push({
          row,
          col,
          value: shouldBeFilled
            ? CELL.FILLED
            : CELL.MANUAL_CROSS,
        });
      }
    }
  }

  return incorrectCells;
}

/**
 * Select a random incorrect cell.
 */
export function getHint(level, userBoard) {
  const incorrectCells = findIncorrectCells(
    level,
    userBoard
  );

  if (incorrectCells.length === 0) {
    return null;
  }

  const index = Math.floor(
    Math.random() * incorrectCells.length
  );

  return incorrectCells[index];
}
