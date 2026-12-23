/**
 * Calculate a weighted random growth angle.
 *
 * @param {number} parentAngle - Parent direction in radians.
 * @param {Function} random - Seeded random generator.
 * @param {Object} config - Branching configuration.
 * @returns {number} Growth angle in radians.
 */
export function getGrowthAngle(parentAngle, random, config) {
  const growsUpward = random() < config.upwardProbability;

  const angleDegrees =
    config.minGrowthAngle +
    random() * (config.maxGrowthAngle - config.minGrowthAngle);

  const angle = (angleDegrees * Math.PI) / 180;

  const horizontalDirection = Math.cos(parentAngle) >= 0 ? 1 : -1;

  const verticalDirection = growsUpward ? -1 : 1;

  return Math.atan2(
    verticalDirection * Math.sin(angle),
    horizontalDirection * Math.cos(angle)
  );
}
