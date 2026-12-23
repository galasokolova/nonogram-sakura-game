import { generateTreeGeometry } from './treeGeometry.js';
import { generateTreeBarkDetails } from './barkDetails.js';

import {
  initTreeCache,
  getCachedTree,
  destroyTreeCache,
} from './treeCache.js';

import {
  initSnowCache,
  getCachedSnow,
  destroySnowCache,
} from './snowCache.js';

import { SEASON_PALETTES } from '../seasons/seasonConfig.js';

let geometry = [];
let barkDetails = [];

/**
 * Initialize the Sakura geometry and graphics caches.
 */
export function initSakura(p) {
  const branches = generateTreeGeometry();

  geometry = branches.map((branch) => ({
    branch,
    points: branch.samplePoints(),
  }));

  barkDetails = generateTreeBarkDetails(branches);

  initTreeCache(p, geometry, barkDetails);
  initSnowCache(p, branches);
}

/**
 * Render the cached Sakura tree and seasonal snow.
 */
export function drawSakura(p, seasonState) {
  const treeBuffer = getCachedTree();
  const snowBuffer = getCachedSnow();

  const coverage =
    SEASON_PALETTES[seasonState.currentSeason]
      .sakura.snow.coverage;

  p.push();
  p.imageMode(p.CORNER);

  if (treeBuffer) {
    p.image(treeBuffer, 0, 0);
  }

  if (snowBuffer && coverage > 0) {
    p.image(snowBuffer, 0, 0);
  }

  p.pop();
}

/**
 * Rebuild the graphics caches after resizing.
 */
export function resizeSakura(p) {
  initTreeCache(p, geometry, barkDetails);

  const branches = geometry.map(
    ({ branch }) => branch
  );

  initSnowCache(p, branches);
}

/**
 * Release Sakura geometry and graphics resources.
 */
export function destroySakura() {
  destroySnowCache();
  destroyTreeCache();

  geometry = [];
  barkDetails = [];
}
