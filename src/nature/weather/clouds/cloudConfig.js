/**
 * Configuration for procedural cloud generation.
 */
export const cloudConfig = {
  seed: 420,

  count: 6,

  position: {
    minY: 0.1,
    maxY: 0.55,
  },

  size: {
    minWidth: 0.15,
    maxWidth: 0.35,
    minHeight: 0.035,
    maxHeight: 0.08,
  },

  movement: {
    minSpeed: 0.003,
    maxSpeed: 0.008,
  },

  shape: {
    noiseScale: 2.5,
    roughness: 0.35,
    evolutionSpeed: 0.025,
  },

  rendering: {
    layers: 12,
    opacity: 0.65,
  },

  colors: {
    spring: [250, 243, 240],
    summer: [250, 252, 255],
    autumn: [255, 237, 214],
    winter: [235, 240, 248],
  },
};
