import { CELL } from '../../src/config/constants.js';

export const UNKNOWN = -1;

/**
 * Check whether a pattern matches all known cells.
 */
export function isPatternCompatible(pattern, line) {
  return pattern.every(
    (cell, index) =>
      line[index] === UNKNOWN || line[index] === cell
  );
}

/**
 * Find cells shared by all compatible patterns.
 */
export function resolveLine(line, patterns) {
  const compatiblePatterns = patterns.filter(
    (pattern) => isPatternCompatible(pattern, line)
  );

  if (compatiblePatterns.length === 0) {
    return null;
  }

  return line.map((cell, index) => {
    if (cell !== UNKNOWN) {
      return cell;
    }

    const firstValue = compatiblePatterns[0][index];

    const allMatch = compatiblePatterns.every(
      (pattern) => pattern[index] === firstValue
    );

    return allMatch ? firstValue : UNKNOWN;
  });
}

/**
 * Propagate row and column constraints until no changes remain.
 *
 * Returns null if a contradiction is detected.
 */
export function propagateConstraints(
  board,
  rowPatterns,
  colPatterns
) {
  const result = board.map((row) => [...row]);

  const rows = result.length;
  const cols = result[0].length;

  let changed;

  do {
    changed = false;

    // Resolve rows
    for (let r = 0; r < rows; r++) {
      const resolved = resolveLine(
        result[r],
        rowPatterns[r]
      );

      if (resolved === null) {
        return null;
      }

      for (let c = 0; c < cols; c++) {
        if (result[r][c] !== resolved[c]) {
          result[r][c] = resolved[c];
          changed = true;
        }
      }
    }

    // Resolve columns
    for (let c = 0; c < cols; c++) {
      const column = result.map((row) => row[c]);

      const resolved = resolveLine(
        column,
        colPatterns[c]
      );

      if (resolved === null) {
        return null;
      }

      for (let r = 0; r < rows; r++) {
        if (result[r][c] !== resolved[r]) {
          result[r][c] = resolved[r];
          changed = true;
        }
      }
    }
  } while (changed);

  return result;
}

/**
 * Check whether every cell has been resolved.
 */
export function isBoardResolved(board) {
  return board.every((row) =>
    row.every(
      (cell) =>
        cell === CELL.EMPTY || cell === CELL.FILLED
    )
  );
}
