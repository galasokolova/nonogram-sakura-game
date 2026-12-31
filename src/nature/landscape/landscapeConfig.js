export const landscapeConfig = {
  horizon: 0.68,

  shoreline: {
    height: 0.006,
    roughness: 0.006,
    frequency: 12,
    seed: 127,

    groundColor: [130, 145, 145],

    forest: {
      distant: {
        count: 800,
        minHeight: 0.002,
        maxHeight: 0.035,
        color: [145, 138, 158],
        colorVariation: 10,
        opacity: 0.3,
      },

      near: {
        count: 750,
        minHeight: 0.002,
        maxHeight: 0.03,
        color: [118, 158, 135],
        colorVariation: 8,
        opacity: 0.3,
      },

      firstLine: {
        count: 250,
        minHeight: 0.001,
        maxHeight: 0.032,
        color: [21, 43, 33],
        colorVariation: 8,
        opacity: 0.4,
      },
    },
  },

  lake: {
    horizonColor: [185, 200, 210],
    foregroundColor: [105, 145, 165],

    reflection: {
      opacity: 0.55,
      verticalScale: 1.0,

      distortion: {
        amplitude: 0.02,
        frequency: 15,
        speed: 0.35,
        stripHeight: 2,
      },
    },

    cloudReflection: {
      opacity: 0.65,
      verticalScale: 0.48,

      distortion: {
        amplitude: 0.025,
        frequency: 15,
        speed: 0.35,
        stripHeight: 3,
      },
    },

    ripples: {
      count: 380,
      seed: 160,
      minWidth: 0.008,
      maxWidth: 0.12,
      speed: 0.8,
      opacity: 0.5,
      lightColor: [182, 211, 240],
      shadowColor: [65, 100, 125],
      minThickness: 1.6,
      maxThickness: 5.5,
    },
  },

  mist: {
    height: 0.75,
    opacity: 0.8,
    speed: 0.5,

    colors: {
      spring: [200, 214, 224],
      summer: [183, 210, 224],
      autumn: [216, 199, 181],
      winter: [222, 231, 240],
    },

    nightColor: [48, 62, 85],
  },

  mountain: {
    peakX: 0.78,
    peakY: 0.38,

    color: [130, 145, 170],
    lightColor: [175, 185, 202],
    shadowColor: [95, 110, 140],

    snow: {
      coverage: 0.4,
      roughness: 0.12,
      lightColor: [250, 245, 240],
      shadowColor: [185, 198, 218],
    },

    ridges: {
      count: 150,
      seed: 42,
      roughness: 0.025,

      lightColor: [220, 225, 235],
      shadowColor: [45, 60, 85],

      regions: [
        // Upper mountain regions
        { x: 0.78, y: 0.38, left: 0.25, right: 1.0 },
        { x: 0.74, y: 0.43, left: 0.2, right: 0.79 },
        { x: 0.82, y: 0.44, left: 0.78, right: 1.0 },

        // Middle mountain regions
        { x: 0.66, y: 0.49, left: 0.08, right: 0.72 },
        { x: 0.76, y: 0.51, left: 0.58, right: 0.87 },
        { x: 0.84, y: 0.48, left: 0.72, right: 1.0 },
        { x: 0.58, y: 0.54, left: 0.05, right: 0.58 },

        {
          x: 0.88,
          y: 0.54,
          left: 0.82,
          right: 1.0,
          widthScale: 1.8,
          opacityScale: 1.5,
          densityScale: 1.4,
        },

        // Lower mountain regions
        { x: 0.48, y: 0.59, left: 0.0, right: 0.48 },
        { x: 0.64, y: 0.59, left: 0.42, right: 0.74 },
        { x: 0.79, y: 0.58, left: 0.68, right: 0.91 },

        {
          x: 0.92,
          y: 0.57,
          left: 0.85,
          right: 1.0,
          widthScale: 2.0,
          opacityScale: 1.6,
          densityScale: 1.5,
        },

        // Diagonal ridges along the right mountain slope
        {
          x: 0.81,
          y: 0.415,
          left: 0.87,
          right: 0.95,
          endY: 0.59,
          curvature: 1.0,
          widthScale: 1.5,
          opacityScale: 1.4,
        },
        {
          x: 0.85,
          y: 0.45,
          left: 0.91,
          right: 1.02,
          endY: 0.62,
          curvature: 1.0,
          widthScale: 1.6,
          opacityScale: 1.5,
        },
        {
          x: 0.9,
          y: 0.49,
          left: 0.96,
          right: 1.08,
          endY: 0.63,
          curvature: 1.0,
          widthScale: 1.6,
          opacityScale: 1.5,
        },
        {
          x: 0.95,
          y: 0.53,
          left: 1.01,
          right: 1.12,
          endY: 0.65,
          curvature: 1.0,
          widthScale: 1.5,
          opacityScale: 1.4,
        },
      ],
    },
  },
};
