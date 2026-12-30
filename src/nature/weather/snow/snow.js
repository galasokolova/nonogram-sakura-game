import { createSeededRandom } from '../../sakura/seededRandom.js';
import { Snowflake, ellipseSprite } from './Snowflake.js';
import { layers } from './snowConfig.js';

let flakes = [];
let intensity = 0;
export function initSnow() {

  const random = createSeededRandom(642);
  const regular = ellipseSprite(false);
  const soft = ellipseSprite(true);

  flakes = layers.flatMap((layer) =>
    Array.from(
      { length: layer.count },
      () => new Snowflake(layer, random, layer.soft ? soft : regular)
    )
  );

  intensity = 0;
}

export function updateSnow(dt, active, wind) {
  intensity = Math.max(0, Math.min(1, intensity + (active ? dt : -dt) / 3));
  if (intensity) for (const flake of flakes) flake.update(dt, wind);
}

export function getSnowIntensity() {
  return intensity * intensity * (3 - 2 * intensity);
}

export function drawSnow(p) {
  const alpha = getSnowIntensity();

  if (!alpha) return;

  const time = p.millis() / 1000;

  for (const flake of flakes) {
    flake.draw(
      p.drawingContext,
      p.width,
      p.height,
      alpha,
      time
    );
  }
}

export function destroySnow() {
  flakes = [];
  intensity = 0;
}
