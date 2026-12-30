import {screen} from '../gpu/device.js';
import { CELL } from '../config/constants.js';
import { config } from '../config/config.js';
import { startVictoryCelebration } from '../effects/victoryCelebration.js';

let activeOverlay = null;
let stopCelebration = null;

/**
 * Close the active picture popup and stop the celebration.
 */
export function closeWinPopup() {
  stopCelebration?.();
  stopCelebration = null;

  if (activeOverlay) {
    activeOverlay.remove();
    activeOverlay = null;
  }
}

/**
 * Create a popup displaying a puzzle picture.
 */
function showPicturePopup(level, board, heading) {
  closeWinPopup();

  const { winPopup } = config;

  // Background overlay
  const overlay = document.createElement('div');
  activeOverlay = overlay;

  overlay.style.position = 'fixed';
  overlay.style.top = 0;
  overlay.style.left = 0;
  overlay.style.width = '100%';
  overlay.style.height = '100%';
  overlay.style.backgroundColor = winPopup.overlayColor;
  overlay.style.display = 'flex';
  overlay.style.justifyContent = 'center';
  overlay.style.alignItems = 'center';
  overlay.style.zIndex = 9999;

  // Modal container
  const modal = document.createElement('div');

  modal.style.background = winPopup.modal.background;
  modal.style.padding = winPopup.modal.padding;
  modal.style.borderRadius = winPopup.modal.borderRadius;
  modal.style.boxShadow = winPopup.modal.boxShadow;
  modal.style.textAlign = 'center';
  modal.style.display = 'flex';
  modal.style.flexDirection = 'column';
  modal.style.alignItems = 'center';
  modal.style.gap = winPopup.modal.gap;

  // Popup title
  const title = document.createElement('h2');

  title.textContent = heading;
  title.style.margin = '0';

  modal.appendChild(title);

  // Picture canvas
  const canvas = document.createElement('canvas');
  const cellSize = winPopup.cellSize;

  canvas.width = level.cols * cellSize;
  canvas.height = level.rows * cellSize;
  canvas.style.display = 'block';

  const ctx = screen(canvas);

  for (let r = 0; r < level.rows; r++) {
    for (let c = 0; c < level.cols; c++) {
      if (board[r][c] === CELL.FILLED) {
        ctx.fillStyle = winPopup.filledColor;
        ctx.fillRect(
          c * cellSize,
          r * cellSize,
          cellSize,
          cellSize
        );
      }
    }
  }

  modal.appendChild(canvas);

  // Close button
  const btn = document.createElement('button');

  btn.type = 'button';
  btn.textContent = 'Close';

  Object.assign(btn.style, {
    background: winPopup.button.background,
    color: winPopup.button.color,
    borderRadius: winPopup.button.borderRadius,
    padding: winPopup.button.padding,
    cursor: winPopup.button.cursor,
    border: 'none',
  });

  btn.addEventListener('click', closeWinPopup);

  modal.appendChild(btn);

  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  return overlay;
}

/**
 * Display the completed puzzle and start the celebration.
 */
export function showWinPopup(level, userBoard) {
  const overlay = showPicturePopup(
    level,
    userBoard,
    '🎉 Well done! 🎉'
  );

  stopCelebration = startVictoryCelebration(overlay);
}

/**
 * Display the correct solution without changing the game.
 */
export function showRevealPopup(level) {
  showPicturePopup(
    level,
    level.solution,
    'Solution'
  );
}
