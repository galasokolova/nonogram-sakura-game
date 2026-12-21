import p5 from 'p5';

import {
  initLandscape,
  drawLandscape,
  resizeLandscape,
  destroyLandscape,
} from './landscape/landscape.js';

import {
  getState,
  subscribe,
} from '../model/state.js';

import { getSeasonPalette } from './seasons/seasonEngine.js';

let natureInstance = null;
let unsubscribeFromState = null;

/**
 * Initialize the persistent nature environment.
 */
export function initNature() {
  if (natureInstance) {
    return natureInstance;
  }

  const container = document.getElementById('nature-layer');

  if (!container) {
    throw new Error('Nature container not found.');
  }

  let currentTime = getState().nature.time;
  let currentPalette = getSeasonPalette(currentTime);

  unsubscribeFromState = subscribe((state, group) => {
    if (group !== 'nature') {
      return;
    }

    const nextTime = state.nature.time;

    if (nextTime === currentTime) {
      return;
    }

    currentPalette = getSeasonPalette(nextTime);
    currentTime = nextTime;
  });

  const sketch = (p) => {
    p.setup = () => {
      p.createCanvas(p.windowWidth, p.windowHeight);
      p.noiseSeed(42);

      initLandscape(p, currentPalette);
    };

    p.draw = () => {
      drawLandscape(p, currentPalette);
    };

    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight, true);

      resizeLandscape(p, currentPalette);
    };
  };

  natureInstance = new p5(sketch, container);

  return natureInstance;
}

/**
 * Remove the nature environment and release its resources.
 */
export function destroyNature() {
  if (unsubscribeFromState) {
    unsubscribeFromState();
    unsubscribeFromState = null;
  }

  if (natureInstance) {
    destroyLandscape();
    natureInstance.remove();
    natureInstance = null;
  }
}
