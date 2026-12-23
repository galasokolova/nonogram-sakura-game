export const blossomConfig = {
  seed: 2410,

distribution: {
  minBranchWidth: 0.0001,
  maxBranchWidth: 0.006,

  clusterDensity: 25,

  minClusterRadius: 0.008,
  maxClusterRadius: 0.025,

  minSpotsPerCluster: 150,
  maxSpotsPerCluster: 400,

  spread: 0.35,

  gapProbability: 0.25,

  minSubclusters: 1,
  maxSubclusters: 4,

  minSubclusterRadiusRatio: 0.4,
  maxSubclusterRadiusRatio: 0.8,

  maxCenterOffsetRatio: 1.2,
},

    spots: {
    minWidth: 0.000125,
    maxWidth: 0.0125,

    minHeight: 0.000125,
    maxHeight: 0.0125,

    minOpacity: 0.01,
    maxOpacity: 1.0,

    shadowProbability: 0.25,
    },

  leaves: {
    probability: 0.001,

    minSize: 0.0015,
    maxSize: 0.0035,

    minAspectRatio: 1.5,
    maxAspectRatio: 3,
  },

  highlights: {
    probability: 0.06,

    minSize: 0.0006,
    maxSize: 0.0015,

    centerRadiusRatio: 0.45,
  },

  colors: {
    blossoms: [
      [250, 230, 239],
      [245, 211, 228],
      [235, 190, 215],
      [224, 169, 202],
      [214, 154, 189],
    ],

    shadows: [
      [196, 137, 172],
      [182, 122, 159],
      [207, 151, 185],
    ],

    leaves: [
      [113, 137, 70],
      [139, 155, 83],
      [164, 174, 106],
    ],

    highlights: [
      [255, 249, 224],
      [250, 239, 204],
      [255, 252, 238],
    ],
  },
};