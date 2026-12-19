import { CELL } from '../config/constants.js';

let selectedTool = CELL.FILLED;

export function setTool(tool) {
  selectedTool = tool;
}

export function getTool() {
  return selectedTool;
}

export function resetTool() {
  selectedTool = CELL.FILLED;
}
