import {
  getState,
  updateState,
  subscribe,
} from '../../model/state.js';

import { VOICE_CONFIG } from './voiceConfig.js';

import {
  recognizeVoiceCommand,
  applyVoiceCommand,
} from './voiceCommands.js';

let recognition = null;
let requested = false;
let restartTimer = null;
let unsubscribe = null;

/**
 * Update the voice recognition state.
 */
function setVoiceEnabled(enabled) {
  if (getState().input.voiceEnabled === enabled) {
    return;
  }

  updateState('input', {
    voiceEnabled: enabled,
  });
}

/**
 * Cancel a scheduled recognition restart.
 */
function cancelRestart() {
  if (restartTimer !== null) {
    clearTimeout(restartTimer);
    restartTimer = null;
  }
}

/**
 * Schedule a new recognition session.
 */
function scheduleRestart() {
  cancelRestart();

  if (!requested) return;

  restartTimer = setTimeout(() => {
    restartTimer = null;

    if (requested) {
      startVoiceControl();
    }
  }, VOICE_CONFIG.restartDelay);
}

/**
 * Start browser speech recognition.
 */
function startVoiceControl() {
  if (!requested || recognition) return;

  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.warn(
      '[VoiceControl] Speech recognition is unavailable.'
    );

    return;
  }

  const instance = new SpeechRecognition();

  recognition = instance;

  instance.lang = VOICE_CONFIG.language;
  instance.continuous = VOICE_CONFIG.continuous;
  instance.interimResults = VOICE_CONFIG.interimResults;
  instance.maxAlternatives = VOICE_CONFIG.maxAlternatives;

  let restartAllowed = true;

  instance.onstart = () => {
    if (recognition !== instance || !requested) {
      return;
    }

    setVoiceEnabled(true);

    console.info('[VoiceControl] Started.');
  };

  instance.onresult = (event) => {
    if (recognition !== instance || !requested) {
      return;
    }

    for (
      let index = event.resultIndex;
      index < event.results.length;
      index += 1
    ) {
      const result = event.results[index];

      if (!result.isFinal) continue;

      const transcript = result[0].transcript;

      const command =
        recognizeVoiceCommand(transcript);

      if (VOICE_CONFIG.debug.enabled) {
        console.info('[VoiceControl] Recognized:', {
          transcript,
          command,
        });
      }

      if (!command) continue;

      const applied = applyVoiceCommand(command);

      if (VOICE_CONFIG.debug.enabled) {
        console.info('[VoiceControl] Command:', {
          command,
          applied,
        });
      }
    }
  };

  instance.onerror = (event) => {
    if (recognition !== instance) return;

    const recoverableErrors = ['no-speech'];

    restartAllowed =
      recoverableErrors.includes(event.error);

    if (!restartAllowed) {
      console.warn(
        '[VoiceControl] Recognition error:',
        event.error
      );
    }
  };

  instance.onend = () => {
    if (recognition !== instance) return;

    recognition = null;

    setVoiceEnabled(false);

    if (requested && restartAllowed) {
      scheduleRestart();
    }
  };

  try {
    instance.start();
  } catch (error) {
    recognition = null;

    setVoiceEnabled(false);

    console.warn(
      '[VoiceControl] Failed to start:',
      error
    );
  }
}

/**
 * Stop speech recognition and cancel pending restarts.
 */
function stopVoiceControl() {
  cancelRestart();

  const instance = recognition;

  recognition = null;

  if (instance) {
    instance.onstart = null;
    instance.onresult = null;
    instance.onerror = null;
    instance.onend = null;

    try {
      instance.abort();
    } catch (error) {
      console.warn(
        '[VoiceControl] Failed to stop:',
        error
      );
    }
  }

  setVoiceEnabled(false);
}

/**
 * Synchronize voice recognition with Smart Mode.
 */
function syncControlMode(state) {
  const nextRequested =
    state.input.natureControlMode === 'smart';

  if (nextRequested === requested) return;

  requested = nextRequested;

  if (requested) {
    startVoiceControl();
  } else {
    stopVoiceControl();
  }
}

/**
 * Initialize persistent voice control.
 */
export function initVoiceControl() {
  if (unsubscribe) return;

  unsubscribe = subscribe((state, group) => {
    if (group === 'input') {
      syncControlMode(state);
    }
  });

  syncControlMode(getState());
}

/**
 * Destroy voice control and release resources.
 */
export function destroyVoiceControl() {
  requested = false;

  unsubscribe?.();
  unsubscribe = null;

  stopVoiceControl();
}
