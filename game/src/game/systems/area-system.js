// Tracks which area the player is standing in and announces when it changes. Future mechanics
// (music, signage, tasks) can listen for 'area:changed' instead of checking positions themselves.

export class AreaSystem {
  constructor({ player, zoneMap, bus }) {
    Object.assign(this, { player, zoneMap, bus });
    this.current = null;
  }

  get name() {
    return this.current?.name ?? 'Outside';
  }

  fixedUpdate() {
    const zone = this.zoneMap.zoneAt(this.player.x, this.player.z, this.player.y);
    if (zone === this.current) return;
    this.current = zone;
    this.bus.emit('area:changed', zone);
  }
}
