import { SEASONS, SEASON_PALETTES } from '../seasons/seasonConfig.js';

import {
  generateSeasonalLandscape,
  destroySeasonalLandscape,
} from './seasonalLandscape.js';

const landscapeCache = new Map();

/**
 * Generate and cache all seasonal landscapes.
 */
export function initLandscapeCache(p) {
  for (const season of SEASONS) {
    const palette = SEASON_PALETTES[season];

    const existingLandscape = landscapeCache.get(season);

    const landscape = generateSeasonalLandscape(p, palette, existingLandscape);

    landscapeCache.set(season, landscape);
  }
}

/**
 * Retrieve a cached seasonal landscape.
 */
export function getCachedLandscape(season) {
  if (!landscapeCache.has(season)) {
    throw new Error(`Seasonal landscape is not cached: ${season}`);
  }

  return landscapeCache.get(season);
}

/**
 * Release all cached graphics resources.
 */
export function destroyLandscapeCache() {
  for (const landscape of landscapeCache.values()) {
    destroySeasonalLandscape(landscape);
  }

  landscapeCache.clear();
}
