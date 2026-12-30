/**
 * Draw a single visual element of a blossom cluster.
 */
function drawSpot(g, cluster, spot, scale) {
  const x = cluster.x * g.width + spot.x * scale;
  const y = cluster.y * g.height + spot.y * scale;

  g.oval(x,y,spot.rotation,spot.width*scale,spot.height*scale,spot.color);
}

/**
 * Draw a collection of blossom elements.
 */
function drawLayer(g, clusters, type, scale) {
  for (const cluster of clusters) {
    for (const spot of cluster[type]) {
      drawSpot(g, cluster, spot, scale);
    }
  }
}

/**
 * Render all blossom layers onto a graphics buffer.
 */
export function drawBlossoms(g, clusters) {
  const scale = Math.min(g.width, g.height);

  g.push();

  g.noStroke();
  g.ellipseMode(g.CENTER);

  drawLayer(g, clusters, 'blossoms', scale);
  drawLayer(g, clusters, 'leaves', scale);
  drawLayer(g, clusters, 'highlights', scale);

  g.pop();
}
