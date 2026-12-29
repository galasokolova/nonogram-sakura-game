import {
  HAND_TRACKING_CONFIG,
} from './handTrackingConfig.js';

const config = HAND_TRACKING_CONFIG.gesture;

export const GESTURE = Object.freeze({
  NIGHT: 'night',
  WINTER: 'winter',
  SPRING: 'spring',
  SUMMER: 'summer',
  AUTUMN: 'autumn',
  DAY: 'day',
});

const FINGER_GESTURES = Object.freeze([
  GESTURE.NIGHT,
  GESTURE.WINTER,
  GESTURE.SPRING,
  GESTURE.SUMMER,
  GESTURE.AUTUMN,
  GESTURE.DAY,
]);

/**
 * Create a static gesture recognizer.
 */
export function createGestureRecognizer() {
  const samples = [];

  let candidate = null;
  let candidateSince = null;

  let confirmedGesture = null;

  let missingSince = null;
  let lastSampleTime = null;
  let lastUpdateTime = null;

  let agreement = 0;
  let progress = 0;

  /**
   * Clear the current gesture candidate.
   */
  function resetCandidate() {
    candidate = null;
    candidateSince = null;
    progress = 0;
  }

  /**
   * Clear the measurement history.
   */
  function resetMeasurements() {
    samples.length = 0;
    agreement = 0;
    lastSampleTime = null;

    resetCandidate();
  }

  /**
   * Reset the entire recognizer.
   */
  function reset() {
    resetMeasurements();

    confirmedGesture = null;
    missingSince = null;
    lastUpdateTime = null;
  }

  /**
   * Add a finger count to the smoothing window.
   */
  function addSample(count) {
    samples.push(count);

    if (samples.length > config.smoothingWindow) {
      samples.shift();
    }
  }

  /**
   * Find the most frequent finger count.
   */
  function getMajorityCount() {
    agreement = 0;

    if (samples.length < config.smoothingWindow) {
      return null;
    }

    const frequencies = Array(6).fill(0);

    for (const count of samples) {
      frequencies[count] += 1;
    }

    const highestFrequency = Math.max(...frequencies);

    agreement = highestFrequency / samples.length;

    if (agreement < config.minimumAgreement) {
      return null;
    }

    return frequencies.indexOf(highestFrequency);
  }

  /**
   * Allow the same gesture again after hand removal.
   */
  function handleMissingHand(now) {
    resetMeasurements();

    if (missingSince === null) {
      missingSince = now;
    }

    if (
      now - missingSince >= config.handRemovalDuration
    ) {
      confirmedGesture = null;
    }

    return null;
  }

  /**
   * Process a new finger detection result.
   */
  function update(fingerState, now, handPresent) {
    if (
      lastUpdateTime !== null &&
      now - lastUpdateTime > config.maxSampleGap
    ) {
      resetMeasurements();
      missingSince = null;
    }

    lastUpdateTime = now;

    if (!handPresent) {
      return handleMissingHand(now);
    }

    missingSince = null;

    const count = fingerState?.count;

    if (
      !Number.isInteger(count) ||
      count < 0 ||
      count > 5
    ) {
      resetCandidate();

      if (
        lastSampleTime !== null &&
        now - lastSampleTime > config.maxSampleGap
      ) {
        resetMeasurements();
      }

      return null;
    }

    if (
      lastSampleTime !== null &&
      now - lastSampleTime > config.maxSampleGap
    ) {
      resetMeasurements();
    }

    lastSampleTime = now;

    addSample(count);

    const majorityCount = getMajorityCount();

    if (majorityCount === null) {
      resetCandidate();
      return null;
    }

    const gesture = FINGER_GESTURES[majorityCount];

    // Ignore repeated commands without blocking new gestures.
    if (gesture === confirmedGesture) {
      resetCandidate();
      progress = 1;

      return null;
    }

    // Start validating a different gesture.
    if (gesture !== candidate) {
      candidate = gesture;
      candidateSince = now;
      progress = 0;

      return null;
    }

    const elapsed = now - candidateSince;

    progress = Math.min(
      elapsed / config.holdDuration,
      1
    );

    if (progress < 1) {
      return null;
    }

    confirmedGesture = gesture;

    resetCandidate();
    progress = 1;

    return confirmedGesture;
  }

  /**
   * Return the current recognition state.
   */
  function getStatus() {
    return {
      candidate,
      confirmedGesture,
      agreement,
      progress,
      sampleCount: samples.length,
    };
  }

  return {
    update,
    reset,
    getStatus,
  };
}
