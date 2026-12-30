// Reuse four small GPU textures instead of allocating hundreds of
// gradients and paths on every frame.
export function glow(p, color, radial, x, y, w, h, opacity) {
  const cache = (p.glows ??= new Map());
  const key = String(radial) + color;
  let layer = cache.get(key);
  if (!layer) {
    layer = p.createGraphics(96, radial ? 96 : 4);
    const c = layer.drawingContext;
    const ramp = radial
      ? c.createRadialGradient(48, 48, 0, 48, 48, 48)
      : c.createLinearGradient(0, 0, 96, 0);
    const stops = radial
      ? [
          [0, 1],
          [0.35, 0.75],
          [0.7, 0.2],
          [1, 0],
        ]
      : [
          [0, 0],
          [0.35, 0.55],
          [0.5, 1],
          [0.7, 0.45],
          [1, 0],
        ];
    for (const [at, a] of stops)
      ramp.addColorStop(at, 'rgba(' + color + ',' + a + ')');
    c.fillStyle = ramp;
    c.fillRect(0, 0, layer.width, layer.height);
    cache.set(key, layer);
  }
  const c = p.drawingContext;
  const alpha = c.globalAlpha;
  c.globalAlpha = alpha * opacity;
  c.drawImage(layer, x, y, w, h);
  c.globalAlpha = alpha;
}
