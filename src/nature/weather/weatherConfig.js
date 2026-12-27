/**
 * Available weather effects.
 */
export const WEATHER_TYPES = [
  'rain',
  'storm',
  'snow',
  'wind',
];

/**
 * Weather effects available in each season.
 */
export const SEASON_WEATHER = {
  spring: ['rain', 'storm', 'wind'],
  summer: ['rain', 'storm', 'wind'],
  autumn: ['rain', 'storm', 'wind'],
  winter: ['snow', 'wind'],
};

/**
 * Mutually exclusive precipitation effects.
 */
export const PRECIPITATION_TYPES = [
  'rain',
  'storm',
  'snow',
];

/**
 * Default weather state without active effects.
 */
export const CLEAR_WEATHER = {
  rain: false,
  storm: false,
  snow: false,
  wind: false,
};
