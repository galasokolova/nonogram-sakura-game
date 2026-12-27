export function drawSnowHaze(p, intensity) {

  if (!intensity) return;
  
  const ctx = p.drawingContext;
  
  const haze = ctx.createLinearGradient(0, 0, 0, p.height);
  
  haze.addColorStop(0, 'rgba(235,243,250,0.12)');
  haze.addColorStop(0.58, 'rgba(235,243,250,0.6)');
  haze.addColorStop(1, 'rgba(235,243,250,0)');
  
  ctx.save();
  ctx.globalAlpha = intensity;
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, p.width, p.height);
  ctx.restore();
}
