import { cloudConfig } from './cloudConfig.js';

const TEXTURE_SIZE = 128;
const TEXTURE_EXTENT = 1.7;
const TEXTURE_UPDATE_INTERVAL = 0.5;

/**
 * Represents an animated procedural cloud with a cached texture.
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

    // Each cloud owns a reusable texture.
    this.texture = document.createElement('canvas');
    this.texture.width = TEXTURE_SIZE;
    this.texture.height = TEXTURE_SIZE;

    this.textureContext = this.texture.getContext('2d');

    // Stagger texture updates across cloud instances.
    this.textureAge =
      (noiseOffset % 1) * TEXTURE_UPDATE_INTERVAL;

    this.textureReady = false;
  }

  /**
   * Update cloud position and shape evolution.
   */
  update(deltaTime, weatherProfile) {
    const speed =
      this.speed * weatherProfile.speedMultiplier;

    this.x = (this.x + speed * deltaTime) % 1;

    this.evolution +=
      cloudConfig.shape.evolutionSpeed * deltaTime;

    this.textureAge += deltaTime;
  }

  /**
   * Generate a noise-based cloud contour.
   */
  generateContour(p, segments = 60) {
    const points = [];

    const { noiseScale, roughness } = cloudConfig.shape;

    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * p.TWO_PI;

      const cosAngle = Math.cos(angle);
      const sinAngle = Math.sin(angle);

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
   * Regenerate the cached procedural cloud texture.
   */
  updateTexture(p, weatherProfile) {
    const ctx = this.textureContext;

    const { layers } = cloudConfig.rendering;
    const { color, opacity, density } = weatherProfile;

    const contour = this.generateContour(p);

    const center = TEXTURE_SIZE / 2;
    const radius = center / TEXTURE_EXTENT;

    ctx.clearRect(
      0,
      0,
      TEXTURE_SIZE,
      TEXTURE_SIZE
    );

    const [red, green, blue] = color;

    for (let layer = 0; layer < layers; layer++) {
      const progress =
        layer / Math.max(1, layers - 1);

      const scale =
        1.2 + (0.65 - 1.2) * progress;

      const alpha = Math.min(
        1,
        (opacity * density *
          (0.25 + progress)) / layers
      );

      ctx.fillStyle =
        `rgba(${red}, ${green}, ${blue}, ${alpha})`;

      ctx.beginPath();

      for (let i = 0; i < contour.length; i++) {
        const point = contour[i];

        const x =
          center + point.x * radius * scale;

        const y =
          center + point.y * radius * scale;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.closePath();
      ctx.fill();
    }

    if (this.textureReady) {
      this.textureAge %= TEXTURE_UPDATE_INTERVAL;
    }

    this.textureReady = true;
  }

  /**
   * Render the cached cloud with seamless horizontal wrapping.
   */
  draw(p, weatherProfile) {
    if (
      !this.textureReady ||
      this.textureAge >= TEXTURE_UPDATE_INTERVAL
    ) {
      this.updateTexture(p, weatherProfile);
    }

    const centerX = this.x * p.width;
    const centerY = this.y * p.height;

    const radiusX =
      (this.width *
        weatherProfile.widthMultiplier *
        p.width) / 2;

    const radiusY =
      (this.height *
        weatherProfile.heightMultiplier *
        p.height) / 2;

    const extent =
      radiusX * 1.2 *
      (1 + cloudConfig.shape.roughness);

    const textureWidth =
      radiusX * TEXTURE_EXTENT * 2;

    const textureHeight =
      radiusY * TEXTURE_EXTENT * 2;

    const ctx = p.drawingContext;

    const drawAt = (x) => {
      ctx.drawImage(
        this.texture,
        x - textureWidth / 2,
        centerY - textureHeight / 2,
        textureWidth,
        textureHeight
      );
    };

    // Render the main cloud.
    drawAt(centerX);

    // Render wrapped copies across the left edge.
    for (
      let x = centerX - p.width;
      x + extent > 0;
      x -= p.width
    ) {
      drawAt(x);
    }

    // Render wrapped copies across the right edge.
    for (
      let x = centerX + p.width;
      x - extent < p.width;
      x += p.width
    ) {
      drawAt(x);
    }
  }

  /**
   * Release cached texture resources.
   */
  destroy() {
    this.texture.width = 0;
    this.texture.height = 0;

    this.textureContext = null;
    this.texture = null;
    this.textureReady = false;
  }
}
