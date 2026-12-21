/**
 * Ordered seasonal cycle.
 */
export const SEASONS = Object.freeze([
  'spring',
  'summer',
  'autumn',
  'winter',
]);

export const SEASON_COUNT = SEASONS.length;

/**
 * Visual parameters for each season.
 */
export const SEASON_PALETTES = {
  spring: {
    sky: {
      topColor: [135, 175, 200],
      bottomColor: [250, 225, 210],
    },

    mountain: {
      color: [130, 145, 170],
      lightColor: [175, 185, 202],
      shadowColor: [95, 110, 140],

      snow: {
        coverage: 0.40,
        lightColor: [250, 245, 240],
        shadowColor: [185, 198, 218],
      },

      ridges: {
        lightColor: [220, 225, 235],
        shadowColor: [45, 60, 85],
      },
    },

    lake: {
      horizonColor: [185, 200, 210],
      foregroundColor: [105, 145, 165],

      ripples: {
        lightColor: [182, 211, 240],
        shadowColor: [65, 100, 125],
      },
    },

    shoreline: {
      groundColor: [130, 145, 145],

      forest: {
        distant: {
          color: [145, 158, 158],
        },
        near: {
          color: [118, 138, 135],
        },
      },
    },
  },

  summer: {
    sky: {
      topColor: [85, 159, 210],
      bottomColor: [210, 235, 245],
    },

    mountain: {
      color: [101, 125, 145],
      lightColor: [150, 175, 190],
      shadowColor: [65, 90, 115],

      snow: {
        coverage: 0,
        lightColor: [250, 250, 245],
        shadowColor: [180, 200, 220],
      },

      ridges: {
        lightColor: [190, 210, 225],
        shadowColor: [35, 55, 75],
      },
    },

    lake: {
      horizonColor: [155, 200, 215],
      foregroundColor: [77, 140, 158],

      ripples: {
        lightColor: [190, 230, 245],
        shadowColor: [35, 95, 115],
      },
    },

    shoreline: {
      groundColor: [90, 125, 95],

      forest: {
        distant: {
          color: [105, 145, 115],
        },
        near: {
          color: [65, 110, 75],
        },
      },
    },
  },

  autumn: {
    sky: {
      topColor: [190, 161, 140],
      bottomColor: [250, 210, 160],
    },

    mountain: {
      color: [145, 134, 141],
      lightColor: [195, 175, 165],
      shadowColor: [105, 95, 110],

      snow: {
        coverage: 0.20,
        lightColor: [255, 240, 220],
        shadowColor: [195, 185, 185],
      },

      ridges: {
        lightColor: [225, 205, 190],
        shadowColor: [75, 60, 70],
      },
    },

    lake: {
      horizonColor: [210, 195, 175],
      foregroundColor: [140, 153, 157],

      ripples: {
        lightColor: [240, 215, 180],
        shadowColor: [100, 105, 115],
      },
    },

    shoreline: {
      groundColor: [145, 125, 100],

      forest: {
        distant: {
          color: [170, 140, 110],
        },
        near: {
          color: [145, 105, 75],
        },
      },
    },
  },

  winter: {
    sky: {
      topColor: [155, 175, 195],
      bottomColor: [225, 230, 240],
    },

    mountain: {
      color: [137, 153, 176],
      lightColor: [195, 210, 225],
      shadowColor: [95, 115, 145],

      snow: {
        coverage: 0.70,
        lightColor: [245, 248, 255],
        shadowColor: [185, 205, 230],
      },

      ridges: {
        lightColor: [225, 235, 250],
        shadowColor: [65, 80, 110],
      },
    },

    lake: {
      horizonColor: [195, 210, 225],
      foregroundColor: [130, 155, 172],

      ripples: {
        lightColor: [215, 230, 245],
        shadowColor: [85, 110, 135],
      },
    },

    shoreline: {
      groundColor: [175, 185, 190],

      forest: {
        distant: {
          color: [150, 165, 170],
        },
        near: {
          color: [115, 130, 135],
        },
      },
    },
  },
};
