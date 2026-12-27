import { createSeededRandom } from './seededRandom.js';

function drawParticle(ctx, item, leaf, width, height) {
  ctx.save();
  ctx.translate(item.x * width, item.y * height);
  ctx.rotate(item.angle);
  const size = item.size * (leaf ? 8 : 5);
  ctx.scale(size, size * (0.25 + 0.75 * Math.abs(Math.cos(item.phase))));
  ctx.globalAlpha = 0.9 * Math.min(1, item.age * 3, (1 - item.y) * 10);
  ctx.fillStyle = item.color;
  ctx.beginPath();
  ctx.moveTo(-1, 0);
  if (leaf) {
    ctx.quadraticCurveTo(0, -1, 1, 0);
    ctx.quadraticCurveTo(0, 1, -1, 0);
  } else {
    ctx.bezierCurveTo(0, -0.95, 1.3, -0.7, 0.78, -0.08);
    ctx.lineTo(0.52, 0);
    ctx.bezierCurveTo(1.3, 0.6, 0, 0.96, -1, 0);
  }
  ctx.fill();
  if (leaf) {
    ctx.beginPath();
    ctx.moveTo(-1.25, 0);
    ctx.lineTo(0.65, 0);
    ctx.strokeStyle = 'rgba(92,46,24,0.55)';
    ctx.lineWidth = 0.09;
    ctx.stroke();
  }
  ctx.restore();
}

export function createSeasonalParticles(blossoms, foliage) {
  const random = createSeededRandom(660);
  const active = [];
  let previousSeason;
  let budget = 0;
  function pick(items) {
    return items[Math.floor(random() * items.length)];
  }

  function spawn(p, leaf) {
    const cluster = pick(leaf ? foliage : blossoms);
    const spot = pick(leaf ? cluster.leaves : cluster.blossoms);
    if (!spot) return;
    // Match the tree cache transform without removing the original spot.
    const scale = Math.min(p.width, p.height);
    const x = cluster.x + (spot.x * scale) / p.width;
    const y = cluster.y + (spot.y * scale) / p.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    active.push({
      x,
      y,
      age: 0,
      angle: spot.rotation,
      phase: random() * Math.PI * 2,
      color: 'rgb(' + spot.color.join(',') + ')',
      size: 0.65 + random() * 0.55,
      speed: (leaf ? 0.095 : 0.07) * (0.8 + random() * 0.6),
      spin: random() * 2 - 1,
    });
  }

  return (p, season, dt, wind) => {
    if (season !== previousSeason) {
      previousSeason = season;
      active.length = 0;
      budget = 0;
    }
    const leaf = season === 'autumn';
    if (!leaf && season !== 'spring') return;
    budget += dt * (1.6 + 7 * wind);
    while (budget >= 1) {
      budget--;
      if (active.length < 64) spawn(p, leaf);
    }
    for (let i = active.length - 1; i >= 0; i--) {
      const item = active[i];
      item.age += dt;
      item.phase += dt * (2 + wind);
      item.angle += dt * item.spin * (1.4 + 3 * wind);
      item.x += dt * (0.012 + 0.17 * wind + 0.04 * Math.sin(item.phase));
      item.y +=
        dt * item.speed * (1 + 0.35 * wind + 0.22 * Math.cos(item.phase));
      if (item.y >= 1 || item.x > 1.03 || item.x < -0.03) active.splice(i, 1);
      else drawParticle(p.drawingContext, item, leaf, p.width, p.height);
    }
  };
}
