// What the lessons look at: a few plain facts about the day as it stands.
import {wrapAngle} from '../../core/math.mjs'

const open = line => line.state === 'open' && line.got < line.qty

export function createObserver() {
  let yaw = null,
    far = 0,
    bumped = 0,
    coming = 0

  return {
    event(e) {
      if (e.kind === 'hit' && e.contact?.what === 'person') bumped = 6
      if (e.kind === 'nearby') coming = e.seconds || 40
      if (e.kind === 'arrived') coming = 0
    },
    see(day, dt) {
      const v = day.view(),
        me = day.me,
        target = day.target?.(),
        near = target && target.l === me.l ? Math.hypot(target.x - me.x, target.z - me.z) : 99,
        rate = yaw == null || !dt ? 0 : Math.abs(wrapAngle(me.yaw - yaw)) / dt,
        lines = v.orders.filter(o => o.state === 'carted').flatMap(o => o.lines)
      yaw = me.yaw
      far = near > 12 && lines.some(open) ? far + dt : 0
      bumped = Math.max(0, bumped - dt)
      coming = Math.max(0, coming - dt)
      return {
        clocked: day.clocked !== false,
        offers: v.offers.length,
        orders: v.orders.length,
        held: v.cart.held,
        riding: !!me.ride?.on,
        turning: rate > 0.6,
        hand: day.hand?.type === 'item',
        picks: v.orders.reduce((n, o) => n + o.lines.reduce((m, l) => m + l.got, 0), 0),
        open: lines.some(open),
        near,
        far,
        bumped: bumped > 0,
        ready: v.orders.some(o => o.state === 'carted' && !o.lines.some(l => open(l) || l.state === 'dented')),
        coming: coming > 0,
        waiting: v.orders.some(o => o.car && o.car.who === 'you'),
      }
    },
  }
}
