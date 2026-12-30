import { Cloud } from './Cloud.js';
import { cloudConfig } from './cloudConfig.js';

import { createSeededRandom } from '../../sakura/seededRandom.js';

import {
  initCloudWeather,
  setCloudWeather,
  updateCloudWeather,
  getCloudWeather,
  destroyCloudWeather,
} from './cloudWeather.js';

let clouds = [];
let previousWeatherKey = null;
let cloudBuffer = null;

/**
 * Generate a random number within the specified range.
 */
function randomRange(random, min, max) {
  return min + random() * (max - min);
}

/**
 * Generate a key representing the active weather conditions.
 */
function getWeatherKey(seasonState, weatherState) {
  return [
    seasonState.currentSeason,
    weatherState.rain,
    weatherState.storm,
    weatherState.snow,
    weatherState.wind,
  ].join(':');
}

/**
 * Create or resize the reusable cloud graphics buffer.
 */
function ensureCloudBuffer(p) {
  if (!cloudBuffer) {
    cloudBuffer = p.createGraphics(p.width, p.height);
    cloudBuffer.pixelDensity(1);
    return;
  }

  if (
    cloudBuffer.width !== p.width ||
    cloudBuffer.height !== p.height
  ) {
    cloudBuffer.resizeCanvas(p.width, p.height);
  }
}

/**
 * Initialize the procedural cloud collection.
 */
export function initClouds() {
  clouds = [];
  previousWeatherKey = null;

  const random = createSeededRandom(cloudConfig.seed);

  for (let i = 0; i < cloudConfig.count; i++) {
    const cloud = new Cloud({
      x: (i + 0.5) / cloudConfig.count,

      y: randomRange(
        random,
        cloudConfig.position.minY,
        cloudConfig.position.maxY
      ),

      width: randomRange(
        random,
        cloudConfig.size.minWidth,
        cloudConfig.size.maxWidth
      ),

      height: randomRange(
        random,
        cloudConfig.size.minHeight,
        cloudConfig.size.maxHeight
      ),

      speed: randomRange(
        random,
        cloudConfig.movement.minSpeed,
        cloudConfig.movement.maxSpeed
      ),

      noiseOffset: randomRange(random, 100, 1000),
    });

    clouds.push(cloud);
  }

  const upper = cloudConfig.upperClouds;

  for (let i = 0; i < upper.count; i++) {
    clouds.push(
      new Cloud({
        x: (i + 0.5) / upper.count,

        y: randomRange(random, upper.minY, upper.maxY),

        width: randomRange(
          random,
          cloudConfig.size.minWidth,
          cloudConfig.size.maxWidth
        ),

        height: randomRange(
          random,
          cloudConfig.size.minHeight,
          cloudConfig.size.maxHeight
        ),

        speed: randomRange(
          random,
          cloudConfig.movement.minSpeed,
          cloudConfig.movement.maxSpeed
        ),

        noiseOffset: randomRange(random, 100, 1000),
      })
    );
  }
}

/**
 * Synchronize cloud properties with the active weather.
 */
function syncCloudWeather(seasonState, weatherState) {
  const weatherKey = getWeatherKey(
    seasonState,
    weatherState
  );

  if (weatherKey === previousWeatherKey) {
    return;
  }

  if (previousWeatherKey === null) {
    initCloudWeather(seasonState, weatherState);
  } else {
    setCloudWeather(seasonState, weatherState);
  }

  previousWeatherKey = weatherKey;
}

/**
 * Update all cloud instances.
 */
export function updateClouds(
  p,
  seasonState,
  weatherState,
  wind
) {
  syncCloudWeather(seasonState, weatherState);

  const deltaTime = Math.min(p.deltaTime / 1000, 0.1);

  updateCloudWeather(deltaTime);

  const weatherProfile = { ...getCloudWeather() };
  weatherProfile.speedMultiplier *= 1 + wind * (cloudConfig.wind.speedMultiplier - 1);

  for (const cloud of clouds) {
    cloud.update(deltaTime, weatherProfile);
  }
}

/**
 * Render all cloud instances.
 */
/**
 * Render procedural clouds into a reusable graphics buffer.
 */
export function renderCloudBuffer(
  p,
  dayNightState = { nightlight: 0 }
) {
  const weatherProfile = getCloudWeather();

  if (!weatherProfile) return;

  ensureCloudBuffer(p);

  cloudBuffer.clear();

  const nightlight = dayNightState.nightlight;

  const illuminatedProfile = nightlight > 0
    ? {
        ...weatherProfile,

        color: weatherProfile.color.map(
          (channel, index) =>
            Math.max(
              0,
              channel * (1 - nightlight * 0.67) +
                [1, 4, 12][index] * nightlight
            )
        ),

        opacity:
          weatherProfile.opacity *
          (1 - nightlight * 0.1),
      }
    : weatherProfile;

  for (const cloud of clouds) {
    cloud.draw(cloudBuffer, illuminatedProfile);
  }
}

/**
 * Render the cached cloud image.
 */
export function drawClouds(p) {
  if (!cloudBuffer) return;

  p.image(cloudBuffer, 0, 0);
}

/**
 * Return the current cloud graphics buffer.
 */
export function getCloudBuffer() {
  return cloudBuffer;
}

/**
 * Release cloud resources.
 */
/**
 * Release cloud resources.
 */
export function destroyClouds() {
  for (const cloud of clouds) {
    cloud.destroy();
  }

  clouds = [];
  previousWeatherKey = null;

  if (cloudBuffer) {
    cloudBuffer.remove();
    cloudBuffer = null;
  }

  destroyCloudWeather();
}
