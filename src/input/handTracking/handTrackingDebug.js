let canvas = null;
let context = null;

const FINGERTIPS = Object.freeze({
  thumb: 4,
  index: 8,
  middle: 12,
  ring: 16,
  pinky: 20,
});

/**
 * Create a transparent overlay above the camera preview.
 */
export function initHandTrackingDebug() {
  destroyHandTrackingDebug();

  canvas = document.createElement('canvas');

  canvas.setAttribute('aria-hidden', 'true');

  Object.assign(canvas.style, {
    position: 'fixed',
    zIndex: '10001',
    pointerEvents: 'none',
    background: 'transparent',
  });

  document.body.appendChild(canvas);

  context = canvas.getContext('2d');
}

/**
 * Draw detected landmarks and finger states.
 */
export function renderHandTrackingDebug(
  hands,
  video,
  fingerState,
  gestureStatus
) {
  if (!canvas || !context || !video) return;

  const width = video.videoWidth;
  const height = video.videoHeight;

  if (!width || !height) return;

  const rect = video.getBoundingClientRect();

  Object.assign(canvas.style, {
    left: `${rect.left + video.clientLeft}px`,
    top: `${rect.top + video.clientTop}px`,
    width: `${video.clientWidth}px`,
    height: `${video.clientHeight}px`,
  });

  if (
    canvas.width !== width ||
    canvas.height !== height
  ) {
    canvas.width = width;
    canvas.height = height;
  }

  context.clearRect(0, 0, width, height);
  drawGesturePanel(gestureStatus);

  const hand = hands[0];

  if (!hand?.keypoints?.length) {
    drawStatus(
      'NO HAND DETECTED',
      '#ff6666'
    );

    return;
  }

  drawLandmarks(hand.keypoints);

  if (!fingerState) {
    drawStatus(
      'UNRELIABLE FINGER DETECTION',
      '#ffcc66'
    );

    return;
  }

  drawFingertips(
    hand.keypoints,
    fingerState.fingers
  );

  drawFingerPanel(fingerState);
}

/**
 * Draw all detected hand landmarks.
 */
function drawLandmarks(points) {
  context.fillStyle = '#00ff88';

  for (const point of points) {
    context.beginPath();

    context.arc(
      point.x,
      point.y,
      5,
      0,
      Math.PI * 2
    );

    context.fill();
  }
}

/**
 * Highlight extended and bent fingertips.
 */
function drawFingertips(points, fingers) {
  for (const [name, index] of Object.entries(
    FINGERTIPS
  )) {
    const point = points[index];
    const finger = fingers[name];

    if (!point || !finger) continue;

    context.strokeStyle = finger.extended
      ? '#00ff88'
      : '#ff6666';

    context.lineWidth = 3;

    context.beginPath();

    context.arc(
      point.x,
      point.y,
      10,
      0,
      Math.PI * 2
    );

    context.stroke();
  }
}

/**
 * Display the number and state of extended fingers.
 */
function drawFingerPanel(fingerState) {
  const confidence = (
    fingerState.confidence * 100
  ).toFixed(1);

  drawStatus(
    `HAND DETECTED: ${confidence}%`,
    '#00ff88'
  );

  const panelHeight = 100;
  const panelY = canvas.height - panelHeight;

  context.fillStyle = 'rgba(0, 0, 0, 0.8)';

  context.fillRect(
    0,
    panelY,
    canvas.width,
    panelHeight
  );

  context.font = 'bold 28px monospace';
  context.fillStyle = '#00ff88';

  context.fillText(
    `FINGERS: ${fingerState.count}`,
    16,
    panelY + 34
  );

  const entries = Object.entries(
    fingerState.fingers
  );

  const columnWidth = canvas.width / entries.length;

  entries.forEach(([name, finger], index) => {
    const x = index * columnWidth + 10;

    context.font = '18px monospace';
    context.fillStyle = '#ffffff';

    context.fillText(
      name.toUpperCase(),
      x,
      panelY + 62
    );

    context.fillStyle = finger.extended
      ? '#00ff88'
      : '#ff6666';

    context.fillText(
      finger.extended ? 'OPEN' : 'BENT',
      x,
      panelY + 85
    );
  });
}

/**
 * Display static gesture validation progress.
 */
function drawGesturePanel(status) {
  if (!status) return;

  const panelX = 8;
  const panelY = 52;
  const panelWidth = canvas.width - 16;
  const panelHeight = 100;

  context.fillStyle = 'rgba(0, 0, 0, 0.8)';

  context.fillRect(
    panelX,
    panelY,
    panelWidth,
    panelHeight
  );

  let message = 'WAITING FOR GESTURE';
  let color = '#ffffff';

  if (status.candidate !== null) {
    message = `VALIDATING: ${status.candidate.toUpperCase()}`;
    color = '#ffcc66';
  } else if (status.confirmedGesture !== null) {
    message = `CONFIRMED: ${status.confirmedGesture.toUpperCase()}`;
    color = '#00ff88';
  }

  context.font = 'bold 24px monospace';
  context.fillStyle = color;

  context.fillText(
    message,
    panelX + 10,
    panelY + 28
  );

  const barX = panelX + 10;
  const barY = panelY + 40;
  const barWidth = panelWidth - 20;
  const barHeight = 12;

  context.fillStyle = '#444444';

  context.fillRect(
    barX,
    barY,
    barWidth,
    barHeight
  );

  context.fillStyle = color;

  context.fillRect(
    barX,
    barY,
    barWidth * status.progress,
    barHeight
  );

  context.font = '18px monospace';
  context.fillStyle = '#ffffff';

  const agreement = (
    status.agreement * 100
  ).toFixed(1);

  const progress = (
    status.progress * 100
  ).toFixed(0);

  const details =
    status.candidate === null &&
    status.confirmedGesture !== null
      ? 'READY FOR NEXT GESTURE'
      : `Agreement: ${agreement}% | Progress: ${progress}%`;

  context.fillText(
    details,
    panelX + 10,
    panelY + 82
  );
}

/**
 * Display the current detection status.
 */
function drawStatus(message, color) {
  context.font = 'bold 22px monospace';

  const textWidth = context.measureText(message).width;

  context.fillStyle = 'rgba(0, 0, 0, 0.75)';

  context.fillRect(
    8,
    8,
    textWidth + 20,
    36
  );

  context.fillStyle = color;
  context.fillText(message, 18, 33);
}

/**
 * Remove the debug overlay.
 */
export function destroyHandTrackingDebug() {
  canvas?.remove();

  canvas = null;
  context = null;
}
