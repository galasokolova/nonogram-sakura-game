// One continuous gust cycle for the whole scene.
export function createWind() {
  let time = 0;
  let strength = 0;
  return (dt, enabled) => {
    time += dt;
    strength = Math.max(0, Math.min(1, strength + (enabled ? dt : -dt) / 3));
    const gust = 0.8 + 0.14 * Math.sin(time * 1.3) + 0.06 * Math.sin(time * 2.7);
    return strength * strength * (3 - 2 * strength) * gust;
  };
}
