// Barrels that go over when driven into: they hop, skid, roll and lie there until somebody stands them up.
const REACH = 1.15
export class Barrels {
  constructor(places) {
    this.places = places
    this.stand()
  }
  stand() {
    this.list = this.places.map(p => ({x: p.x, z: p.z, y: 0, vx: 0, vy: 0, vz: 0, tip: 0, way: 0, roll: 0, down: false}))
  }
  /** rider: {x, z, vx, vz}. Returns the barrels knocked over in this step, each with how hard. */
  step(rider, dt) {
    const hit = []
    for (const b of this.list) {
      const dx = b.x - rider.x,
        dz = b.z - rider.z,
        d = Math.hypot(dx, dz),
        speed = Math.hypot(rider.vx, rider.vz)
      if (!b.down && d < REACH && speed > 0.5) {
        b.down = true
        b.vx = rider.vx * 0.85 + (dx / (d || 1)) * 2.5
        b.vz = rider.vz * 0.85 + (dz / (d || 1)) * 2.5
        b.vy = 1.8 + speed * 0.28
        b.way = Math.atan2(b.vx, b.vz)
        hit.push({barrel: b, speed})
      }
      if (!b.down) continue
      b.tip = Math.min(1, b.tip + dt * 5)
      b.x += b.vx * dt
      b.z += b.vz * dt
      b.y += b.vy * dt
      b.vy -= 16 * dt
      const slow = b.y > 0 ? 0.2 : 1.8
      if (b.y <= 0) {
        b.y = 0
        b.vy = b.vy < -1.5 ? -b.vy * 0.4 : 0
      }
      b.vx *= Math.exp(-slow * dt)
      b.vz *= Math.exp(-slow * dt)
      b.roll += (Math.hypot(b.vx, b.vz) * dt) / 0.34
    }
    return hit
  }
}
