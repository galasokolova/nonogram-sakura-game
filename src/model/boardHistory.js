const MAX_HISTORY_SIZE = 100;

/**
 * Create an independent copy of the board.
 */
function cloneBoard(board) {
  return board.map((row) => [...row]);
}

/**
 * Restore a snapshot without replacing the board reference.
 */
function restoreBoard(board, snapshot) {
  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      board[row][col] = snapshot[row][col];
    }
  }
}

/**
 * Check whether two board states are identical.
 */
function boardsEqual(first, second) {
  return first.every((row, r) =>
    row.every((cell, c) => cell === second[r][c])
  );
}

/**
 * Manage undo and redo history for a puzzle.
 */
export class BoardHistory {
  #undoStack = [];
  #redoStack = [];
  #pendingSnapshot = null;

  get canUndo() {
    return this.#undoStack.length > 0;
  }

  get canRedo() {
    return this.#redoStack.length > 0;
  }

  /**
   * Capture the board before an action.
   */
  beginAction(board) {
    if (this.#pendingSnapshot !== null) return;

    this.#pendingSnapshot = cloneBoard(board);
  }

  /**
   * Save the action if the board has changed.
   */
  commitAction(board) {
    const snapshot = this.#pendingSnapshot;

    this.#pendingSnapshot = null;

    if (!snapshot || boardsEqual(snapshot, board)) {
      return false;
    }

    this.#undoStack.push(snapshot);

    if (this.#undoStack.length > MAX_HISTORY_SIZE) {
      this.#undoStack.shift();
    }

    this.#redoStack.length = 0;

    return true;
  }

  /**
   * Restore the previous board state.
   */
  undo(board) {
    this.commitAction(board);

    if (!this.canUndo) return false;

    this.#redoStack.push(cloneBoard(board));

    restoreBoard(board, this.#undoStack.pop());

    return true;
  }

  /**
   * Restore the next board state.
   */
  redo(board) {
    this.commitAction(board);

    if (!this.canRedo) return false;

    this.#undoStack.push(cloneBoard(board));

    restoreBoard(board, this.#redoStack.pop());

    return true;
  }

  /**
   * Remove all saved actions.
   */
  clear() {
    this.#undoStack.length = 0;
    this.#redoStack.length = 0;
    this.#pendingSnapshot = null;
  }
}
