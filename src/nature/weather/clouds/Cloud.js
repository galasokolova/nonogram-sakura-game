import { cloudConfig } from './cloudConfig.js';

/**
 * Represents an animated procedural cloud.
 */
export class Cloud {
  constructor({ x, y, width, height, speed, noiseOffset }) {
    this.x = x;
    this.y = y;

    this.width = width;
    this.height = height;

    this.speed = speed;
    this.noiseOffset = noiseOffset;

    this.evolution = 0;
  }

  /**
   * Update cloud position and shape evolution.
   */
  update(deltaTime) {
    this.x += this.speed * deltaTime;

    this.evolution +=
      cloudConfig.shape.evolutionSpeed * deltaTime;

    const margin = this.width;

    if (this.x > 1 + margin) {
      this.x = -margin;
    }
  }

  /**
   * Generate a noise-based cloud contour.
   */
  generateContour(p, segments = 80) {
    const points = [];

    const { noiseScale, roughness } = cloudConfig.shape;

    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * p.TWO_PI;

      const cosAngle = p.cos(angle);
      const sinAngle = p.sin(angle);

      const noiseX =
        this.noiseOffset + cosAngle * noiseScale;

      const noiseY =
        this.noiseOffset + sinAngle * noiseScale;

      const noiseValue = p.noise(
        noiseX,
        noiseY,
        this.evolution
      );

      const radius =
        1 + (noiseValue - 0.5) * 2 * roughness;

      points.push({
        x: cosAngle * radius,
        y: sinAngle * radius,
      });
    }

    return points;
  }

  /**
   * Render the cloud using transparent layers.
   */
  draw(p, color) {
    const centerX = this.x * p.width;
    const centerY = this.y * p.height;

    const radiusX = (this.width * p.width) / 2;
    const radiusY = (this.height * p.height) / 2;

    const { layers, opacity } = cloudConfig.rendering;

    const contour = this.generateContour(p);

    p.push();
    p.translate(centerX, centerY);
    p.noStroke();

    for (let layer = 0; layer < layers; layer++) {
      const progress = layer / Math.max(1, layers - 1);

      const scale = p.lerp(1.2, 0.65, progress);

      const alpha =
        (255 * opacity * (0.25 + progress)) / layers;

      p.fill(...color, alpha);

      p.beginShape();

      for (const point of contour) {
        p.vertex(
          point.x * radiusX * scale,
          point.y * radiusY * scale
        );
      }

      p.endShape(p.CLOSE);
    }

    p.pop();
  }
}
