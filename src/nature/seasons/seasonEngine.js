import { SEASONS, SEASON_COUNT } from './seasonConfig.js';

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
