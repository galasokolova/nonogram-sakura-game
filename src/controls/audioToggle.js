import {
  getState,
  updateState,
  subscribe,
} from '../model/state.js';

const SPEAKER_ICON = `
  <path d="M11 5L6 9H3V15H6L11 19Z" />
`;

const SOUND_ON_ICON = `
  <path d="M15 8A6 6 0 0 1 15 16" />
  <path d="M18 5A10 10 0 0 1 18 19" />
`;

const SOUND_OFF_ICON = `
  <path d="M16 9L22 15M22 9L16 15" />
`;

let cleanup = null;

/**
 * Initialize the persistent music toggle button.
 */
export function initAudioToggle() {
  if (cleanup) {
    return;
  }

  const container = document.querySelector(
    '#nature-panel .nature-title-row'
  );

  if (!container) {
    throw new Error('Nature title row not found.');
  }

  const button = document.createElement('button');

  button.type = 'button';
  button.className = 'audio-toggle-button';

  button.setAttribute('aria-label', 'Background music');

  const controller = new AbortController();
  const { signal } = controller;

  /**
   * Synchronize the button with application state.
   */
  function render(state) {
    const { muted } = state.audio;

    button.innerHTML = `
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        ${SPEAKER_ICON}
        ${muted ? SOUND_OFF_ICON : SOUND_ON_ICON}
      </svg>
    `;

    button.setAttribute(
      'aria-pressed',
      String(!muted)
    );

    button.title = muted
      ? 'Turn music on'
      : 'Turn music off';
  }

  button.addEventListener(
    'click',
    () => {
      const { muted } = getState().audio;

      updateState('audio', {
        muted: !muted,
      });
    },
    { signal }
  );

  container.prepend(button);

  render(getState());

  const unsubscribe = subscribe((state, group) => {
    if (group === 'audio') {
      render(state);
    }
  });

  cleanup = () => {
    controller.abort();
    unsubscribe();
    button.remove();
  };
}

/**
 * Destroy the music toggle button.
 */
export function destroyAudioToggle() {
  if (!cleanup) {
    return;
  }

  cleanup();
  cleanup = null;
}
