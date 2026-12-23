import { generateTreeGeometry } from './treeGeometry.js';
import { drawTree } from './treeRenderer.js';

let geometry = [];

/**
 * Initialize the Sakura tree geometry.
 */
export function initSakura() {
  const branches = generateTreeGeometry();

  geometry = branches.map((branch) => ({
    branch,
    points: branch.samplePoints(),
  }));
}

/**
 * Render the Sakura tree.
 */
export function drawSakura(p) {
  drawTree(p, geometry);
}

/**
 * Release the Sakura tree geometry.
 */
export function destroySakura() {
  geometry = [];
}
