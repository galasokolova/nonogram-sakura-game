import { sakuraConfig } from './sakuraConfig.js';

/**
 * Render a branch using sampled curve segments.
 */
function drawBranch(p, branch, points) {
  const scale = Math.min(p.width, p.height);
  const segments = points.length - 1;

  p.stroke(...sakuraConfig.barkColor);

  for (let i = 0; i < segments; i++) {
    const t = (i + 0.5) / segments;

    const width = p.lerp(branch.startWidth, branch.endWidth, t);

    const start = points[i];
    const end = points[i + 1];

    p.strokeWeight(width * scale);

    p.line(
      start.x * p.width,
      start.y * p.height,
      end.x * p.width,
      end.y * p.height
    );
  }
}

/**
 * Render the complete tree geometry.
 */
export function drawTree(p, geometry) {
  p.push();

  p.noFill();
  p.strokeCap(p.ROUND);

  for (const { branch, points } of geometry) {
    drawBranch(p, branch, points);
  }

  p.pop();
}
