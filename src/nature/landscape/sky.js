/**
 * Draw the sky gradient into the provided graphics buffer.
 */
export function renderSky(p, g, palette) {
  const ctx = g.drawingContext;
  const gradient = ctx.createLinearGradient(0, 0, 0, g.height);
  gradient.addColorStop(0, 'rgb(' + palette.topColor.join(',') + ')');
  gradient.addColorStop(1, 'rgb(' + palette.bottomColor.join(',') + ')');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, g.width, g.height);
}
