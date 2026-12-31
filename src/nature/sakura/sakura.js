import { createSeasonalParticles } from './seasonalParticles.js';
import { generateTreeGeometry } from './treeGeometry.js';
import { generateTreeBarkDetails } from './barkDetails.js';
import { createFloatingParticles } from './floatingParticles.js';
import { createFallingSnow } from './fallingSnow.js';

import {
  initTreeCache,
  getCachedTree,
  destroyTreeCache,
} from './treeCache.js';

import {
  initSnowCache,
  getCachedSnow,
  getSnowAnchors,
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

import { createSummerButterflies } from './summerButterflies.js';

const FOLIAGE_SEASONS = ['summer', 'autumn'];

let drawParticles;
let drawFloatingParticles;
let drawButterflies;
let drawFallingSnow;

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

  for (const season of FOLIAGE_SEASONS) {
    const seasonalClusters = generateTreeFoliage(
      branches,
      season,
    );

    foliageClusters.set(season, seasonalClusters);
  }

  drawParticles = createSeasonalParticles(
    blossomClusters,
    foliageClusters.get('autumn'),
  );

  drawFloatingParticles = createFloatingParticles();
  drawButterflies = createSummerButterflies();
  drawFallingSnow = createFallingSnow();
}

/**
 * Render the cached Sakura tree and seasonal layers.
 */
export function drawSakura(
  p,
  seasonState,
  dt,
  wind,
  dayNightState = { nightlight: 0 },
) {
  const season = seasonState.currentSeason;

  const palette = SEASON_PALETTES[season].sakura;

  if (palette.snow.coverage && !getCachedSnow())
    initSnowCache(
      p,
      geometry.map((x) => x.branch),
    );

  if (palette.blossom.coverage && !getCachedBlossoms())
    initBlossomCache(p, blossomClusters);

  if (
    foliageClusters.has(season) &&
    !getCachedFoliage(season)
  )
    initFoliageCache(
      p,
      season,
      foliageClusters.get(season),
    );

  const treeBuffer = getCachedTree();
  const snowBuffer = getCachedSnow();
  const blossomBuffer = getCachedBlossoms();
  const foliageBuffer = getCachedFoliage(season);

  const nightlight = dayNightState.nightlight;

  p.push();
  p.imageMode(p.CORNER);

  // Draw-time filtering preserves every tree and foliage cache.
  const ctx = p.drawingContext;

  ctx.save();

  const brightness = 1 - nightlight * 0.51;
  const saturation = 1 - nightlight * 0.24;

  p.light(brightness, saturation);

  if (treeBuffer) {
    p.lit(treeBuffer);
  }

  if (snowBuffer && palette.snow.coverage > 0) {
    p.lit(snowBuffer);
  }

  if (blossomBuffer && palette.blossom.coverage > 0) {
    p.lit(blossomBuffer);
  }

  if (foliageBuffer) {
    p.lit(foliageBuffer);
  }

  const layer = (
    p.createParticleLayer ??=
      p.createGraphics(p.width, p.height)
  );

  if (
    layer.width !== p.width ||
    layer.height !== p.height
  )
    layer.resizeCanvas(p.width, p.height);

  layer.clear();

  drawFloatingParticles(layer, season, dt, wind);
  drawParticles(layer, season, dt, wind);
  drawButterflies(layer, season, dt, wind, nightlight);

  drawFallingSnow(
    layer,
    season,
    dt,
    wind,
    getSnowAnchors(),
  );

  p.lit(layer);

  ctx.restore();
  p.pop();
}

/**
 * Rebuild the graphics caches after resizing.
 */
export function resizeSakura(p) {
  initTreeCache(p, geometry, barkDetails);

  destroySnowCache();
  destroyBlossomCache();
  destroyFoliageCache();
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
  drawButterflies = null;
  drawFallingSnow = null;
}
