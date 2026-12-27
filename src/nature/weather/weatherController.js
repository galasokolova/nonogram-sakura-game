import { getState, updateState } from '../../model/state.js';

import { getSeasonState } from '../seasons/seasonEngine.js';

import {
  WEATHER_TYPES,
  SEASON_WEATHER,
  PRECIPITATION_TYPES,
  CLEAR_WEATHER,
} from './weatherConfig.js';

/**
 * Return the weather effects available in the current season.
 */
export function getAvailableWeather() {
  const state = getState();

  const { currentSeason } = getSeasonState(
    state.nature.time
  );

  return [...SEASON_WEATHER[currentSeason]];
}

/**
 * Enable or disable a weather effect.
 */
export function setWeather(type, enabled = true) {
  if (!WEATHER_TYPES.includes(type)) {
    return false;
  }

  if (typeof enabled !== 'boolean') {
    return false;
  }

  if (enabled && !getAvailableWeather().includes(type)) {
    return false;
  }

  const changes = {
    [type]: enabled,
  };

  // Only one precipitation effect can be active.
  if (enabled && PRECIPITATION_TYPES.includes(type)) {
    for (const precipitation of PRECIPITATION_TYPES) {
      if (precipitation !== type) {
        changes[precipitation] = false;
      }
    }
  }

  updateState('weather', changes);

  return true;
}

/**
 * Toggle a weather effect.
 */
export function toggleWeather(type) {
  const { weather } = getState();

  return setWeather(type, !weather[type]);
}

/**
 * Disable all weather effects.
 */
export function clearWeather() {
  updateState('weather', CLEAR_WEATHER);
}

/**
 * Disable weather effects incompatible with the current season.
 */
export function syncWeatherWithSeason() {
  const { weather } = getState();

  const availableWeather = getAvailableWeather();

  const changes = {};

  for (const type of WEATHER_TYPES) {
    if (weather[type] && !availableWeather.includes(type)) {
      changes[type] = false;
    }
  }

  if (Object.keys(changes).length > 0) {
    updateState('weather', changes);
  }
}
