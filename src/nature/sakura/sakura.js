import { createSeasonalParticles } from './seasonalParticles.js';
import { generateTreeGeometry } from './treeGeometry.js';
import { generateTreeBarkDetails } from './barkDetails.js';
import { createFloatingParticles } from './floatingParticles.js';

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

import { generateTreeFoliage } from './foliage/foliageGenerator.js';

import {
  initFoliageCache,
  getCachedFoliage,
  destroyFoliageCache,
} from './foliage/foliageCache.js';

import { SEASON_PALETTES } from '../seasons/seasonConfig.js';

const FOLIAGE_SEASONS = ['summer', 'autumn'];

let drawParticles;
let drawFloatingParticles;
let geometry = [];
let barkDetails = [];
let blossomClusters = [];

const foliageClusters = new Map();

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

  for (const season of FOLIAGE_SEASONS) {
    const seasonalClusters = generateTreeFoliage(
      branches,
      season
    );

    foliageClusters.set(season, seasonalClusters);

    initFoliageCache(
      p,
      season,
      seasonalClusters
    );
  }

  drawParticles = createSeasonalParticles(blossomClusters, foliageClusters.get('autumn'));
  drawFloatingParticles = createFloatingParticles();
}

/**
 * Render the cached Sakura tree and seasonal layers.
 */
export function drawSakura(
  p,
  seasonState,
  dt,
  wind,
  dayNightState = { nightlight: 0 }
) {
  const season = seasonState.currentSeason;

  const treeBuffer = getCachedTree();
  const snowBuffer = getCachedSnow();
  const blossomBuffer = getCachedBlossoms();
  const foliageBuffer = getCachedFoliage(season);

  const palette = SEASON_PALETTES[season].sakura;
  const nightlight = dayNightState.nightlight;

  p.push();
  p.imageMode(p.CORNER);

  // Draw-time filtering preserves every tree and foliage cache.
  const ctx = p.drawingContext;
  ctx.save();
  const brightness = 1 - nightlight * 0.51;
  const saturation = 1 - nightlight * 0.24;
  ctx.filter = `brightness(${brightness}) saturate(${saturation})`;

  if (treeBuffer) {
    p.image(treeBuffer, 0, 0);
  }

  if (snowBuffer && palette.snow.coverage > 0) {
    p.image(snowBuffer, 0, 0);
  }

  if (blossomBuffer && palette.blossom.coverage > 0) {
    p.image(blossomBuffer, 0, 0);
  }

  if (foliageBuffer) {
    p.image(foliageBuffer, 0, 0);
  }

  drawFloatingParticles(p, season, dt, wind);
  drawParticles(p, season, dt, wind);
  ctx.restore();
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

  for (const [season, clusters] of foliageClusters) {
    initFoliageCache(p, season, clusters);
  }
}

/**
 * Release Sakura geometry and graphics resources.
 */
export function destroySakura() {
  destroyFoliageCache();
  destroyBlossomCache();
  destroySnowCache();
  destroyTreeCache();

  geometry = [];
  barkDetails = [];
  blossomClusters = [];

  foliageClusters.clear();
  drawParticles = null;
  drawFloatingParticles = null;
}
