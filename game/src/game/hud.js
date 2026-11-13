// The text in the corner: frame rate, position, the area you are standing in, and the stopwatch.

export class Hud {
  constructor(element, zones) {
    this.element = element;
    this.zones = zones;
    this.fps = 0;
    this.shownAt = 0;
  }

  /** The smallest named area containing the point, so a department wins over the floor around it. */
  areaAt(x, z) {
    let best = null;
    for (const zone of this.zones) {
      if (x < zone.x0 || x > zone.x1 || z < zone.z0 || z > zone.z1) continue;
      const size = (zone.x1 - zone.x0) * (zone.z1 - zone.z0);
      if (!best || size < best.size) best = { name: zone.name, size };
    }
    return best?.name ?? 'Outside';
  }

  update(now, dt, player) {
    if (dt > 0) this.fps = this.fps * 0.9 + (1 / dt) * 0.1;
    if (now - this.shownAt < 250) return;
    this.shownAt = now;
    const p = player.position;
    this.element.textContent =
      `${this.areaAt(p.x, p.z)}\n` +
      `${Math.round(this.fps)} fps   x ${p.x.toFixed(1)}  z ${p.z.toFixed(1)}   stopwatch ${player.timer.toFixed(1)} s${player.timing ? ' (running)' : ''}\n` +
      'WASD/arrows move · Shift run · Tab top-down view · T stopwatch · Esc free mouse';
  }
}
