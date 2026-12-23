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

import { generateTreeClusters } from './blossom/blossomDistribution.js';
import { generateTreeBlossoms } from './blossom/blossomSpots.js';

import {
  initBlossomCache,
  getCachedBlossoms,
  destroyBlossomCache,
} from './blossom/blossomCache.js';

import { SEASON_PALETTES } from '../seasons/seasonConfig.js';

let geometry = [];
let barkDetails = [];
let blossomClusters = [];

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

  const clusters = generateTreeClusters(branches);
  blossomClusters = generateTreeBlossoms(clusters);

  initTreeCache(p, geometry, barkDetails);
  initSnowCache(p, branches);
  initBlossomCache(p, blossomClusters);
}

/**
 * Render the cached Sakura tree and seasonal layers.
 */
export function drawSakura(p, seasonState) {
  const treeBuffer = getCachedTree();
  const snowBuffer = getCachedSnow();
  const blossomBuffer = getCachedBlossoms();

  const palette =
    SEASON_PALETTES[seasonState.currentSeason].sakura;

  p.push();
  p.imageMode(p.CORNER);

  if (treeBuffer) {
    p.image(treeBuffer, 0, 0);
  }

  if (snowBuffer && palette.snow.coverage > 0) {
    p.image(snowBuffer, 0, 0);
  }

  if (blossomBuffer && palette.blossom.coverage > 0) {
    p.image(blossomBuffer, 0, 0);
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
  initBlossomCache(p, blossomClusters);
}

/**
 * Release Sakura geometry and graphics resources.
 */
export function destroySakura() {
  destroyBlossomCache();
  destroySnowCache();
  destroyTreeCache();

  geometry = [];
  barkDetails = [];
  blossomClusters = [];
}
