import { getState } from '../../model/state.js';

import {
  setWeather,
  clearWeather,
} from '../../nature/weather/weatherController.js';

import { VOICE_CONFIG } from './voiceConfig.js';

/**
 * Convert recognized speech into a supported command.
 */
export function recognizeVoiceCommand(transcript) {
  if (typeof transcript !== 'string') {
    return null;
  }

  const command = transcript
    .toLowerCase()
    .trim()
    .replace(/[.!?,]+$/, '')
    .trim();

  return VOICE_CONFIG.commands.includes(command)
    ? command
    : null;
}

/**
 * Apply a recognized weather command in Smart Mode.
 */
export function applyVoiceCommand(command) {
  const state = getState();

  if (state.input.natureControlMode !== 'smart') {
    return false;
  }

  if (!VOICE_CONFIG.commands.includes(command)) {
    return false;
  }

  if (command === 'clear') {
    if (Object.values(state.weather).some(Boolean)) {
      clearWeather();
    }

    return true;
  }

  if (state.weather[command]) {
    return true;
  }

  return setWeather(command, true);
}
