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

  weatherProfiles: {
    clear: {
      widthMultiplier: 1.0,
      heightMultiplier: 1.0,
      speedMultiplier: 1.0,
      opacity: 0.65,
      color: [255, 255, 255],
      colorBlend: 0,
    },

    rain: {
      widthMultiplier: 1.65,
      heightMultiplier: 1.8,
      speedMultiplier: 1.3,
      opacity: 0.9,
      color: [110, 125, 145],
      colorBlend: 0.8,
    },

    storm: {
      widthMultiplier: 2.3,
      heightMultiplier: 2.6,
      speedMultiplier: 2.0,
      opacity: 1.0,
      color: [55, 65, 85],
      colorBlend: 0.95,
    },

    snow: {
      widthMultiplier: 2.8,
      heightMultiplier: 3.2,
      speedMultiplier: 0.6,
      opacity: 1.0,
      color: [205, 207, 215],
      colorBlend: 0.9,
    },
  },

  wind: {
    speedMultiplier: 3.0,
    widthMultiplier: 1.25,
  },

  transition: {
    duration: 4.0,
  },
};
