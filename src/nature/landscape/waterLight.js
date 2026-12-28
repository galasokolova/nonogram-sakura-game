import { landscapeConfig } from './landscapeConfig.js';
import { dayNightConfig } from '../dayNight/dayNightConfig.js';

const STREAK_COUNT = 120;

function fract(value) {
  return value - Math.floor(value);
}

function randomAt(index, salt) {
  return fract(Math.sin(index * 127.1 + salt * 311.7) * 43758.5453);
}

function weatherVisibility(weatherState = {}) {
  if (weatherState.storm) return 0.13;
  if (weatherState.rain) return 0.37;
  if (weatherState.snow) return 0.52;
  return 1;
}

/**
 * Draw horizontal, animated highlights across the lake.
 * Streak distribution stays deterministic without a per-frame cache.
 */
function drawStreaks(p, intensity, color, time, wind, salt) {
  if (intensity < 0.005) return;

  const ctx = p.drawingContext;
  const width = p.width;
  const horizonY = p.height * landscapeConfig.horizon;
  const lakeHeight = p.height - horizonY;
  const centerX = dayNightConfig.celestial.position.x * width;

  for (let index = 0; index < STREAK_COUNT; index++) {
    const depth = (index + randomAt(index, salt)) / STREAK_COUNT;
    const perspective = depth ** 1.28;
    const radius = width * (0.008 + 0.19 * perspective);

    const randomSide = randomAt(index, salt + 1) * 2 - 1;
    const randomWidth = randomAt(index, salt + 2);
    const phase = randomAt(index, salt + 3) * Math.PI * 2;

    const flow = Math.sin(time * (0.55 + randomWidth) + phase);
    const shimmer = 0.5 + 0.5 * Math.sin(time * (1.3 + randomWidth * 2) + phase);
    const center = centerX + randomSide * radius +
      flow * width * (0.002 + 0.008 * perspective) * (1 + wind);

    const streakWidth = Math.min(
      radius * 1.25,
      width * (0.004 + 0.072 * perspective) * (0.35 + randomWidth)
    );
    const thickness = Math.max(0.65, (0.65 + 1.6 * perspective) * p.height / 900);
    const y = horizonY + depth * lakeHeight + Math.sin(time + phase) * 1.5 * perspective;
    const alpha = Math.min(0.92, intensity *
      (0.08 + 0.65 * shimmer) * (0.6 + 0.4 * perspective));

    // Fades at both ends; a narrow glowing center remains visible.
    const gradient = ctx.createLinearGradient(
      center - streakWidth / 2, y,
      center + streakWidth / 2, y
    );
    gradient.addColorStop(0, `rgba(${color}, 0)`);
    gradient.addColorStop(0.35, `rgba(${color}, ${alpha * 0.55})`);
    gradient.addColorStop(0.5, `rgba(${color}, ${alpha})`);
    gradient.addColorStop(0.7, `rgba(${color}, ${alpha * 0.45})`);
    gradient.addColorStop(1, `rgba(${color}, 0)`);

    ctx.fillStyle = gradient;
    ctx.fillRect(center - streakWidth / 2, y, streakWidth, thickness);
  }
}

/**
 * Blend sunlight and moonlight as the day/night engine transitions.
 * Weather reduces reflections; wind changes their horizontal movement.
 */
export function drawWaterLight(p, dayNightState, weatherState = {}, wind = 0) {
  const { daylight, nightlight } = dayNightState;
  const visibility = weatherVisibility(weatherState);
  const time = p.millis() / 1000;
  const horizonY = p.height * landscapeConfig.horizon;
  const ctx = p.drawingContext;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizonY, p.width, p.height - horizonY);
  ctx.clip();

  drawStreaks(
    p,
    Math.pow(daylight, 1.5) * visibility * 1.5,
    '255, 242, 195',
    time,
    wind,
    14
  );

  drawStreaks(
    p,
    Math.pow(nightlight, 1.5) * visibility * 1.35,
    '216, 228, 255',
    time,
    wind,
    67
  );

  ctx.restore();
}
