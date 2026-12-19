import { ctx } from './canvas.js';
import { config } from '../config/config.js';
import { drawCross, drawDot } from './symbols.js';
import { getCellRect } from '../utils/coords.js';
import { CELL } from '../config/constants.js';

export function drawUserBoard(level, board) {
  for (let r = 0; r < level.rows; r++) {
    for (let c = 0; c < level.cols; c++) {
      const value = board[r][c];

      const rect = getCellRect(level, r, c);
      const x = rect.x + config.cellPadding;
      const y = rect.y + config.cellPadding;
      const w = rect.w - config.cellBorderAdjust;
      const h = rect.h - config.cellBorderAdjust;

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
