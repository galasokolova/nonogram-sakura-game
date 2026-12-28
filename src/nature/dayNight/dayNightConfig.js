export const TIME_OF_DAY = Object.freeze({
  DAY: 'day',
  NIGHT: 'night',
});

export const dayNightConfig = {
  transitionDuration: 4,

  illumination: {
    day: 1,
    night: 0,
  },

  nightSky: {
  topColor: [8, 15, 36],
  bottomColor: [64, 81, 108],
},

  stars: {
    seed: 2712,
    count: 240,

    minRadius: 0.0004,
    maxRadius: 0.0016,

    minBrightness: 0.25,
    maxBrightness: 0.95,

    minTwinkleSpeed: 0.6,
    maxTwinkleSpeed: 2.4,
    twinkleIntensity: 0.65,

    moonAttenuationRadius: 0.18,
    moonAttenuationStrength: 0.85,

    color: [235, 242, 255],
  },

  celestial: {
    position: {
      x: 0.67,
      y: 0.20,
    },

    sun: {
      radius: 0.035,

      coreColor: [255, 255, 240],
      surfaceColor: [255, 246, 205],

      seasons: {
        spring: {
          glowRadius: 0.24,
          glowOpacity: 0.80,
          glowColor: [242, 240, 223],
        },

        summer: {
          glowRadius: 0.36,
          glowOpacity: 0.95,
          glowColor: [255, 240, 223],
        },

        autumn: {
          glowRadius: 0.28,
          glowOpacity: 0.85,
          glowColor: [255, 235, 244],
        },

        winter: {
          glowRadius: 0.12,
          glowOpacity: 0.65,
          glowColor: [255, 225, 155],
        },
      },
    },

    moon: {
        radius: 0.035,

        glowRadius: 0.24,
        glowOpacity: 0.80,

        surfaceColor: [255, 246, 222],
        shadowColor: [175, 158, 135],
        glowColor: [255, 225, 180],

        texture: {
            resolution: 256,
            seed: 2712,
            noiseScale: 0.3,
            detailScale: 22,
            contrast: 0.30,
        },
    },
  },
};
