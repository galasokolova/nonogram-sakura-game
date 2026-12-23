import p5 from 'p5';

import {
  initLandscape,
  drawLandscape,
  resizeLandscape,
  destroyLandscape,
} from './landscape/landscape.js';

import { getState, subscribe } from '../model/state.js';
import { getSeasonState } from './seasons/seasonEngine.js';

import { initSakura, drawSakura, destroySakura } from './sakura/sakura.js';

let natureInstance = null;
let unsubscribeFromState = null;

export function initNature() {
  if (natureInstance) {
    return natureInstance;
  }

  const container = document.getElementById('nature-layer');

  if (!container) {
    throw new Error('Nature container not found.');
  }

  let currentTime = getState().nature.time;
  let seasonState = getSeasonState(currentTime);

  unsubscribeFromState = subscribe((state, group) => {
    if (group !== 'nature') {
      return;
    }

    const nextTime = state.nature.time;

    if (nextTime === currentTime) {
      return;
    }

    seasonState = getSeasonState(nextTime);
    currentTime = nextTime;
  });

  const sketch = (p) => {
    p.setup = () => {
      p.createCanvas(p.windowWidth, p.windowHeight);
      p.noiseSeed(42);

      initLandscape(p);
      initSakura();
    };

    p.draw = () => {
      drawLandscape(p, seasonState);
      drawSakura(p);
    };

    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight, true);

      resizeLandscape(p);
    };
  };

  natureInstance = new p5(sketch, container);

  return natureInstance;
}

export function destroyNature() {
  if (unsubscribeFromState) {
    unsubscribeFromState();
    unsubscribeFromState = null;
  }

  if (natureInstance) {
    destroySakura();
    destroyLandscape();

    natureInstance.remove();
    natureInstance = null;
  }
}
