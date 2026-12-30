import { setTool, resetTool } from '../model/tools.js';
import {
  reloadBoard,
  undoBoard,
  redoBoard,
  revealPicture,
  applyHint,
} from '../controller/gameController.js';
import { CELL } from '../config/constants.js';

/**
 * Highlight the currently selected tool.
 */
function toggleActiveTool(selectedButton, toolbar) {
  toolbar.querySelectorAll('button[data-tool]').forEach((btn) => {
    btn.classList.remove('active-tool');
  });

  if (selectedButton?.dataset.tool !== undefined) {
    selectedButton.classList.add('active-tool');
  }
}

/**
 * Update undo and redo button availability.
 */
export function updateHistoryButtons(canUndo, canRedo) {
  const toolbar = document.getElementById('toolbar');

  if (!toolbar) return;

  const undoButton = toolbar.querySelector(
    'button[data-action="undo"]'
  );

  const redoButton = toolbar.querySelector(
    'button[data-action="redo"]'
  );

  if (undoButton) {
    undoButton.disabled = !canUndo;
  }

  if (redoButton) {
    redoButton.disabled = !canRedo;
  }
}

/**
 * Update the hint counter and button availability.
 */
export function updateHintButton(remaining, completed) {
  const button = document.querySelector(
    '#toolbar button[data-action="hint"]'
  );

  if (!button) return;

  const counter = button.querySelector('.hint-counter');

  if (counter) {
    counter.textContent = String(remaining);
  }

  button.disabled = remaining <= 0 || completed;

  button.title = `Hint (${remaining} remaining)`;

  button.setAttribute(
    'aria-label',
    `Use hint. ${remaining} hints remaining.`
  );
}

/**
 * Restore the default tool and update its visual state.
 */
export function resetToolbar() {
  resetTool();

  const toolbar = document.getElementById('toolbar');

  if (!toolbar) return;

  const defaultButton = toolbar.querySelector(
    `button[data-tool="${CELL.FILLED}"]`
  );

  toggleActiveTool(defaultButton, toolbar);
}

/**
 * Initialize toolbar interactions.
 */
export function setupToolbar() {
  const toolbar = document.getElementById('toolbar');

  if (!toolbar) {
    throw new Error('Game toolbar not found.');
  }

  const controller = new AbortController();
  const { signal } = controller;

  resetToolbar();

  toolbar.addEventListener(
    'click',
    (event) => {
      const btn = event.target.closest('button');

      if (!btn || btn.disabled) return;

      switch (btn.dataset.action) {
        case 'reset':
          reloadBoard();
          return;
        case 'undo':
          undoBoard();
          return;
        case 'redo':
          redoBoard();
          return;
        case 'reveal':
          revealPicture();
          return;
        case 'hint':
          applyHint();
          return;
      }

      if (btn.dataset.tool !== undefined) {
        setTool(parseInt(btn.dataset.tool, 10));

        toggleActiveTool(btn, toolbar);
      }
    },
    { signal }
  );

  return () => controller.abort();
}
