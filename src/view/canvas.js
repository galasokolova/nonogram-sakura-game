import { getCellSize } from './grid.js';
import { getGridOffsets } from '../utils/offsets.js';

export let canvas = null;
export let ctx = null;

/**
 * Initialize the game canvas and its rendering context.
 */
export function initCanvas() {
  const element = document.getElementById('nonogram');

  if (!(element instanceof HTMLCanvasElement)) {
    throw new Error('Nonogram canvas not found.');
  }

  const context = element.getContext('2d');

  if (!context) {
    throw new Error('Unable to initialize the 2D rendering context.');
  }

  canvas = element;
  ctx = context;
}

/**
 * Resize the canvas only when its dimensions change.
 */
export function resizeCanvas(level) {
  const { width: cellWidth, height: cellHeight } =
    getCellSize(level);

  const { x: gridOffsetX, y: gridOffsetY } =
    getGridOffsets(level, cellWidth, cellHeight);

  const nextWidth =
    gridOffsetX + level.cols * cellWidth;

  const nextHeight =
    gridOffsetY + level.rows * cellHeight;

  if (canvas.width !== nextWidth) {
    canvas.width = nextWidth;
  }

  if (canvas.height !== nextHeight) {
    canvas.height = nextHeight;
  }
}

/**
 * Release references to the game canvas.
 */
export function destroyCanvas() {
  canvas = null;
  ctx = null;
}
