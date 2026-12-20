import { setTool, resetTool } from '../model/tools.js';
import { reloadBoard } from '../controller/gameController.js';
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

      if (!btn) return;

      if (btn.dataset.action === 'reset') {
        reloadBoard();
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
