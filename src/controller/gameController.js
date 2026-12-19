import { drawGrid } from '../view/grid.js';
import { drawHints } from '../view/hints.js';
import { drawUserBoard } from '../view/board.js';
import { createUserBoard } from '../model/userBoard.js';
import { initCanvas, resizeCanvas, ctx, canvas } from '../view/canvas.js';
import { setupInteraction } from '../controller/interaction.js';

let currentLevel = null;
let userBoard = null;

export function initGame(level) {
  initCanvas();

  currentLevel = level;
  resizeCanvas(level);

  userBoard = createUserBoard(level);
  drawGrid(level);
  drawHints(level, userBoard); // pass userBoard to highlight hints
  drawUserBoard(level, userBoard);

  setupInteraction(level, userBoard);
}

export function reloadBoard() {
  if (!currentLevel || !userBoard) return;

  for (let r = 0; r < currentLevel.rows; r++) {
    for (let c = 0; c < currentLevel.cols; c++) {
      userBoard[r][c] = 0;
    }
  }

  // re-draw
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  resizeCanvas(currentLevel);
  drawGrid(currentLevel);
  drawHints(currentLevel, userBoard);
  drawUserBoard(currentLevel, userBoard);
}
