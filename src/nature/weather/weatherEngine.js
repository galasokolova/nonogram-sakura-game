import {
  initSnow,
  updateSnow,
  drawSnow,
  getSnowIntensity,
  destroySnow,
} from './snow/snow.js';

import { drawSnowHaze } from './snow/snowHaze.js';

import {
  initClouds,
  updateClouds,
  drawClouds,
  destroyClouds,
} from './clouds/clouds.js';

import {
  initRain,
  updateRain,
  drawRain,
  getRainIntensity,
  destroyRain,
} from './rain/rain.js';

import {
  initRainRipples,
  updateRainRipples,
  drawRainRipples,
  destroyRainRipples,
} from './rain/rainRipples.js';

import {
  resetLightning,
  updateLightning,
  drawLightning,
} from './lightning/lightning.js';

/**
 * Initialize weather resources.
 */
export function initWeather() {
  initClouds();
  initRain();
  initSnow();
  initRainRipples();
  resetLightning();
}

/**
 * Update weather animation.
 */
export function updateWeather(
  p,
  seasonState,
  weatherState,
  wind
) {
  const deltaTime = Math.min(p.deltaTime / 1000, 0.1);

  updateClouds(p, seasonState, weatherState, wind);
  updateRain(p, weatherState, wind);

  updateLightning(
    deltaTime,
    seasonState.currentSeason !== 'winter' &&
      weatherState.storm
  );

  updateSnow(
    deltaTime,
    seasonState.currentSeason === 'winter' &&
      weatherState.snow,
    wind
  );

  updateRainRipples(deltaTime, getRainIntensity());
}

/**
 * Render atmospheric effects behind the Sakura tree.
 */
export function drawWeatherAtmosphere(p, dayNightState) {
  drawClouds(p, dayNightState);
  drawLightning(p);
  drawRainRipples(p);

  drawSnowHaze(
    p,
    getSnowIntensity(),
    dayNightState
  );
}

/**
 * Render precipitation in front of the Sakura tree.
 */
export function drawWeatherPrecipitation(p) {
  drawRain(p);
  drawSnow(p);
}

/**
 * Update weather resources after resizing.
 */
export function resizeWeather() {
  // Weather coordinates are resolution-independent.
}

/**
 * Release weather resources.
 */
export function destroyWeather() {
  resetLightning();
  destroyRainRipples();
  destroyRain();
  destroySnow();
  destroyClouds();
}
