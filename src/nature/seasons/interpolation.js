/**
 * Linearly interpolate between two numbers.
 */
export function lerpNumber(start, end, amount) {
  return start + (end - start) * amount;
}

/**
 * Interpolate between two RGB colors.
 */
export function lerpColor(start, end, amount) {
  return start.map((channel, index) =>
    Math.round(lerpNumber(channel, end[index], amount))
  );
}

/**
 * Recursively interpolate seasonal parameters.
 */
export function interpolateValues(start, end, amount) {
  if (typeof start === 'number') {
    return lerpNumber(start, end, amount);
  }

  if (Array.isArray(start)) {
    return lerpColor(start, end, amount);
  }

  const result = {};

  for (const key of Object.keys(start)) {
    result[key] = interpolateValues(
      start[key],
      end[key],
      amount
    );
  }

  return result;
}
