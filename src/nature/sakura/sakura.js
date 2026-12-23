import { generateTreeGeometry } from './treeGeometry.js';
import { generateTreeBarkDetails } from './barkDetails.js';

import { initTreeCache, getCachedTree, destroyTreeCache } from './treeCache.js';

let geometry = [];
let barkDetails = [];

/**
 * Initialize the Sakura geometry and graphics cache.
 */
export function initSakura(p) {
  const branches = generateTreeGeometry();

  geometry = branches.map((branch) => ({
    branch,
    points: branch.samplePoints(),
  }));

  barkDetails = generateTreeBarkDetails(branches);

  initTreeCache(p, geometry, barkDetails);
}

/**
 * Render the cached Sakura tree.
 */
export function drawSakura(p) {
  const treeBuffer = getCachedTree();

  if (treeBuffer) {
    p.push();
    p.imageMode(p.CORNER);
    p.image(treeBuffer, 0, 0);
    p.pop();
  }
}

/**
 * Rebuild the graphics cache after resizing.
 */
export function resizeSakura(p) {
  initTreeCache(p, geometry, barkDetails);
}

/**
 * Release Sakura geometry and graphics resources.
 */
export function destroySakura() {
  destroyTreeCache();

  geometry = [];
  barkDetails = [];
}
