// Taking yourself somewhere and getting on something, whatever the rules have ready for it.
export function goTo(day, to) {
  const me = day.me
  Object.assign(me, {l: to.l, x: to.x, z: to.z, y: to.y ?? day.world.levels[to.l], yaw: to.yaw, vx: 0, vz: 0, ramp: null})
  day.driver?.reset?.(me)
}
export const where = me => ({l: me.l, x: me.x, y: me.y, z: me.z, yaw: me.yaw})

export function mount(day, id) {
  if (day.mount) return day.mount(id)
  if (day.cart.held) day.park?.()
  day.vehicle = id
}
