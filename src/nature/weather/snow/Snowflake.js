import { texture } from '../../../gpu/scene.js';
import {
  SPARKLE_CONFIG,
  createSparkleCycle,
  getSparkleIntensity,
  getLightInfluence,
} from '../sparkles/precipitationSparkles.js';

export function ellipseSprite(soft) {
  const canvas = texture(32,32);
  canvas.width = canvas.height = 32;

  const ctx = canvas.drawingContext;
  ctx.translate(16, 16);
  ctx.scale(1, 0.73);

  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 16);
  gradient.addColorStop(0, 'white');
  gradient.addColorStop(soft ? 0.15 : 0.75, 'white');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(-16, -16, 32, 32);

  return canvas;
}

export class Snowflake {
  constructor(layer, random, sprite) {
    this.sprite = sprite;
    this.x = random();
    this.y = random();
    this.radius = layer.radius * (0.68 + 0.32 * random());
    this.speed = layer.speed * (0.75 + 0.5 * random());
    this.opacity = layer.opacity;
    this.phase = random() * Math.PI * 2;
    this.angle = random() * Math.PI * 2;
    this.spin = (random() - 0.5) * 1.6;
    this.depth =
      layer.minDepth +
      Math.random() *
        (layer.maxDepth - layer.minDepth);

    this.sparkle = createSparkleCycle();
  }

  update(dt, wind) {
    this.phase += dt * (0.7 + this.speed * 5);
    this.angle += dt * this.spin;
    this.x += dt * this.speed * (0.32 * Math.sin(this.phase) + 1.55 * wind);
    this.y += dt * this.speed;

    if (this.x > 1.04) this.x -= 1.08;
    if (this.x < -0.04) this.x += 1.08;
    if (this.y > 1.05) this.y -= 1.1;
  }

  draw(ctx, width, height, intensity, time = 0) {
    const settings = SPARKLE_CONFIG.snow;

    const illumination = getLightInfluence(
      this.x,
      this.y,
      this.depth,
      width,
      height
    );

    const baseBrightness =
      settings.baseBrightness * illumination;

    const flash = getSparkleIntensity(
      time,
      this.sparkle,
      illumination
    );

    const brightness = Math.min(
      1,
      baseBrightness +
        flash * settings.flashBrightness
    );

    const r = this.radius;

    ctx.save();

    ctx.translate(
      this.x * width,
      this.y * height
    );

    ctx.rotate(this.angle);

    ctx.globalAlpha =
      intensity *
      (
        this.opacity +
        (1 - this.opacity) * brightness
      );

    ctx.drawImage(
      this.sprite,
      -r,
      -r,
      r * 2,
      r * 2
    );

    ctx.restore();

    // Render a brief bright sparkle.
    if (flash > 0) {
      const glowRadius =
        r * settings.sizeMultiplier;

      ctx.save();

      ctx.globalAlpha = flash * intensity;

      ctx.drawImage(
        this.sprite,
        this.x * width - glowRadius,
        this.y * height - glowRadius,
        glowRadius * 2,
        glowRadius * 2
      );

      ctx.restore();
    }
  }
}
