import { cloudConfig } from './cloudConfig.js';

import {
  lerpColor,
  interpolateValues,
} from '../../seasons/interpolation.js';

let currentProfile = null;
let startProfile = null;
let targetProfile = null;

let elapsedTime = 0;

/**
 * Determine the active precipitation type.
 */
function getWeatherType(weatherState) {
  if (weatherState.storm) {
    return 'storm';
  }

  if (weatherState.rain) {
    return 'rain';
  }

  if (weatherState.snow) {
    return 'snow';
  }

  return 'clear';
}

/**
 * Calculate cloud properties for the selected weather.
 */
function createWeatherProfile(seasonState, weatherState) {
  const weatherType = getWeatherType(weatherState);

  const profile = cloudConfig.weatherProfiles[weatherType];

  const seasonalColor =
    cloudConfig.colors[seasonState.currentSeason];

  const windSpeedMultiplier = weatherState.wind
    ? cloudConfig.wind.speedMultiplier
    : 1;

  const windWidthMultiplier = weatherState.wind
    ? cloudConfig.wind.widthMultiplier
    : 1;

  return {
    widthMultiplier:
      profile.widthMultiplier * windWidthMultiplier,

    heightMultiplier: profile.heightMultiplier,

    speedMultiplier:
      profile.speedMultiplier * windSpeedMultiplier,

    opacity: profile.opacity,

    color: lerpColor(
      seasonalColor,
      profile.color,
      profile.colorBlend
    ),
  };
}

/**
 * Initialize cloud weather properties.
 */
export function initCloudWeather(seasonState, weatherState) {
  currentProfile = createWeatherProfile(
    seasonState,
    weatherState
  );

  startProfile = currentProfile;
  targetProfile = currentProfile;

  elapsedTime = cloudConfig.transition.duration;
}

/**
 * Start a transition to a new weather profile.
 */
export function setCloudWeather(seasonState, weatherState) {
  const nextProfile = createWeatherProfile(
    seasonState,
    weatherState
  );

  startProfile = currentProfile;
  targetProfile = nextProfile;

  elapsedTime = 0;
}

/**
 * Update the active weather transition.
 */
export function updateCloudWeather(deltaTime) {
  const duration = cloudConfig.transition.duration;

  if (elapsedTime >= duration) {
    return;
  }

  elapsedTime = Math.min(
    elapsedTime + deltaTime,
    duration
  );

  const amount = elapsedTime / duration;

  currentProfile = interpolateValues(
    startProfile,
    targetProfile,
    amount
  );
}

/**
 * Return the current cloud weather properties.
 */
export function getCloudWeather() {
  return currentProfile;
}

/**
 * Reset cloud weather resources.
 */
export function destroyCloudWeather() {
  currentProfile = null;
  startProfile = null;
  targetProfile = null;

  elapsedTime = 0;
}
