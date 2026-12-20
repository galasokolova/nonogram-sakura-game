import p5 from 'p5';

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
    };

    p.draw = () => {
      p.background(220, 235, 230);

      const x = p.width / 2 + p.sin(p.frameCount * 0.02) * 100;
      const y = p.height / 2;

      p.noStroke();
      p.fill(220, 130, 160);
      p.circle(x, y, 80);
    };

    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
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
    natureInstance.remove();
    natureInstance = null;
  }
}
