/**
 * Ordered seasonal cycle.
 */
export const SEASONS = Object.freeze(['spring', 'summer', 'autumn', 'winter']);

export const SEASON_COUNT = SEASONS.length;

/**
 * Visual parameters for each season.
 */
export const SEASON_PALETTES = {
  spring: {
      sakura: {
        snow: {
          coverage: 0,
        },
        blossom: {
          coverage: 1,
        },
      },
      sky: {
        topColor: [135, 175, 200],
        bottomColor: [250, 225, 210],
      },

      mountain: {
        color: [100, 115, 130],
        lightColor: [175, 185, 202],
        shadowColor: [95, 110, 140],

        snow: {
          coverage: 0.4,
          lightColor: [250, 245, 240],
          shadowColor: [185, 198, 218],
          streakDensity: 0.45,
          streakLength: 0.6,
          streakWidth: 1.8,
          streakOpacity: 0.65,
        },

        ridges: {
          lightColor: [183, 195, 211],
          shadowColor: [90, 105, 130],
          opacityMultiplier: 1,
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
          firstLine: {
            color: [21, 43, 33],
          },
        },
      },
  },

  summer: {
    sakura: {
      snow: {
        coverage: 0,
      },
      blossom: {
        coverage: 0,
      },
    },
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
        streakDensity: 0,
        streakLength: 0,
        streakWidth: 1.0,
        streakOpacity: 0,
      },

      ridges: {
        lightColor: [157, 180, 197],
        shadowColor: [76, 100, 123],
        opacityMultiplier: 1,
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
        firstLine: {
          color: [25, 65, 35],
        },
      },
    },
  },

  autumn: {
    sakura: {
      snow: {
        coverage: 0,
      },
      blossom: {
        coverage: 0,
      },
    },
    sky: {
      topColor: [190, 161, 140],
      bottomColor: [250, 210, 160],
    },

    mountain: {
      color: [145, 134, 141],
      lightColor: [195, 175, 165],
      shadowColor: [105, 95, 110],

      snow: {
        coverage: 0.2,
        lightColor: [255, 240, 220],
        shadowColor: [195, 185, 185],
        streakDensity: 0.2,
        streakLength: 0.35,
        streakWidth: 1.4,
        streakOpacity: 0.45,
      },

      ridges: {
        lightColor: [198, 180, 170],
        shadowColor: [113, 101, 113],
        opacityMultiplier: 1,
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
        firstLine: {
          color: [95, 55, 30],
        },
      },
    },
  },

  winter: {
    sakura: {
      snow: {
        coverage: 1,
      },
      blossom: {
        coverage: 0,
      },
    },
    sky: {
      topColor: [155, 175, 195],
      bottomColor: [225, 230, 240],
    },

    mountain: {
      color: [231, 229, 226],
      lightColor: [255, 250, 242],
      shadowColor: [143, 169, 200],

      snow: {
        coverage: 0.95,
        lightColor: [255, 250, 242],
        shadowColor: [196, 210, 227],

        streakDensity: 0,
        streakLength: 0.95,
        streakWidth: 3,
        streakOpacity: 0.5,
      },

      ridges: {
        lightColor: [250, 247, 242],
        shadowColor: [125, 153, 186],
        opacityMultiplier: 3,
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
      groundColor: [233, 237, 242],

      forest: {
        distant: {
          color: [196, 206, 218],
        },

        near: {
          color: [164, 178, 194],
        },

        firstLine: {
          color: [124, 139, 155],
        },
      },
    },
  },
};
