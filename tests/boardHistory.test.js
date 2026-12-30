import test from 'node:test';
import assert from 'node:assert/strict';

import { BoardHistory } from '../src/model/boardHistory.js';
import { CELL } from '../src/config/constants.js';

function createBoard() {
  return [
    [CELL.EMPTY, CELL.EMPTY],
    [CELL.EMPTY, CELL.EMPTY],
  ];
}

test('New history has no undo or redo actions', () => {
  const history = new BoardHistory();

  assert.equal(history.canUndo, false);
  assert.equal(history.canRedo, false);
});

test('Undo restores the previous board state', () => {
  const history = new BoardHistory();
  const board = createBoard();

  history.beginAction(board);

  board[0][0] = CELL.FILLED;

  history.commitAction(board);

  assert.equal(history.undo(board), true);
  assert.deepEqual(board, createBoard());
  assert.equal(history.canRedo, true);
});

test('Redo restores an undone action', () => {
  const history = new BoardHistory();
  const board = createBoard();

  history.beginAction(board);

  board[0][0] = CELL.FILLED;

  history.commitAction(board);
  history.undo(board);

  assert.equal(history.redo(board), true);
  assert.equal(board[0][0], CELL.FILLED);
  assert.equal(history.canRedo, false);
});

test('Multiple cell changes are stored as one action', () => {
  const history = new BoardHistory();
  const board = createBoard();

  history.beginAction(board);

  board[0][0] = CELL.FILLED;
  board[0][1] = CELL.FILLED;
  board[1][0] = CELL.AUTO_CROSS;

  history.commitAction(board);
  history.undo(board);

  assert.deepEqual(board, createBoard());
  assert.equal(history.canUndo, false);
});

test('An unchanged board does not create a history entry', () => {
  const history = new BoardHistory();
  const board = createBoard();

  history.beginAction(board);

  assert.equal(history.commitAction(board), false);
  assert.equal(history.canUndo, false);
});

test('A new action clears redo history', () => {
  const history = new BoardHistory();
  const board = createBoard();

  history.beginAction(board);

  board[0][0] = CELL.FILLED;

  history.commitAction(board);
  history.undo(board);

  history.beginAction(board);

  board[1][1] = CELL.MANUAL_CROSS;

  history.commitAction(board);

  assert.equal(history.canRedo, false);
  assert.equal(history.canUndo, true);
});

test('History stores a maximum of 100 actions', () => {
  const history = new BoardHistory();
  const board = createBoard();

  for (let i = 0; i < 105; i++) {
    history.beginAction(board);

    board[0][0] =
      board[0][0] === CELL.EMPTY
        ? CELL.FILLED
        : CELL.EMPTY;

    history.commitAction(board);
  }

  let undoCount = 0;

  while (history.undo(board)) {
    undoCount++;
  }

  assert.equal(undoCount, 100);
});

test('Clear removes undo and redo history', () => {
  const history = new BoardHistory();
  const board = createBoard();

  history.beginAction(board);
  board[0][0] = CELL.FILLED;
  history.commitAction(board);

  history.beginAction(board);
  board[0][1] = CELL.FILLED;
  history.commitAction(board);

  history.undo(board);
  history.clear();

  assert.equal(history.canUndo, false);
  assert.equal(history.canRedo, false);
  assert.equal(history.undo(board), false);
  assert.equal(history.redo(board), false);
});
