import p5 from 'p5';
import {
  initLandscape,
  drawLandscape,
  resizeLandscape,
  destroyLandscape,
} from './landscape/landscape.js';

let natureInstance = null;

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

  const sketch = (p) => {
    p.setup = () => {
      p.createCanvas(p.windowWidth, p.windowHeight);
      p.noiseSeed(42);
      initLandscape(p);
    };

    p.draw = () => {
      drawLandscape(p);
    };

    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight, true);
      resizeLandscape(p);
    };
  };

  natureInstance = new p5(sketch, container);

  return natureInstance;
}

/**
 * Remove the nature environment and release its resources.
 */
export function destroyNature() {
  if (natureInstance) {
    destroyLandscape();
    natureInstance.remove();
    natureInstance = null;
  }
}
