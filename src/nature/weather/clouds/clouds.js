import { Cloud } from './Cloud.js';
import { cloudConfig } from './cloudConfig.js';

let clouds = [];

/**
 * Initialize the procedural cloud collection.
 */
export function initClouds(p) {
  clouds = [];

  p.randomSeed(cloudConfig.seed);

  for (let i = 0; i < cloudConfig.count; i++) {
    const cloud = new Cloud({
      x: (i + 0.5) / cloudConfig.count,

      y: p.random(
        cloudConfig.position.minY,
        cloudConfig.position.maxY
      ),

      width: p.random(
        cloudConfig.size.minWidth,
        cloudConfig.size.maxWidth
      ),

      height: p.random(
        cloudConfig.size.minHeight,
        cloudConfig.size.maxHeight
      ),

      speed: p.random(
        cloudConfig.movement.minSpeed,
        cloudConfig.movement.maxSpeed
      ),

      noiseOffset: p.random(100, 1000),
    });

    clouds.push(cloud);
  }
}

/**
 * Update all cloud instances.
 */
export function updateClouds(p) {
  const deltaTime = Math.min(p.deltaTime / 1000, 0.1);

  for (const cloud of clouds) {
    cloud.update(deltaTime);
  }
}

/**
 * Render all cloud instances.
 */
export function drawClouds(p, seasonState) {
  const color =
    cloudConfig.colors[seasonState.currentSeason];

  for (const cloud of clouds) {
    cloud.draw(p, color);
  }
}

/**
 * Release cloud resources.
 */
export function destroyClouds() {
  clouds = [];
}
