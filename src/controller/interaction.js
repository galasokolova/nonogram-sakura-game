import { drawGrid } from '../view/grid.js';
import { drawHints } from '../view/hints.js';
import { drawUserBoard } from '../view/board.js';
import { getTool } from '../model/tools.js';
import { checkWin } from '../utils/checkWin.js';
import { resizeCanvas, canvas, ctx } from '../view/canvas.js';
import { refreshCrosses } from '../utils/autofill.js';
import { clientToCell } from '../utils/coords.js';
import {
  drawHighlights,
  handleHighlightPointer,
  clearHighlight,
} from '../view/highlight.js';
import { reloadBoard } from '../controller/gameController.js';
import { CELL } from '../config/constants.js';
import { showWinPopup } from '../view/winPopup.js';

export function setupInteraction(level, userBoard, onBoardChange) {
  const controller = new AbortController();
  const { signal } = controller;

  let isDrawing = false;
  let moved = false;
  let hasWon = false;

  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    resizeCanvas(level);
    drawGrid(level);
    drawHints(level, userBoard);
    drawHighlights(level);
    drawUserBoard(level, userBoard);

    if (!hasWon && checkWin(level, userBoard)) {
      hasWon = true;
      showWinPopup(level, userBoard);
    }
  }

  function getCellFromEvent(x, y) {
    const { row, col, inside } = clientToCell(level, canvas, x, y);
    return { row, col, inside };
  }

  function handlePotentialReset(tool) {
    if (tool === CELL.RELOAD || tool === 5) {
      reloadBoard();
      return true;
    }
    return false;
  }

  /**
   * Update a cell and notify the game controller.
   */
  function setCell(row, col, value) {
    const previous = userBoard[row][col];

    if (previous === value) {
      return;
    }

    userBoard[row][col] = value;

    if (previous === CELL.FILLED || value === CELL.FILLED) {
      refreshCrosses(level, userBoard);
    }

    onBoardChange?.();
  }

  function drawAt(x, y) {
    handleHighlightPointer(level, x, y, canvas);

    const { row, col, inside } = getCellFromEvent(x, y);

    if (!inside) {
      redraw();
      return;
    }

    const tool = getTool();

    if (handlePotentialReset(tool)) return;

    if (tool === CELL.AUTO_CROSS) return;

    if (tool === CELL.EMPTY) {
      if (userBoard[row][col] !== CELL.AUTO_CROSS) {
        setCell(row, col, CELL.EMPTY);
      }

      redraw();
      return;
    }

    setCell(row, col, tool);

    redraw();
  }

  function toggleCell(x, y) {
    handleHighlightPointer(level, x, y, canvas);

    const { row, col, inside } = getCellFromEvent(x, y);

    if (!inside) {
      redraw();
      return;
    }

    const tool = getTool();

    if (handlePotentialReset(tool)) return;

    if (tool === CELL.AUTO_CROSS) {
      redraw();
      return;
    }

    if (tool === CELL.EMPTY) {
      if (userBoard[row][col] !== CELL.AUTO_CROSS) {
        setCell(row, col, CELL.EMPTY);
      }

      redraw();
      return;
    }

    const value = userBoard[row][col] === tool ? CELL.EMPTY : tool;

    setCell(row, col, value);

    redraw();
  }

  // ---------------- Mouse ----------------

  canvas.addEventListener(
    'mousedown',
    (e) => {
      isDrawing = true;
      moved = false;
      handleHighlightPointer(level, e.clientX, e.clientY, canvas);
    },
    { signal }
  );

  canvas.addEventListener(
    'mousemove',
    (e) => {
      if (isDrawing) {
        moved = true;
        drawAt(e.clientX, e.clientY);
      } else {
        handleHighlightPointer(level, e.clientX, e.clientY, canvas);
        redraw();
      }
    },
    { signal }
  );

  canvas.addEventListener(
    'mouseup',
    (e) => {
      if (!moved) {
        toggleCell(e.clientX, e.clientY);
      } else {
        redraw();
      }

      isDrawing = false;
    },
    { signal }
  );

  canvas.addEventListener(
    'mouseleave',
    () => {
      isDrawing = false;
    },
    { signal }
  );

  // Clear highlights when clicking outside the canvas.
  document.addEventListener(
    'mousedown',
    (e) => {
      if (!canvas.contains(e.target)) {
        clearHighlight();
        redraw();
      }
    },
    { signal }
  );

  // ---------------- Touch ----------------

  canvas.addEventListener(
    'touchstart',
    (e) => {
      e.preventDefault();
      isDrawing = true;
      moved = false;

      const t = e.touches[0];
      handleHighlightPointer(level, t.clientX, t.clientY, canvas);
    },
    { passive: false, signal }
  );

  canvas.addEventListener(
    'touchmove',
    (e) => {
      e.preventDefault();
      moved = true;

      const t = e.touches[0];
      drawAt(t.clientX, t.clientY);
    },
    { passive: false, signal }
  );

  canvas.addEventListener(
    'touchend',
    (e) => {
      e.preventDefault();

      if (!moved) {
        const t = e.changedTouches[0];
        toggleCell(t.clientX, t.clientY);
      } else {
        redraw();
      }

      isDrawing = false;
    },
    { passive: false, signal }
  );

  // Remove all registered event listeners.
  return () => controller.abort();
}
