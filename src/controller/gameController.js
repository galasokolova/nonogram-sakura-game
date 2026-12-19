import { drawGrid } from '../view/grid.js';
import { drawHints } from '../view/hints.js';
import { drawUserBoard } from '../view/board.js';
import { createUserBoard } from '../model/userBoard.js';
import { initCanvas, resizeCanvas, destroyCanvas } from '../view/canvas.js';
import { setupInteraction } from './interaction.js';
import { setupToolbar, resetToolbar } from '../view/toolbar.js';
import { clearHighlight } from '../view/highlight.js';
import { closeWinPopup } from '../view/winPopup.js';
import { resetTool } from '../model/tools.js';
import { CELL } from '../config/constants.js';

let currentLevel = null;
let userBoard = null;

let cleanupInteraction = null;
let cleanupToolbar = null;

/**
 * Render the current puzzle.
 */
function renderBoard() {
  resizeCanvas(currentLevel);
  drawGrid(currentLevel);
  drawHints(currentLevel, userBoard);
  drawUserBoard(currentLevel, userBoard);
}

/**
 * Initialize a new game session.
 */
export function initGame(level) {
  destroyGame();

  initCanvas();

  currentLevel = level;
  userBoard = createUserBoard(level);

  renderBoard();

  cleanupInteraction = setupInteraction(level, userBoard);
  cleanupToolbar = setupToolbar();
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

  for (const row of userBoard) {
    row.fill(CELL.EMPTY);
  }

  renderBoard();

  cleanupInteraction = setupInteraction(currentLevel, userBoard);
}

/**
 * End the current game session and release its resources.
 */
export function destroyGame() {
  cleanupInteraction?.();
  cleanupToolbar?.();

  cleanupInteraction = null;
  cleanupToolbar = null;

  closeWinPopup();
  clearHighlight();
  resetTool();
  destroyCanvas();

  currentLevel = null;
  userBoard = null;
}
