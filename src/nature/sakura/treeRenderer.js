import { drawBarkSegment } from './barkLighting.js';

function drawBranch(p, g, branch, points) {
  const segments = points.length - 1;

  for (let i = 0; i < segments; i++) {
    const t = (i + 0.5) / segments;
    const width = p.lerp(
      branch.startWidth,
      branch.endWidth,
      t
    );

    const start = points[i];
    const end = points[i + 1];

    const pixelStart = {
      x: start.x * g.width,
      y: start.y * g.height,
    };

    const pixelEnd = {
      x: end.x * g.width,
      y: end.y * g.height,
    };

    drawBarkSegment(g, pixelStart, pixelEnd, width);
  }
}

export function drawTree(p, geometry, g = p) {
  g.push();
  g.noFill();
  g.strokeCap(p.ROUND);

  for (const { branch, points } of geometry) {
    drawBranch(p, g, branch, points);
  }

  g.pop();
}
