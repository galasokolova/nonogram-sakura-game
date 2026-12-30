/**
 * Draw a single leaf inside a foliage cluster.
 */
function drawLeaf(g, cluster, leaf, scale) {
  const x = cluster.x * g.width + leaf.x * scale;
  const y = cluster.y * g.height + leaf.y * scale;

  g.oval(x,y,leaf.rotation,leaf.width*scale,leaf.height*scale,[...leaf.color,leaf.opacity*255]);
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
