export const sakuraConfig = {
  seed: 2407,

  barkColor: [43, 40, 37],

  barkDetails: {
    seed: 2408,

    minBranchWidth: 0.0015,

    density: 40,

    minSizeRatio: 1.05,
    maxSizeRatio: 1.45,

    minAspectRatio: 1.8,
    maxAspectRatio: 3.2,

    offsetRatio: 0.12,
    rotationVariation: 0.18,

    colors: [
      [40, 37, 34],
      [43, 40, 37],
      [46, 43, 40],
    ],
  },

  snow: {
    seed: 2409,

    minBranchWidth: 0.0007,

    samples: 64,

    thicknessRatio: 1.8,

    inclinationPower: 2,

    minAccumulation: 0.15,

    noiseScale: 8,
    noiseStrength: 0.45,

    shadowRatio: 0.25,

    lightColor: [245, 247, 250],
    shadowColor: [183, 199, 218],
  },

  fineBranches: {
    enabled: true,

    seed: 2412,

    minParentWidth: 0.0007,
    maxParentWidth: 0.003,

    minParentLength: 0.025,

    probability: 0.7,

    count: 2,

    minPosition: 0.25,
    maxPosition: 0.95,
  },

  branching: {
    sideBranchCount: 2,

    sideBranchMinPosition: 0.1,
    sideBranchMaxPosition: 0.85,

    sideBranchMinLengthRatio: 0.65,
    sideBranchMaxLengthRatio: 1.25,

    sideBranchWidthRatio: 0.45,
    sideBranchEndWidthRatio: 0.8,
    continuationLengthRatio: 2.2,
    continuationWidthRatio: 0.6,
    continuationEndWidthRatio: 0.85,

    upwardProbability: 0.7,

    minGrowthAngle: 10,
    maxGrowthAngle: 45,

    continuationBend: 0.25,

    maxDepth: 4,

    minBranchWidth: 0.0007,
    minBranchLength: 0.015,

    recursiveLengthRatio: 0.72,
  },

  mainBranches: [
    {
      id: 'upper',
      start: { x: -0.05, y: 0.16 },
      control1: { x: -0.01, y: 0.13 },
      control2: { x: 0.035, y: 0.09 },
      end: { x: 0.07, y: 0.08 },
      startWidth: 0.015,
      endWidth: 0.013,
    },
    {
      id: 'left',
      start: { x: -0.04, y: 0.43 },
      control1: { x: -0.01, y: 0.41 },
      control2: { x: 0.015, y: 0.39 },
      end: { x: 0.035, y: 0.38 },
      startWidth: 0.012,
      endWidth: 0.01,
    },
    {
      id: 'upper-right',
      start: { x: 1.05, y: -0.02 },
      control1: { x: 1.015, y: 0.005 },
      control2: { x: 0.975, y: 0.035 },
      end: { x: 0.94, y: 0.05 },
      startWidth: 0.015,
      endWidth: 0.013,
    },
  ],
};
