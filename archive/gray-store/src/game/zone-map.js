// Answers "which area is this spot in?" from the world's named floor rectangles.

export class ZoneMap {
  constructor(zones) {
    // Smallest first, so a department wins over the big floor area around it.
    this.zones = [...zones].sort((a, b) => area(a) - area(b));
  }

  /** The smallest zone containing the point, or null when outside every zone. */
  zoneAt(x, z, y = 0) {
    for (const zone of this.zones) {
      if (zone.y != null && Math.abs(zone.y - y) > 0.8) continue;
      if (x >= zone.x0 && x <= zone.x1 && z >= zone.z0 && z <= zone.z1) return zone;
    }
    return null;
  }
}

function area(zone) {
  return (zone.x1 - zone.x0) * (zone.z1 - zone.z0);
}
