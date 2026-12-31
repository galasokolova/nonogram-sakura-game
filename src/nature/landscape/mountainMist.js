import { K } from '../../gpu/device.js';
import { landscapeConfig } from './landscapeConfig.js';

let effect = null;

const source = `
uniform float width;
uniform float height;
uniform float waterline;
uniform float mistHeight;
uniform float time;
uniform float opacity;
uniform float reflectionOpacity;
uniform float amplitude;
uniform float frequency;
uniform float phase;
uniform float vertical;
uniform float3 mistColor;

// Generate smooth horizontal mist formations.
float mistDensity(float2 p) {
  float x = p.x / width;
  float y = (waterline - p.y) / mistHeight;

  float variation =
      0.12 * sin(x * 13.0 + time * 0.12)
    + 0.08 * sin(x * 27.0 - time * 0.08)
    + 0.04 * sin(x * 51.0 + time * 0.05);

  float upperEdge = 0.82 + variation;

  float verticalFade =
    1.0 - smoothstep(0.12, upperEdge, y);

  float lowerFade = smoothstep(0.0, 0.08, y);

  float horizontalDensity =
      0.82
    + 0.12 * sin(x * 9.0 + time * 0.1)
    + 0.06 * sin(x * 21.0 - time * 0.07);

  float layers =
      0.90
    + 0.10 * sin(y * 16.0 + x * 7.0);

  return clamp(
    verticalFade *
    lowerFade *
    horizontalDensity *
    layers,
    0.0,
    1.0
  );
}

half4 main(float2 p) {
  float2 position = p;
  float strength = opacity;

  // Mirror the same mist across the waterline.
  if (p.y > waterline) {
    float y = p.y - waterline;
    float d = clamp(
      y / (height - waterline),
      0.0,
      1.0
    );

    float t = d * frequency;

    float wave =
        0.56 * sin(3.1 * t + phase)
      + 0.29 * sin(7.7 * t - phase * 1.6)
      + 0.15 * sin(18.9 * t + phase * 2.0);

    position.x +=
      amplitude * width * d * sqrt(d) * wave;

    position.y = waterline - y / vertical;

    strength *= reflectionOpacity;
  }

  float alpha = mistDensity(position) * strength;

  return half4(mistColor * alpha, alpha);
}
`;

function getMistColor(season, nightlight) {
  const { colors, nightColor } = landscapeConfig.mist;

  const dayColor = colors[season] ?? colors.spring;

  return dayColor.map(
    (value, index) =>
      (
        value +
        (nightColor[index] - value) * nightlight
      ) / 255,
  );
}

/**
 * Render mountain mist and its synchronized lake reflection.
 */
export function drawMountainMist(
  p,
  seasonState,
  dayNightState,
) {
  effect ??= K.RuntimeEffect.Make(source, (message) => {
    throw new Error(message);
  });

  const config = landscapeConfig.mist;

  const waterline =
    p.height * landscapeConfig.horizon;

  const mountainHeight =
    p.height *
    (
      landscapeConfig.horizon -
      landscapeConfig.mountain.peakY
    );

  const mistHeight =
    mountainHeight * config.height;

  const time = p.millis() * 0.001;

  const reflection = landscapeConfig.lake.reflection;

  const {
    amplitude,
    frequency,
    speed,
  } = reflection.distortion;

  const color = getMistColor(
    seasonState.currentSeason,
    dayNightState.nightlight,
  );

  const shader = effect.makeShader([
    p.width,
    p.height,
    waterline,
    mistHeight,
    time * config.speed,
    config.opacity,
    reflection.opacity,
    amplitude,
    frequency,
    time * speed,
    reflection.verticalScale,
    ...color,
  ]);

  const paint = new K.Paint();

  paint.setShader(shader);

  const top = waterline - mistHeight;

  const bottom = Math.min(
    p.height,
    waterline + mistHeight * reflection.verticalScale,
  );

  p.sk.drawRect(
    K.XYWHRect(
      0,
      top,
      p.width,
      bottom - top,
    ),
    paint,
  );

  paint.setShader(null);

  paint.delete();
  shader.delete();
}

/**
 * Release mountain mist resources.
 */
export function destroyMountainMist() {
  if (effect) {
    effect.delete();
    effect = null;
  }
}