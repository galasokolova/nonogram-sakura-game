/**
 * Configuration for the rain particle system.
 */
export const rainConfig = {
  seed: 731,

  maxParticles: 600,

  profiles: {
    clear: {
      intensity: 0,
      speedMultiplier: 1,
    },

    rain: {
      intensity: 0.45,
      speedMultiplier: 1,
    },

    storm: {
      intensity: 1,
      speedMultiplier: 1.5,
    },
  },

  particle: {
    minSpeed: 0.45,
    maxSpeed: 0.95,

    minLength: 0.006,
    maxLength: 0.018,

    minWeight: 0.55,
    maxWeight: 0.85,

    minOpacity: 25,
    maxOpacity: 90,
  },

  wind: {
    normalDrift: 0.025,
    strongDrift: 0.35,
  },

  color: [205, 220, 235],

  ripples: {
    seed: 932,

    maxParticles: 180,
    spawnRate: 140,

    minLifetime: 0.6,
    maxLifetime: 1.2,

    minRadius: 0.002,
    maxRadius: 0.06,

    perspectivePower: 1.5,
    verticalScale: 0.25,

    opacity: 0.55,
    lineWidth: 0.8,

    lightColor: [215, 230, 240],
    shadowColor: [65, 95, 115],
  },

  transition: {
    duration: 3,
  },
};
