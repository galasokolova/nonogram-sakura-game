import { rainConfig } from './rainConfig.js';

import { lerpNumber } from '../../seasons/interpolation.js';

/**
 * Represents an individual rain particle.
 */
export class RainDrop {
  constructor(random) {
    this.random = random;

    this.reset(true);
  }

  /**
   * Initialize or recycle the particle.
   */
  reset(initial = false) {
    const { particle } = rainConfig;

    this.depth = this.random();

    this.x = this.random();

    this.y = initial
      ? this.random()
      : -this.random() * 0.15;

    this.speed = lerpNumber(
      particle.minSpeed,
      particle.maxSpeed,
      this.depth
    );

    this.length = lerpNumber(
      particle.minLength,
      particle.maxLength,
      this.depth
    );

    this.weight = lerpNumber(
      particle.minWeight,
      particle.maxWeight,
      this.depth
    );

    this.opacity = lerpNumber(
      particle.minOpacity,
      particle.maxOpacity,
      this.depth
    );
  }

  /**
   * Update particle position.
   */
  update(deltaTime, speedMultiplier, windDrift) {
    this.x += windDrift * deltaTime;

    this.y +=
      this.speed * speedMultiplier * deltaTime;

    if (this.y > 1.05) {
      this.reset();
    }

    if (this.x > 1.05) {
      this.x = -0.05;
    }
  }

  /**
   * Render the rain particle.
   */
  draw(p, speedMultiplier, windDrift, visibility) {
    const x = this.x * p.width;
    const y = this.y * p.height;

    const length =
      this.length * p.height * speedMultiplier;

    const angle = Math.atan2(
      windDrift * p.width,
      this.speed * speedMultiplier * p.height
    );

    const endX = x - Math.sin(angle) * length;
    const endY = y - Math.cos(angle) * length;

    p.stroke(
      ...rainConfig.color,
      this.opacity * visibility
    );

    p.strokeWeight(this.weight);

    p.line(x, y, endX, endY);
  }
}
