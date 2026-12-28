import { dayNightConfig } from './dayNightConfig.js';

let moonTexture = null;

/**
 * Generate and cache a procedural lunar surface.
 */
export function initMoonTexture(p) {
  if (moonTexture) {
    return;
  }

  const config = dayNightConfig.celestial.moon;

  const {
    resolution,
    seed,
    noiseScale,
    detailScale,
    contrast,
  } = config.texture;

  moonTexture = p.createGraphics(
    resolution,
    resolution
  );

  moonTexture.pixelDensity(1);
  moonTexture.clear();
  moonTexture.loadPixels();

  const radius = resolution / 2;

  const offset = seed * 0.137;

  for (let y = 0; y < resolution; y++) {
    for (let x = 0; x < resolution; x++) {
      const nx = (x + 0.5 - radius) / radius;
      const ny = (y + 0.5 - radius) / radius;

      const distance = Math.hypot(nx, ny);

      if (distance >= 1) {
        continue;
      }

      // Project the surface onto a sphere.
      const nz = Math.sqrt(
        Math.max(0, 1 - distance * distance)
      );

      // Generate large lunar maria.
      const maria = p.noise(
        nx * noiseScale + offset,
        ny * noiseScale + offset,
        nz * noiseScale + offset
      );

      // Generate smaller surface details.
      const detail = p.noise(
        nx * detailScale + offset,
        ny * detailScale + offset,
        nz * detailScale + offset
      );

        // Limit dark regions to selected lunar maria.
        const darkRegion = Math.max(
        0,
        (0.48 - maria) / 0.48
        );

        // Preserve a bright surface with subtle details.
        const texture = Math.max(
        0,
        Math.min(
            1,
            1 - darkRegion * contrast * 3
            - detail * 0.08
        )
        );

        // Apply smooth spherical illumination.
        const lighting = 0.88 + nz * 0.12;

      const index = (x + y * resolution) * 4;

      for (let channel = 0; channel < 3; channel++) {
        const color = p.lerp(
          config.shadowColor[channel],
          config.surfaceColor[channel],
          texture
        );

        moonTexture.pixels[index + channel] =
          Math.round(color * lighting);
      }

      // Smooth the edge of the lunar disc.
      moonTexture.pixels[index + 3] =
        Math.round(
          Math.min(1, (1 - distance) * radius) * 255
        );
    }
  }

  moonTexture.updatePixels();
}

/**
 * Return the cached lunar surface.
 */
export function getMoonTexture() {
  return moonTexture;
}

/**
 * Release the lunar texture.
 */
export function destroyMoonTexture() {
  if (moonTexture) {
    moonTexture.remove();
    moonTexture = null;
  }
}
