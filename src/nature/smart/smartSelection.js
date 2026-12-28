import {
  SEASONS,
  SEASON_COUNT,
} from '../seasons/seasonConfig.js';

import {
  CLEAR_WEATHER,
} from '../weather/weatherConfig.js';

import {
  updateState,
} from '../../model/state.js';

/**
 * Select a random element from an array.
 */
function randomChoice(items) {
  const index = Math.floor(
    Math.random() * items.length
  );

  return items[index];
}

/**
 * Generate a valid combination of nature conditions.
 */
export function generateSmartSelection() {
  const season = randomChoice(SEASONS);
  const seasonIndex = SEASONS.indexOf(season);

  const timeOfDay = randomChoice([
    'day',
    'night',
  ]);

  const availableWeather =
    season === 'winter'
      ? ['clear', 'snow']
      : ['clear', 'rain', 'storm'];

  const selectedWeather =
    randomChoice(availableWeather);

  const weather = {
    ...CLEAR_WEATHER,
  };

  if (selectedWeather !== 'clear') {
    weather[selectedWeather] = true;
    weather.wind = Math.random() < 0.5;
  }

  return {
    nature: {
      time: seasonIndex / SEASON_COUNT,
      timeOfDay,
    },
    weather,
  };
}

/**
 * Apply the generated nature conditions.
 */
export function applySmartSelection() {
  const selection = generateSmartSelection();

  // Update the season before applying compatible weather.
  updateState('nature', selection.nature);
  updateState('weather', selection.weather);
}
