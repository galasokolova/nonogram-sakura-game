import { RainDrop } from './RainDrop.js';
import { rainConfig } from './rainConfig.js';

import { createSeededRandom } from '../../sakura/seededRandom.js';
import { interpolateValues } from '../../seasons/interpolation.js';

let particles = [];

let currentProfile = null;
let startProfile = null;
let targetProfile = null;

let previousWeatherKey = null;
let elapsedTime = 0;

/**
 * Calculate rain properties for the active weather.
 */
function createRainProfile(weatherState) {
  const type = weatherState.storm
    ? 'storm'
    : weatherState.rain
      ? 'rain'
      : 'clear';

  return {
    ...rainConfig.profiles[type],

  };
}

/**
 * Initialize the rain particle collection.
 */
export function initRain() {
  const random = createSeededRandom(rainConfig.seed);

  particles = Array.from(
    { length: rainConfig.maxParticles },
    () => new RainDrop(random)
  );

  previousWeatherKey = null;

  currentProfile = null;
  startProfile = null;
  targetProfile = null;

  elapsedTime = 0;
}

/**
 * Synchronize rain properties with the weather state.
 */
function syncRainWeather(weatherState) {
  const key = [
    weatherState.rain,
    weatherState.storm,
  ].join(':');

  if (key === previousWeatherKey) {
    return;
  }

  const nextProfile = createRainProfile(weatherState);

  if (previousWeatherKey === null) {
    currentProfile = nextProfile;
    startProfile = nextProfile;
    targetProfile = nextProfile;

    elapsedTime = rainConfig.transition.duration;
  } else {
    startProfile = currentProfile;
    targetProfile = nextProfile;

    elapsedTime = 0;
  }

  previousWeatherKey = key;
}

/**
 * Update the rain weather transition.
 */
function updateRainProfile(deltaTime) {
  const duration = rainConfig.transition.duration;

  if (elapsedTime >= duration) {
    return;
  }

  elapsedTime = Math.min(
    elapsedTime + deltaTime,
    duration
  );

  currentProfile = interpolateValues(
    startProfile,
    targetProfile,
    elapsedTime / duration
  );
}

/**
 * Update the rain particle system.
 */
export function updateRain(p, weatherState, wind) {
  syncRainWeather(weatherState);

  const deltaTime = Math.min(
    p.deltaTime / 1000,
    0.1
  );

  updateRainProfile(deltaTime);
  const { normalDrift, strongDrift } = rainConfig.wind;
  currentProfile.windDrift = normalDrift + wind * (strongDrift - normalDrift);

  if (currentProfile.intensity <= 0) {
    return;
  }

  for (const particle of particles) {
    particle.update(
      deltaTime,
      currentProfile.speedMultiplier,
      currentProfile.windDrift
    );
  }
}

/**
 * Render the active rain particles.
 */
export function drawRain(
  p,
  dayNightState = { nightlight: 0 }
  ) {
  if (
    !currentProfile ||
    currentProfile.intensity <= 0
  ) {
    return;
  }

  const visibleCount =
    particles.length * currentProfile.intensity;

  const time = p.millis() / 1000;
  p.push();
  p.strokeCap(p.ROUND);

  for (
    let i = 0;
    i < Math.ceil(visibleCount);
    i++
  ) {
    const visibility = Math.min(
      1,
      visibleCount - i
    );

    particles[i].draw(
      p,
      currentProfile.speedMultiplier,
      currentProfile.windDrift,
      visibility,
      dayNightState.nightlight,
      time
    );
  }

  p.pop();
}

/**
 * Return the current interpolated rain intensity.
 */
export function getRainIntensity() {
  return currentProfile?.intensity ?? 0;
}

/**
 * Release rain resources.
 */
export function destroyRain() {
  particles = [];

  currentProfile = null;
  startProfile = null;
  targetProfile = null;

  previousWeatherKey = null;
  elapsedTime = 0;
}
