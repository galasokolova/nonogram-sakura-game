import p5 from 'p5';

import {
  getState,
  updateState,
  subscribe,
} from '../../model/state.js';

import {
  HAND_TRACKING_CONFIG,
} from './handTrackingConfig.js';

import {
  detectFingers,
} from './fingerDetector.js';

import {
  createGestureRecognizer,
} from './gestureRecognizer.js';

import {
  initHandTrackingDebug,
  renderHandTrackingDebug,
  destroyHandTrackingDebug,
} from './handTrackingDebug.js';

import {
  applyNatureGesture,
} from './natureGestures.js';

let model = null;
let trackingInstance = null;
let video = null;

let running = false;
let requested = false;

let sessionId = 0;
let unsubscribe = null;
let lastLogTime = 0;
const gestureRecognizer = createGestureRecognizer();

/**
 * Process hand detection results.
 */
function handleHands(hands) {
  if (!running || !requested) return;

  const now = performance.now();
  const hand = hands[0] ?? null;

  const fingerState = detectFingers(hand);

  const gesture = gestureRecognizer.update(
    fingerState,
    now,
    Boolean(hand)
  );

  const gestureStatus = gestureRecognizer.getStatus();

  if (gesture !== null) {
    applyNatureGesture(gesture);

    if (HAND_TRACKING_CONFIG.debug.enabled) {
      console.info('[Gesture Confirmed]', gesture);
    }
  }

  if (
    HAND_TRACKING_CONFIG.debug.enabled &&
    HAND_TRACKING_CONFIG.debug.showCamera
  ) {
    renderHandTrackingDebug(
      hands,
      video?.elt,
      fingerState,
      gestureStatus
    );
  }

  if (!HAND_TRACKING_CONFIG.debug.enabled) return;

  if (
    now - lastLogTime <
    HAND_TRACKING_CONFIG.debug.logInterval
  ) {
    return;
  }

  lastLogTime = now;

  console.log('[Gesture Status]', {
    rawCount: fingerState?.count ?? null,
    ...gestureStatus,
  });
}

/**
 * Configure the camera preview.
 */
function configurePreview(capture) {
  if (!HAND_TRACKING_CONFIG.debug.showCamera) {
    capture.hide();
    return;
  }

  Object.assign(capture.elt.style, {
    position: 'fixed',
    right: '20px',
    bottom: '20px',
    width: '320px',
    height: '240px',
    zIndex: '10000',
    border: '2px solid white',
    borderRadius: '8px',
    background: 'black',
    pointerEvents: 'none',
  });
}

/**
 * Start hand tracking using a dedicated p5 instance.
 */
function startHandTracking() {
  if (trackingInstance) return;

  if (!window.ml5?.handPose) {
    console.error('[HandTracking] ml5.js is unavailable.');
    return;
  }

  const currentSession = ++sessionId;

  const sketch = (p) => {
    p.setup = async () => {
      p.noCanvas();
      p.noLoop();

      try {
        if (!model) {
          const loadedModel = await window.ml5.handPose({
            ...HAND_TRACKING_CONFIG.model,
          });

          if (currentSession !== sessionId) return;

          model = loadedModel;
        }

        if (
          !requested ||
          currentSession !== sessionId
        ) {
          return;
        }

        const capture = p.createCapture(
          {
            video: {
              width: {
                ideal: HAND_TRACKING_CONFIG.camera.width,
              },
              height: {
                ideal: HAND_TRACKING_CONFIG.camera.height,
              },
              frameRate: {
                ideal: HAND_TRACKING_CONFIG.camera.frameRate,
              },
              facingMode: 'user',
            },
            audio: false,
          },
          (mediaStream) => {
            if (
              !requested ||
              currentSession !== sessionId
            ) {
              mediaStream?.getTracks?.().forEach(
                (track) => track.stop()
              );

              capture.remove();
              return;
            }

            try {
              running = true;

              model.detectStart(capture, (hands) => {
                if (currentSession === sessionId) {
                  handleHands(hands);
                }
              });

              updateState('input', {
                handTrackingEnabled: true,
              });

              console.info('[HandTracking] Started.');

              console.log('[Camera] Video information:', {
                width: capture.elt.videoWidth,
                height: capture.elt.videoHeight,
                readyState: capture.elt.readyState,
              });
            } catch (error) {
              stopHandTracking();

              console.error(
                '[HandTracking] Detection failed:',
                error
              );
            }
          }
        );

        video = capture;

        video.size(
          HAND_TRACKING_CONFIG.camera.width,
          HAND_TRACKING_CONFIG.camera.height
        );

        configurePreview(video);
        if (
        HAND_TRACKING_CONFIG.debug.enabled &&
        HAND_TRACKING_CONFIG.debug.showCamera
        ) {
        initHandTrackingDebug();
        }
      } catch (error) {
        if (currentSession !== sessionId) return;

        stopHandTracking();

        console.error(
          '[HandTracking] Failed to start:',
          error
        );
      }
    };
  };

  trackingInstance = new p5(sketch);
}

/**
 * Stop hand detection and release camera resources.
 */
function stopHandTracking() {
  sessionId += 1;

  if (running && model) {
    model.detectStop();
  }

    running = false;

    gestureRecognizer.reset();

    destroyHandTrackingDebug();

  if (video) {
    const mediaStream = video.elt.srcObject;

    if (mediaStream) {
      for (const track of mediaStream.getTracks()) {
        track.stop();
      }
    }

    video.elt.srcObject = null;

    video.remove();
    video = null;
  }

  if (trackingInstance) {
    trackingInstance.remove();
    trackingInstance = null;
  }

  if (getState().input.handTrackingEnabled) {
    updateState('input', {
      handTrackingEnabled: false,
    });
  }

  lastLogTime = 0;
}

/**
 * Synchronize hand tracking with the control mode.
 */
function syncControlMode(state) {
  const nextRequested =
    state.input.natureControlMode === 'smart';

  if (nextRequested === requested) return;

  requested = nextRequested;

  if (requested) {
    startHandTracking();
  } else {
    stopHandTracking();
  }
}

/**
 * Initialize persistent hand tracking.
 */
export function initHandTracking() {
  if (unsubscribe) return;

  unsubscribe = subscribe((state, group) => {
    if (group === 'input') {
      syncControlMode(state);
    }
  });

  syncControlMode(getState());
}

/**
 * Destroy hand tracking.
 */
export function destroyHandTracking() {
  requested = false;

  unsubscribe?.();
  unsubscribe = null;

  stopHandTracking();
}
