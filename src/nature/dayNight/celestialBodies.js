import { dayNightConfig } from './dayNightConfig.js';

import {
  initMoonTexture,
  getMoonTexture,
} from './moonTexture.js';

/**
 * Calculate the celestial body position and scale.
 */
function getCelestialGeometry(p) {
  const { position } = dayNightConfig.celestial;

  return {
    x: p.width * position.x,
    y: p.height * position.y,
    scale: Math.min(p.width, p.height),
  };
}

/**
 * Render a soft radial glow around a light source.
 */
function drawGlow(ctx, x, y, radius, color, opacity) {
  const gradient = ctx.createRadialGradient(
    x, y, 0,
    x, y, radius
  );

  const rgb = color.join(',');

  gradient.addColorStop(
    0,
    `rgba(${rgb}, ${opacity})`
  );

  gradient.addColorStop(
    0.25,
    `rgba(${rgb}, ${opacity * 0.7})`
  );

  gradient.addColorStop(
    0.55,
    `rgba(${rgb}, ${opacity * 0.25})`
  );

  gradient.addColorStop(
    1,
    `rgba(${rgb}, 0)`
  );

  ctx.fillStyle = gradient;

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}


/**
 * Render the procedural sun with seasonal illumination.
 */
export function drawSun(
  p,
  seasonState,
  visibility = 1
) {
  if (visibility <= 0) {
    return;
  }

  const config = dayNightConfig.celestial.sun;

  const seasonalConfig =
    config.seasons[seasonState.currentSeason];

  const { x, y, scale } = getCelestialGeometry(p);

  const radius = scale * config.radius;

  const glowRadius =
    scale * seasonalConfig.glowRadius;

  const ctx = p.drawingContext;

  ctx.save();

  ctx.globalAlpha = Math.min(1, visibility);

  // Render the seasonal atmospheric glow.
  drawGlow(
    ctx,
    x,
    y,
    glowRadius,
    seasonalConfig.glowColor,
    seasonalConfig.glowOpacity
  );

  // Create the luminous solar surface.
  const surface = ctx.createRadialGradient(
    x, y, 0,
    x, y, radius
  );

  surface.addColorStop(
    0,
    `rgb(${config.coreColor.join(',')})`
  );

  surface.addColorStop(
    0.75,
    `rgb(${config.coreColor.join(',')})`
  );

  surface.addColorStop(
    1,
    `rgb(${config.surfaceColor.join(',')})`
  );

  ctx.fillStyle = surface;

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}


/**
 * Render the procedural moon and its atmospheric glow.
 */
export function drawMoon(p, visibility = 1) {
  if (visibility <= 0) {
    return;
  }

  initMoonTexture(p);

  const config = dayNightConfig.celestial.moon;
  const { x, y, scale } = getCelestialGeometry(p);

  const radius = scale * config.radius;
  const glowRadius = scale * config.glowRadius;

  const ctx = p.drawingContext;

  ctx.save();

  ctx.globalAlpha = Math.min(1, visibility);

  drawGlow(
    ctx,
    x,
    y,
    glowRadius,
    config.glowColor,
    config.glowOpacity
  );

  const texture = getMoonTexture();

  ctx.drawImage(
    texture.canvas,
    x - radius,
    y - radius,
    radius * 2,
    radius * 2
  );

  ctx.restore();
}
