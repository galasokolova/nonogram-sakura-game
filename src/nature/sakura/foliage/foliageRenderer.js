/**
 * Draw a single leaf inside a foliage cluster.
 */
function drawLeaf(g, cluster, leaf, scale) {
  const x = cluster.x * g.width + leaf.x * scale;
  const y = cluster.y * g.height + leaf.y * scale;

  g.push();

  g.translate(x, y);
  g.rotate(leaf.rotation);

  g.fill(
    ...leaf.color,
    leaf.opacity * 255
  );

  g.ellipse(
    0,
    0,
    leaf.width * scale,
    leaf.height * scale
  );

  g.pop();
}

/**
 * Render seasonal foliage onto a graphics buffer.
 */
export function drawFoliage(g, clusters) {
  const scale = Math.min(g.width, g.height);

  g.push();

  g.noStroke();
  g.ellipseMode(g.CENTER);

  for (const cluster of clusters) {
    for (const leaf of cluster.leaves) {
      drawLeaf(g, cluster, leaf, scale);
    }
  }

  g.pop();
}
