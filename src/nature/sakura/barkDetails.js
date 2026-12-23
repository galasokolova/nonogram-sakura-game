import { sakuraConfig } from './sakuraConfig.js';
import { createSeededRandom } from './seededRandom.js';

/**
 * Generate deterministic organic details for a branch.
 */
export function generateBarkDetails(branch, random) {
  const config = sakuraConfig.barkDetails;

  if (branch.startWidth < config.minBranchWidth) {
    return [];
  }

  const length = Math.hypot(
    branch.end.x - branch.start.x,
    branch.end.y - branch.start.y
  );

  const count = Math.round(length * config.density);

  const details = [];

  for (let i = 0; i < count; i++) {
    const t = random();

    const point = branch.getPoint(t);

    const width = branch.startWidth + (branch.endWidth - branch.startWidth) * t;

    const sizeRatio =
      config.minSizeRatio +
      random() * (config.maxSizeRatio - config.minSizeRatio);

    const aspectRatio =
      config.minAspectRatio +
      random() * (config.maxAspectRatio - config.minAspectRatio);

    const size = width * sizeRatio;

    const offset = (random() * 2 - 1) * config.offsetRatio;

    const tangent = branch.getTangent(t);

    const rotationOffset = (random() * 2 - 1) * config.rotationVariation;

    const colorIndex = Math.floor(random() * config.colors.length);

    details.push({
      x: point.x,
      y: point.y,

      width: size * aspectRatio,
      height: size,

      tangent,
      offset: width * offset,
      rotationOffset,

      color: [...config.colors[colorIndex]],
    });
  }

  return details;
}

/**
 * Generate bark details for the complete tree.
 */
export function generateTreeBarkDetails(branches) {
  const random = createSeededRandom(sakuraConfig.barkDetails.seed);

  return branches.flatMap((branch) => generateBarkDetails(branch, random));
}

/**
 * Render organic details aligned with the branch direction.
 */
export function drawBarkDetails(p, details) {
  const scale = Math.min(p.width, p.height);

  p.push();
  p.noStroke();
  p.ellipseMode(p.CENTER);

  for (const detail of details) {
    const angle = Math.atan2(
      detail.tangent.y * p.height,
      detail.tangent.x * p.width
    );

    const normalX = -Math.sin(angle);
    const normalY = Math.cos(angle);

    const offset = detail.offset * scale;

    p.push();

    p.translate(
      detail.x * p.width + normalX * offset,
      detail.y * p.height + normalY * offset
    );

    p.rotate(angle + detail.rotationOffset);

    p.fill(...detail.color);

    p.ellipse(0, 0, detail.width * scale, detail.height * scale);

    p.pop();
  }

  p.pop();
}
