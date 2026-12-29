import { getState, subscribe } from '../model/state.js';
import { AUDIO_CONFIG } from './audioConfig.js';

let audio = null;
let currentTrackIndex = 0;
let unsubscribe = null;
let controller = null;
let playbackStarted = false;
let playbackPending = false;

/**
 * Synchronize the audio element with application state.
 */
function syncAudioState(state) {
  if (!audio) {
    return;
  }

  audio.volume = state.audio.volume;
  audio.muted = state.audio.muted;
}

/**
 * Load a track from the playlist.
 */
function loadTrack(index) {
  currentTrackIndex = index;

  const track = AUDIO_CONFIG.playlist[index];

  audio.src = track.src;

  if (AUDIO_CONFIG.debug.enabled) {
    console.info(`[MusicEngine] Track: ${track.title}`);
  }
}

/**
 * Start or resume music playback.
 */
async function playMusic() {
  if (!audio || playbackPending) {
    return;
  }

  const instance = audio;

  playbackPending = true;

  try {
    await instance.play();

    if (audio !== instance) {
      return;
    }

    playbackStarted = true;
  } catch (error) {
    if (audio !== instance) {
      return;
    }

    playbackStarted = false;

    if (error.name !== 'NotAllowedError') {
      console.warn('[MusicEngine] Playback failed:', error);
    }
  } finally {
    if (audio === instance) {
      playbackPending = false;
    }
  }
}

/**
 * Play the next track and loop the playlist.
 */
function playNextTrack() {
  const nextIndex =
    (currentTrackIndex + 1) % AUDIO_CONFIG.playlist.length;

  loadTrack(nextIndex);
  playMusic();
}

/**
 * Start playback after user interaction.
 */
function handleUserInteraction() {
  const { muted } = getState().audio;

  if (!muted && !playbackStarted) {
    playMusic();
  }
}

/**
 * Initialize the persistent music engine.
 */
export function initMusic() {
  if (audio) {
    return;
  }

  if (AUDIO_CONFIG.playlist.length === 0) {
    return;
  }

  audio = new Audio();

  audio.preload = 'none';
  audio.loop = false;

  controller = new AbortController();

  const { signal } = controller;

  syncAudioState(getState());

  loadTrack(0);

  audio.addEventListener('ended', playNextTrack, {
    signal,
  });

  audio.addEventListener(
    'error',
    () => {
      playbackStarted = false;

      console.warn(
        '[MusicEngine] Failed to load the current track.'
      );
    },
    { signal }
  );

  document.addEventListener(
    'click',
    handleUserInteraction,
    { signal }
  );

  document.addEventListener(
    'keydown',
    handleUserInteraction,
    { signal }
  );

  unsubscribe = subscribe((state, group) => {
    if (group === 'audio') {
      syncAudioState(state);
    }
  });

  if (AUDIO_CONFIG.debug.enabled) {
    console.info('[MusicEngine] Initialized.');
  }
}

/**
 * Destroy the music engine and release its resources.
 */
export function destroyMusic() {
  if (!audio) {
    return;
  }

  controller?.abort();
  unsubscribe?.();

  audio.pause();
  audio.removeAttribute('src');
  audio.load();

  audio = null;
  controller = null;
  unsubscribe = null;

  currentTrackIndex = 0;
  playbackStarted = false;
  playbackPending = false;
}
