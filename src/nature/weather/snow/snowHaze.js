const DAY_HAZE = {
  color: [235, 243, 250],
  topOpacity: 0.12,
  horizonOpacity: 0.6,
};

const NIGHT_HAZE = {
  color: [65, 85, 115],
  topOpacity: 0.04,
  horizonOpacity: 0.18,
};

/**
 * Render snow haze with time-dependent atmospheric lighting.
 */
export function drawSnowHaze(
  p,
  intensity,
  dayNightState
) {
  if (intensity <= 0) {
    return;
  }

  const nightlight = dayNightState.nightlight;

  // Interpolate between daytime and nighttime haze colors.
  const color = DAY_HAZE.color.map(
    (channel, index) =>
      Math.round(
        p.lerp(
          channel,
          NIGHT_HAZE.color[index],
          nightlight
        )
      )
  );

  // Interpolate atmospheric opacity.
  const topOpacity = p.lerp(
    DAY_HAZE.topOpacity,
    NIGHT_HAZE.topOpacity,
    nightlight
  );

  const horizonOpacity = p.lerp(
    DAY_HAZE.horizonOpacity,
    NIGHT_HAZE.horizonOpacity,
    nightlight
  );

  const rgb = color.join(',');
  const ctx = p.drawingContext;

  const haze = ctx.createLinearGradient(
    0, 0,
    0, p.height
  );

  haze.addColorStop(
    0,
    `rgba(${rgb},${topOpacity})`
  );

  haze.addColorStop(
    0.58,
    `rgba(${rgb},${horizonOpacity})`
  );

  haze.addColorStop(
    1,
    `rgba(${rgb},0)`
  );

  ctx.save();

  ctx.globalAlpha = intensity;
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, p.width, p.height);

  ctx.restore();
}
