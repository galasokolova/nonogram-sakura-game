import {
  initClouds,
  updateClouds,
  drawClouds,
  destroyClouds,
} from './clouds/clouds.js';

/**
 * Initialize weather resources.
 */
export function initWeather(p) {
  initClouds(p);
}

/**
 * Update weather animation.
 */
export function updateWeather(
  p,
  seasonState,
  weatherState
) {
  updateClouds(p, seasonState, weatherState);
}

/**
 * Render atmospheric effects behind the Sakura tree.
 */
export function drawWeatherAtmosphere(p) {
  drawClouds(p);
}

/**
 * Render precipitation in front of the Sakura tree.
 */
export function drawWeatherPrecipitation() {
  // Rain and snow particles will be rendered here.
}

/**
 * Update weather resources after resizing.
 */
export function resizeWeather() {
  // Cloud coordinates are resolution-independent.
}

/**
 * Release weather resources.
 */
export function destroyWeather() {
  destroyClouds();
}
