/**
 * Generate a pair of standard normally distributed values
 * using the Box-Muller transform.
 */
export function generateGaussianPair(random) {
  const u1 = Math.max(random(), Number.EPSILON);
  const u2 = random();

  const magnitude = Math.sqrt(-2 * Math.log(u1));
  const angle = 2 * Math.PI * u2;

  return {
    x: magnitude * Math.cos(angle),
    y: magnitude * Math.sin(angle),
  };
}
