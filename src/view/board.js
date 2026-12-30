import { ctx } from './canvas.js';
import { config } from '../config/config.js';
import { drawCross, drawDot } from './symbols.js';
import { getGridMetrics } from '../utils/coords.js';
import { CELL } from '../config/constants.js';

/**
 * Render the user board using shared grid metrics.
 */
export function drawUserBoard(level, board) {
  const { cellW, cellH, offX, offY } =
    getGridMetrics(level);

  const w = cellW - config.cellBorderAdjust;
  const h = cellH - config.cellBorderAdjust;

  for (let r = 0; r < level.rows; r++) {
    for (let c = 0; c < level.cols; c++) {
      const value = board[r][c];

      if (value === CELL.EMPTY) {
        continue;
      }

      const x =
        offX + c * cellW + config.cellPadding;

      const y =
        offY + r * cellH + config.cellPadding;

      drawCellByValue(value, x, y, w, h);
    }
  }
}

function drawCellByValue(value, x, y, w, h) {
  switch (value) {
    case CELL.FILLED:
      ctx.fillStyle = config.colorFilled;
      ctx.fillRect(x, y, w, h);
      break;

    case CELL.AUTO_CROSS:
      ctx.strokeStyle = config.cross.auto.color;
      ctx.lineWidth = config.cross.auto.lineWidth;
      drawCross(x, y, w, h);
      break;

    case CELL.MANUAL_CROSS:
      ctx.strokeStyle = config.cross.manual.color;
      ctx.lineWidth = config.cross.manual.lineWidth;
      drawCross(x, y, w, h);
      break;

    case CELL.DOT:
      drawDot(x, y, w, h);
      break;
  }
}
