import { SEASONS, SEASON_PALETTES } from '../seasons/seasonConfig.js';

import {
  generateSeasonalLandscape,
  destroySeasonalLandscape,
} from './seasonalLandscape.js';

const landscapeCache = new Map();

let renderer;
export function initLandscapeCache(p) {
  destroyLandscapeCache();
  renderer = p;
}
export function getCachedLandscape(season) {
  if (!SEASONS.includes(season)) throw Error('Unknown season');
  if (!landscapeCache.has(season)) {
    // Limit memory on high resolution screens.
    const limit = renderer.width * renderer.height > 2500000 ? 1 : 2;
    if (landscapeCache.size >= limit) {
      const key = landscapeCache.keys().next().value;
      destroySeasonalLandscape(landscapeCache.get(key));
      landscapeCache.delete(key);
    }
    landscapeCache.set(
      season,
      generateSeasonalLandscape(renderer, SEASON_PALETTES[season]),
    );
  }
  return landscapeCache.get(season);
}
export function destroyLandscapeCache() {
  for (const landscape of landscapeCache.values()) {
    destroySeasonalLandscape(landscape);
  }

  landscapeCache.clear();
}
