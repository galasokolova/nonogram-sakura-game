import { drawTree } from './treeRenderer.js';
import { drawBarkDetails } from './barkDetails.js';

let treeBuffer = null;

/**
 * Create or resize the cached Sakura graphics buffer.
 */
export function initTreeCache(p, geometry, barkDetails) {
  if (!treeBuffer) {
    treeBuffer = p.createGraphics(p.width, p.height);
    treeBuffer.pixelDensity(p.pixelDensity());
  } else if (treeBuffer.width !== p.width || treeBuffer.height !== p.height) {
    treeBuffer.resizeCanvas(p.width, p.height);
  }

  treeBuffer.clear();

  drawTree(p, geometry, treeBuffer);
  drawBarkDetails(treeBuffer, barkDetails);
}

/**
 * Retrieve the cached tree graphics.
 */
export function getCachedTree() {
  return treeBuffer;
}

/**
 * Release the cached graphics resources.
 */
export function destroyTreeCache() {
  if (treeBuffer) {
    treeBuffer.remove();
    treeBuffer = null;
  }
}
