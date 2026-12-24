const baseDistribution = {
  minBranchWidth: 0.0001,
  maxBranchWidth: 0.006,

  clusterDensity: 25,

  minClusterRadius: 0.008,
  maxClusterRadius: 0.025,

  minSubclusters: 1,
  maxSubclusters: 4,

  minSubclusterRadiusRatio: 0.4,
  maxSubclusterRadiusRatio: 0.8,
  maxCenterOffsetRatio: 1.2,

  spread: 0.35,
};

const baseLeafShape = {
  minSize: 0.001,
  maxSize: 0.004,

  minAspectRatio: 2,
  maxAspectRatio: 4,

  minOpacity: 0.1,
  maxOpacity: 1.0,
};

export const foliageConfig = {
  summer: {
    seed: 2413,

    distribution: {
      ...baseDistribution,

      gapProbability: 0.15,

      minSpotsPerCluster: 150,
      maxSpotsPerCluster: 350,
    },

    leaves: {
      ...baseLeafShape,
    },

    colors: [
      [52, 75, 41],
      [73, 102, 55],
      [102, 131, 68],
      [137, 166, 83],
      [179, 199, 121],
    ],
  },

  autumn: {
    seed: 2414,

    distribution: {
      ...baseDistribution,

      gapProbability: 0.35,

      minSpotsPerCluster: 80,
      maxSpotsPerCluster: 220,
    },

    leaves: {
      ...baseLeafShape,
    },

    colors: [
      [134, 61, 48],
      [185, 85, 50],
      [217, 129, 56],
      [230, 179, 76],
      [173, 145, 74],
    ],
  },
};
