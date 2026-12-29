import { CELL } from '../../src/config/constants.js';

/**
 * Generate all valid line patterns for the given hints.
 *
 * @param {number} length - Number of cells in the line.
 * @param {number[]} hints - Consecutive filled cell groups.
 * @returns {number[][]} Valid line patterns.
 */
export function generateLinePatterns(length, hints) {
  if (!Number.isInteger(length) || length < 1) {
    throw new RangeError('Line length must be a positive integer.');
  }

  if (!Array.isArray(hints)) {
    throw new TypeError('Hints must be an array.');
  }

  if (
    hints.length === 0 ||
    (hints.length === 1 && hints[0] === 0)
  ) {
    return [Array(length).fill(CELL.EMPTY)];
  }

  if (hints.some((hint) => !Number.isInteger(hint) || hint < 1)) {
    throw new RangeError('Hints must contain positive integers.');
  }

  const patterns = [];
  const line = Array(length).fill(CELL.EMPTY);

  function placeGroup(groupIndex, startPosition) {
    if (groupIndex === hints.length) {
      patterns.push([...line]);
      return;
    }

    const groupLength = hints[groupIndex];

    const remainingGroups = hints.slice(groupIndex);

    const requiredSpace =
      remainingGroups.reduce((sum, size) => sum + size, 0) +
      remainingGroups.length -
      1;

    const maxStart = length - requiredSpace;

    for (
      let position = startPosition;
      position <= maxStart;
      position++
    ) {
      line.fill(
        CELL.FILLED,
        position,
        position + groupLength
      );

      placeGroup(
        groupIndex + 1,
        position + groupLength + 1
      );

      line.fill(
        CELL.EMPTY,
        position,
        position + groupLength
      );
    }
  }

  placeGroup(0, 0);

  return patterns;
}
