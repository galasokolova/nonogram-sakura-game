import { createWind } from './wind.js';
import p5 from 'p5';

import {
  initLandscape,
  drawLandscape,
  resizeLandscape,
  destroyLandscape,
} from './landscape/landscape.js';

import { getState, subscribe } from '../model/state.js';
import { getSeasonState } from './seasons/seasonEngine.js';

import {
  initSakura,
  drawSakura,
  resizeSakura,
  destroySakura,
} from './sakura/sakura.js';

import {
  initWeather,
  updateWeather,
  drawWeatherAtmosphere,
  drawWeatherPrecipitation,
  resizeWeather,
  destroyWeather,
} from './weather/weatherEngine.js';

import {
  createDayNightEngine,
} from './dayNight/dayNightEngine.js';

let natureInstance = null;
let unsubscribeFromState = null;

let resizeTimeout = null;

const RESIZE_DELAY = 200;

export function initNature() {
  if (natureInstance) {
    return natureInstance;
  }

  const container = document.getElementById('nature-layer');

  if (!container) {
    throw new Error('Nature container not found.');
  }

  const updateWind = createWind();
  const initialState = getState();
  const dayNightEngine = createDayNightEngine(initialState.nature.timeOfDay);

  let currentTime = initialState.nature.time;
  let seasonState = getSeasonState(currentTime);
  let weatherState = initialState.weather;

  unsubscribeFromState = subscribe((state, group) => {
    if (group === 'weather') {
      weatherState = state.weather;
      return;
    }

    if (group !== 'nature') {
      return;
    }

    // Update the target time of day independently.
    dayNightEngine.setTimeOfDay(
      state.nature.timeOfDay
    );

    const nextTime = state.nature.time;

    if (nextTime === currentTime) {
      return;
    }

    seasonState = getSeasonState(nextTime);
    currentTime = nextTime;
  });

  const sketch = (p) => {

    let performanceStart = 0;
    let performanceFrames = 0;


    p.setup = () => {

      p.pixelDensity(1);
      p.createCanvas(p.windowWidth, p.windowHeight);
      p.noiseSeed(42);

      initLandscape(p);
      initSakura(p);
      initWeather(p);
    };

    p.draw = () => {
        const dt = Math.min(p.deltaTime / 1000, 0.1);

        const wind = updateWind(
          dt,
          weatherState.wind
        );

        const dayNightState = dayNightEngine.update(dt);

        updateWeather(
          p,
          seasonState,
          weatherState,
          wind
        );

        drawLandscape(
          p,
          seasonState,
          dayNightState,
          weatherState,
          wind
        );

        drawWeatherAtmosphere(p, dayNightState);

        drawSakura(
          p,
          seasonState,
          dt,
          wind,
          dayNightState
        );

        drawWeatherPrecipitation(p, dayNightState);

              // Measure the average frame rate over five seconds.
              const now = performance.now();

              if (performanceStart === 0) {
                performanceStart = now;
                performanceFrames = 0;
              } else {
                performanceFrames++;

                const elapsed = now - performanceStart;

                if (elapsed >= 5000) {
                  const averageFPS =
                    (performanceFrames * 1000) / elapsed;

                  console.log(
                    `[Performance] Average FPS: ${averageFPS.toFixed(1)}`
                  );

                  performanceStart = now;
                  performanceFrames = 0;
                }
              }
    };

    p.windowResized = () => {
      clearTimeout(resizeTimeout);

      resizeTimeout = setTimeout(() => {
        resizeTimeout = null;

        if (
          p.width === p.windowWidth &&
          p.height === p.windowHeight
        ) {
          return;
        }

        p.resizeCanvas(
          p.windowWidth,
          p.windowHeight,
          true
        );

        resizeLandscape(p);
        resizeSakura(p);
        resizeWeather(p);
      }, RESIZE_DELAY);
    };
  };

  natureInstance = new p5(sketch, container);

  return natureInstance;
}

export function destroyNature() {
  if (resizeTimeout !== null) {
    clearTimeout(resizeTimeout);
    resizeTimeout = null;
  }

  if (unsubscribeFromState) {
    unsubscribeFromState();
    unsubscribeFromState = null;
  }

  if (natureInstance) {
    destroyWeather();
    destroySakura();
    destroyLandscape();

    natureInstance.remove();
    natureInstance = null;
  }
}
