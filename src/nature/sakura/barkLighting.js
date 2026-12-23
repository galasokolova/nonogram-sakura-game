import { sakuraConfig } from './sakuraConfig.js';

/**
 * Render a backlit branch segment.
 */
export function drawBarkSegment(p, start, end, width) {
  const scale = Math.min(p.width, p.height);

  p.stroke(...sakuraConfig.barkColor);
  p.strokeWeight(width * scale);

  p.line(start.x, start.y, end.x, end.y);
}
