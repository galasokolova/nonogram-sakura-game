/**
 * Represent the normalized geometry of a tree branch.
 */
export class Branch {
  constructor(config) {
    this.id = config.id;

    this.start = { ...config.start };
    this.control1 = { ...config.control1 };
    this.control2 = { ...config.control2 };
    this.end = { ...config.end };

    this.startWidth = config.startWidth;
    this.endWidth = config.endWidth;
  }
  /**
   * Calculate a point on the cubic Bézier curve.
   *
   * @param {number} t - Curve parameter between 0 and 1.
   * @returns {{x: number, y: number}} Normalized point.
   */
  getPoint(t) {
    const u = 1 - t;

    const b0 = u ** 3;
    const b1 = 3 * u ** 2 * t;
    const b2 = 3 * u * t ** 2;
    const b3 = t ** 3;

    return {
      x:
        b0 * this.start.x +
        b1 * this.control1.x +
        b2 * this.control2.x +
        b3 * this.end.x,

      y:
        b0 * this.start.y +
        b1 * this.control1.y +
        b2 * this.control2.y +
        b3 * this.end.y,
    };
  }

  /**
   * Sample the branch curve into a collection of points.
   *
   * @param {number} segments - Number of curve segments.
   * @returns {Array<{x: number, y: number}>} Sampled points.
   */
  samplePoints(segments = 32) {
    if (!Number.isInteger(segments) || segments < 1) {
      throw new RangeError('Segments must be a positive integer.');
    }

    const points = [];

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;

      points.push(this.getPoint(t));
    }

    return points;
  }

  /**
   * Calculate the unit tangent vector of the branch curve.
   *
   * @param {number} t - Curve parameter between 0 and 1.
   * @returns {{x: number, y: number}} Unit tangent vector.
   */
  getTangent(t) {
    const u = 1 - t;

    const dx =
      3 * u ** 2 * (this.control1.x - this.start.x) +
      6 * u * t * (this.control2.x - this.control1.x) +
      3 * t ** 2 * (this.end.x - this.control2.x);

    const dy =
      3 * u ** 2 * (this.control1.y - this.start.y) +
      6 * u * t * (this.control2.y - this.control1.y) +
      3 * t ** 2 * (this.end.y - this.control2.y);

    const length = Math.hypot(dx, dy);

    if (length === 0) {
      return { x: 0, y: 0 };
    }

    return {
      x: dx / length,
      y: dy / length,
    };
  }

  /**
   * Calculate a perpendicular unit normal vector.
   *
   * @param {number} t - Curve parameter between 0 and 1.
   * @returns {{x: number, y: number}} Normal vector.
   */
  getNormal(t) {
    const tangent = this.getTangent(t);

    return {
      x: -tangent.y,
      y: tangent.x,
    };
  }
}
