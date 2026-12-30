import { drawGrid } from '../view/grid.js';
import { drawHints } from '../view/hints.js';
import { drawUserBoard } from '../view/board.js';
import { createUserBoard } from '../model/userBoard.js';
import { BoardHistory } from '../model/boardHistory.js';
import {
  initCanvas,
  resizeCanvas,
  destroyCanvas,
  canvas,
  ctx,
} from '../view/canvas.js';import { setupInteraction } from './interaction.js';
import {
  setupToolbar,
  resetToolbar,
  updateHistoryButtons,
  updateHintButton,
} from '../view/toolbar.js';
import { clearHighlight } from '../view/highlight.js';
import {
  closeWinPopup,
  showWinPopup,
  showRevealPopup,
} from '../view/winPopup.js';
import { resetTool } from '../model/tools.js';
import { CELL } from '../config/constants.js';
import { calculateProgress } from '../utils/calculateProgress.js';
import { checkWin } from '../utils/checkWin.js';
import { getState, updateState } from '../model/state.js';
import { MAX_HINTS, getHint } from '../model/hintSystem.js';
import { refreshCrosses } from '../utils/autofill.js';

const boardHistory = new BoardHistory();

let currentLevel = null;
let userBoard = null;
let hasWon = false;
let remainingHints = MAX_HINTS;

let cleanupInteraction = null;
let cleanupToolbar = null;

/**
 * Synchronize puzzle progress with the application state.
 */
function syncPuzzleState() {
  const progress =
    currentLevel && userBoard
      ? calculateProgress(currentLevel, userBoard)
      : 0;

  const completed =
    currentLevel && userBoard
      ? checkWin(currentLevel, userBoard)
      : false;

  const previous = getState().puzzle;

  if (
    previous.progress === progress &&
    previous.completed === completed
  ) {
    return;
  }

  updateState('puzzle', {
    progress,
    completed,
  });
}

/**
 * Render the current puzzle.
 */
function renderBoard() {
  resizeCanvas(currentLevel);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawGrid(currentLevel);
  drawHints(currentLevel, userBoard);
  drawUserBoard(currentLevel, userBoard);
}

/**
 * Update the availability of history controls.
 */
function syncHistoryControls() {
  updateHistoryButtons(
    boardHistory.canUndo,
    boardHistory.canRedo
  );
}

/**
 * Synchronize the hint button with the current puzzle.
 */
function syncHintControls() {
  const completed =
    currentLevel && userBoard
      ? checkWin(currentLevel, userBoard)
      : false;

  updateHintButton(remainingHints, completed);
}

/**
 * Check whether the puzzle has been completed.
 */
function checkVictory() {
  if (!currentLevel || !userBoard) return;

  const completed = checkWin(currentLevel, userBoard);

  if (completed && !hasWon) {
    hasWon = true;
    showWinPopup(currentLevel, userBoard);
  } else if (!completed && hasWon) {
    hasWon = false;
    closeWinPopup();
  }
}

/**
 * Capture the board before a player action.
 */
function beginBoardAction() {
  if (!userBoard) return;

  boardHistory.beginAction(userBoard);
}

/**
 * Finalize a player action.
 */
function commitBoardAction() {
  if (!userBoard) return;

  boardHistory.commitAction(userBoard);

  syncPuzzleState();
  syncHistoryControls();
  syncHintControls();
  checkVictory();
}

/**
 * Initialize interaction handlers for the current board.
 */
function bindInteraction() {
  cleanupInteraction = setupInteraction(
    currentLevel,
    userBoard,
    {
      onBoardChange: syncPuzzleState,
      onActionStart: beginBoardAction,
      onActionEnd: commitBoardAction,
    }
  );
}

/**
 * Refresh the game after restoring a history snapshot.
 */
function refreshAfterHistoryChange() {
  clearHighlight();
  renderBoard();
  syncPuzzleState();
  syncHistoryControls();
  syncHintControls();
  checkVictory();
}

/**
 * Undo the most recent board action.
 */
export function undoBoard() {
  if (!currentLevel || !userBoard) return;

  if (boardHistory.undo(userBoard)) {
    refreshAfterHistoryChange();
  }
}

/**
 * Restore the most recently undone action.
 */
export function redoBoard() {
  if (!currentLevel || !userBoard) return;

  if (boardHistory.redo(userBoard)) {
    refreshAfterHistoryChange();
  }
}

/**
 * Reveal the correct puzzle solution.
 */
export function revealPicture() {
  if (!currentLevel || !userBoard) return;

  showRevealPopup(currentLevel);
}

/**
 * Correct one incorrect cell and consume a hint.
 */
export function applyHint() {
  if (!currentLevel || !userBoard) return;
  if (remainingHints <= 0) return;

  const hint = getHint(currentLevel, userBoard);

  if (!hint) return;

  boardHistory.beginAction(userBoard);

  userBoard[hint.row][hint.col] = hint.value;

  refreshCrosses(currentLevel, userBoard);

  remainingHints--;

  boardHistory.commitAction(userBoard);

  refreshAfterHistoryChange();
}

/**
 * Initialize a new game session.
 */
export function initGame(level) {
  destroyGame();

  initCanvas();

  currentLevel = level;
  userBoard = createUserBoard(level);

  remainingHints = MAX_HINTS;

  renderBoard();

  bindInteraction();

  cleanupToolbar = setupToolbar();

  syncPuzzleState();
  syncHistoryControls();
  syncHintControls();
}

/**
 * Reset the current puzzle.
 */
export function reloadBoard() {
  if (!currentLevel || !userBoard) return;

  cleanupInteraction?.();

  closeWinPopup();
  clearHighlight();
  resetToolbar();

  boardHistory.clear();
  hasWon = false;
  remainingHints = MAX_HINTS;

  for (const row of userBoard) {
    row.fill(CELL.EMPTY);
  }

  renderBoard();

  bindInteraction();

  syncPuzzleState();
  syncHistoryControls();
  syncHintControls();
}

/**
 * End the current game session and release its resources.
 */
export function destroyGame() {
  cleanupInteraction?.();
  cleanupToolbar?.();

  cleanupInteraction = null;
  cleanupToolbar = null;

  boardHistory.clear();
  hasWon = false;
  remainingHints = MAX_HINTS;

  closeWinPopup();
  clearHighlight();
  resetTool();
  destroyCanvas();

  currentLevel = null;
  userBoard = null;

  syncPuzzleState();
}
