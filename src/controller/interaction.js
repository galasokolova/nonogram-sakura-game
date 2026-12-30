import { drawGrid } from '../view/grid.js';
import { drawHints } from '../view/hints.js';
import { drawUserBoard } from '../view/board.js';
import { getTool } from '../model/tools.js';
import { resizeCanvas, canvas, ctx } from '../view/canvas.js';
import { refreshCrosses } from '../utils/autofill.js';
import { clientToCell } from '../utils/coords.js';
import {
  drawHighlights,
  handleHighlightPointer,
  clearHighlight,
} from '../view/highlight.js';
import { CELL } from '../config/constants.js';

export function setupInteraction(
  level,
  userBoard,
  {
    onBoardChange,
    onActionStart,
    onActionEnd,
  } = {}
) {
  const controller = new AbortController();
  const { signal } = controller;

  let isDrawing = false;
  let moved = false;

  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawGrid(level);
    drawHints(level, userBoard);
    drawHighlights(level);
    drawUserBoard(level, userBoard);
  }

  function getCellFromEvent(x, y) {
    const { row, col, inside } = clientToCell(
      level,
      canvas,
      x,
      y
    );

    return { row, col, inside };
  }

  /**
   * Begin a new drawing action.
   */
  function startAction(x, y) {
    if (isDrawing) return;

    isDrawing = true;
    moved = false;

    onActionStart?.();

    handleHighlightPointer(level, x, y, canvas);
  }

  /**
   * Finalize the current drawing action.
   */
  function finishAction() {
    if (!isDrawing) return;

    isDrawing = false;
    moved = false;

    onActionEnd?.();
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

    if (
      previous === CELL.FILLED ||
      value === CELL.FILLED
    ) {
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

    const value =
      userBoard[row][col] === tool
        ? CELL.EMPTY
        : tool;

    setCell(row, col, value);

    redraw();
  }

  // ---------------- Mouse ----------------

  canvas.addEventListener(
    'mousedown',
    (e) => {
      if (e.button !== 0) return;

      startAction(e.clientX, e.clientY);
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
        const changed = handleHighlightPointer(
          level,
          e.clientX,
          e.clientY,
          canvas
        );

        if (changed) {
          redraw();
        }
      }
    },
    { signal }
  );

  canvas.addEventListener(
    'mouseup',
    (e) => {
      if (!isDrawing || e.button !== 0) return;

      if (!moved) {
        toggleCell(e.clientX, e.clientY);
      } else {
        redraw();
      }

      finishAction();
    },
    { signal }
  );

  canvas.addEventListener(
    'mouseleave',
    finishAction,
    { signal }
  );

  document.addEventListener(
    'mouseup',
    (e) => {
      if (e.button === 0) {
        finishAction();
      }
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

      if (e.touches.length !== 1) return;

      const t = e.touches[0];

      startAction(t.clientX, t.clientY);
    },
    { passive: false, signal }
  );

  canvas.addEventListener(
    'touchmove',
    (e) => {
      e.preventDefault();

      if (!isDrawing || e.touches.length !== 1) {
        return;
      }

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

      if (!isDrawing) return;

      if (!moved) {
        const t = e.changedTouches[0];

        toggleCell(t.clientX, t.clientY);
      } else {
        redraw();
      }

      finishAction();
    },
    { passive: false, signal }
  );

  canvas.addEventListener(
    'touchcancel',
    finishAction,
    { signal }
  );

  window.addEventListener(
    'blur',
    finishAction,
    { signal }
  );
  // Resize and redraw the board when the viewport changes.
  window.addEventListener(
    'resize',
    () => {
      resizeCanvas(level);
      redraw();
    },
    { signal }
  );
  // Remove all registered event listeners.
  return () => controller.abort();
}
