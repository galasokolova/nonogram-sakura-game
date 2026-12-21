import {
  SEASONS,
  SEASON_COUNT,
  SEASON_PALETTES,
} from './seasonConfig.js';

import { interpolateValues } from './interpolation.js';

/**
 * Normalize time to the range [0, 1).
 */
export function normalizeTime(time) {
  if (!Number.isFinite(time)) {
    throw new TypeError('Time must be a finite number.');
  }

  return ((time % 1) + 1) % 1;
}

/**
 * Calculate the current seasonal transition.
 */
export function getSeasonState(time) {
  const normalizedTime = normalizeTime(time);
  const position = normalizedTime * SEASON_COUNT;

  const currentIndex = Math.floor(position);
  const nextIndex = (currentIndex + 1) % SEASON_COUNT;

  return {
    time: normalizedTime,
    currentSeason: SEASONS[currentIndex],
    nextSeason: SEASONS[nextIndex],
    blend: position - currentIndex,
  };
}

/**
 * Calculate the interpolated landscape palette
 * for the current time.
 */
export function getSeasonPalette(time) {
  const {
    currentSeason,
    nextSeason,
    blend,
  } = getSeasonState(time);

  return interpolateValues(
    SEASON_PALETTES[currentSeason],
    SEASON_PALETTES[nextSeason],
    blend
  );
}
