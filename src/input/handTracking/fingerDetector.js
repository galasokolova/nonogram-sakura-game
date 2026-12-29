import {
  HAND_TRACKING_CONFIG,
} from './handTrackingConfig.js';

const config = HAND_TRACKING_CONFIG.fingerDetection;

const FINGER_LANDMARKS = Object.freeze({
  index: [5, 6, 7, 8],
  middle: [9, 10, 11, 12],
  ring: [13, 14, 15, 16],
  pinky: [17, 18, 19, 20],
});

/**
 * Calculate the Euclidean distance between two 3D points.
 */
function distance(a, b) {
  return Math.hypot(
    a.x - b.x,
    a.y - b.y,
    a.z - b.z
  );
}

/**
 * Calculate the angle between three 3D points.
 * Point B is the vertex of the angle.
 */
function calculateAngle(a, b, c) {
  const u = {
    x: a.x - b.x,
    y: a.y - b.y,
    z: a.z - b.z,
  };

  const v = {
    x: c.x - b.x,
    y: c.y - b.y,
    z: c.z - b.z,
  };

  const dotProduct =
    u.x * v.x +
    u.y * v.y +
    u.z * v.z;

  const magnitudeU = Math.hypot(u.x, u.y, u.z);
  const magnitudeV = Math.hypot(v.x, v.y, v.z);

  if (magnitudeU === 0 || magnitudeV === 0) {
    return null;
  }

  const cosine = Math.max(
    -1,
    Math.min(
      1,
      dotProduct / (magnitudeU * magnitudeV)
    )
  );

  return Math.acos(cosine) * (180 / Math.PI);
}

/**
 * Determine whether a standard finger is extended.
 */
function detectFinger(points, indices) {
  const [mcp, pip, dip, tip] = indices.map(
    (index) => points[index]
  );

  const pipAngle = calculateAngle(mcp, pip, dip);
  const dipAngle = calculateAngle(pip, dip, tip);

  if (pipAngle === null || dipAngle === null) {
    return null;
  }

  const extended =
    pipAngle >= config.minPipAngle &&
    dipAngle >= config.minDipAngle;

  return {
    extended,
    pipAngle,
    dipAngle,
  };
}

/**
 * Determine whether the thumb is extended.
 */
function detectThumb(points) {
  const cmc = points[1];
  const mcp = points[2];
  const ip = points[3];
  const tip = points[4];

  const mcpAngle = calculateAngle(cmc, mcp, ip);
  const ipAngle = calculateAngle(mcp, ip, tip);

  const palmWidth = distance(points[5], points[17]);

  if (
    palmWidth === 0 ||
    mcpAngle === null ||
    ipAngle === null
  ) {
    return null;
  }

  const distanceRatio =
    distance(tip, points[5]) / palmWidth;

  const extended =
    mcpAngle >= config.minThumbMcpAngle &&
    ipAngle >= config.minThumbIpAngle &&
    distanceRatio >= config.minThumbDistanceRatio;

  return {
    extended,
    mcpAngle,
    ipAngle,
    distanceRatio,
  };
}

/**
 * Validate the detected hand and its 3D landmarks.
 */
function isValidHand(hand) {
  return (
    hand &&
    Number.isFinite(hand.confidence) &&
    hand.confidence >= config.minConfidence &&
    Array.isArray(hand.keypoints3D) &&
    hand.keypoints3D.length >= 21 &&
    hand.keypoints3D.slice(0, 21).every(
      (point) =>
        point &&
        Number.isFinite(point.x) &&
        Number.isFinite(point.y) &&
        Number.isFinite(point.z)
    )
  );
}

/**
 * Detect the state of all five fingers.
 */
export function detectFingers(hand) {
  if (!isValidHand(hand)) {
    return null;
  }

  const points = hand.keypoints3D;

  const fingers = {
    thumb: detectThumb(points),
  };

  for (const [name, indices] of Object.entries(
    FINGER_LANDMARKS
  )) {
    fingers[name] = detectFinger(points, indices);
  }

  if (Object.values(fingers).some(
    (finger) => finger === null
  )) {
    return null;
  }

  const count = Object.values(fingers).filter(
    (finger) => finger.extended
  ).length;

  return {
    count,
    fingers,
    confidence: hand.confidence,
  };
}
