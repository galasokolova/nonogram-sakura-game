/**
 * Hand tracking configuration.
 */

export const HAND_TRACKING_CONFIG = {
  camera: {
    width: 640,
    height: 480,
    frameRate: 30,
  },

  model: {
    maxHands: 1,
    flipped: false,
  },

  fingerDetection: {
    minConfidence: 0.6,
    minPipAngle: 140,
    minDipAngle: 130,
    minThumbMcpAngle: 160,
    minThumbIpAngle: 140,
    minThumbDistanceRatio: 0.60,
  },

  gesture: {
    smoothingWindow: 3,
    minimumAgreement: 0.66,
    holdDuration: 300,
    handRemovalDuration: 400,
    maxSampleGap: 1000,
  },

  debug: {
    enabled: false,
    showCamera: false,
    logInterval: 1000,
  },
};
