/**
 * Voice recognition configuration.
 */
export const VOICE_CONFIG = {
  language: 'en-US',
  continuous: true,
  interimResults: false,
  maxAlternatives: 1,
  restartDelay: 500,

  commands: [
    'snow',
    'rain',
    'storm',
    'wind',
    'clear',
  ],

  debug: {
    enabled: false,
  },
};
