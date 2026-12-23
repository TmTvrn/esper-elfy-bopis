// Where does the bot stop in the real page, and what is in its way? Catches the first three places and says.
import {fromMenu} from './playthrough-kit.mjs'

const STUCK = `(p.s ||= {x:0,z:0,t:0},
  Math.hypot(day.me.x - p.s.x, day.me.z - p.s.z) > 1.5 || day.ride || day.busy || !day.clocked || day.phaseId === 'break'
    ? (p.s = {x:day.me.x, z:day.me.z, t:day.t}, false) : day.t - p.s.t > 12 && !!p.bot.key)`

export default async function probe(player) {
  await fromMenu(player, 0, {pictures: false})
  for (let n = 0; n < 2; n++) {
    const got = await player.advance({seconds: 400, test: STUCK})
    console.log('got', JSON.stringify(got))
    if (got.why !== 'test') break
    console.log(
      'AT',
      JSON.stringify(
        await player.ev(() => {
          const day = study.work.shift,
            {bot, s} = window.__p,
            {me} = day,
            n = v => +v.toFixed(2),
            hits = [],
            hit = day.hit
          day.hit = c => (hits.push({what: c.what, id: c.id, x: n(c.x), z: n(c.z), speed: n(c.speed)}), hit.call(day, c))
          const trace = []
          for (let i = 0; i < 90; i++) {
            study.work.run(() => true, 1 / 60)
            if (i % 15 === 0) trace.push([n(me.x), n(me.z), n(me.vx), n(me.vz), n(me.yaw % 6.283)])
          }
          day.hit = hit
          const d = day,
            inputs = [],
            seen = {}
          const walk = bot.walk
          bot.walk = function (at, dt, goal) {
            const r = walk.call(this, at, dt, goal)
            seen.walk = {
              to: [at.l, n(at.x), n(at.z), at.stand?.map(n)],
              gave: r && r !== true ? [n(r.x), n(r.z)] : r,
              path: this.path?.length,
            }
            return r
          }
          for (let i = 0; i < 3; i++) {
            const r = bot.input(1 / 60)
            inputs.push([n(r.x), n(r.z), n(r.yaw % 6.283)])
          }
          bot.walk = walk
          const way =
            bot.aim &&
            d.world.routes.from(d.world.routes.to({l: bot.aim.l, x: bot.aim.stand[0], z: bot.aim.stand[1]}, d.cart.held), me, d.cart.held)
          return {
            inputs,
            seen,
            route: way && {len: way.path.length, dist: n(way.dist)},
            flags: {
              ride: !!d.ride,
              busy: d.busy,
              toy: !!d.toy,
              choice: d.choice?.title,
              phase: d.phaseId,
              want: d.want()?.verb,
              idle: d.want()?.idle,
              hand: d.hand?.type,
              cartNear: d.cartNear,
              on: study.work.on,
              atWork: d.atWork,
              playing: d.playing,
              wait: n(bot.wait),
              stuck: bot.stuck,
              tries: bot.tries,
            },
            at: [me.l, n(me.x), n(me.z)],
            goal: bot.key,
            aim: bot.aim && [bot.aim.l, n(bot.aim.x), n(bot.aim.z), bot.aim.stand?.map(n)],
            detour: bot.detour && [n(bot.detour.x), n(bot.detour.z)],
            link: bot.link && {kind: bot.link.kind, out: bot.link.out, stops: bot.link.stops},
            path: bot.path?.slice(0, 8).map(p => [n(p[0]), n(p[1])]),
            cart: [day.cart.held, n(day.cart.x), n(day.cart.z)],
            ride: me.ride && {on: me.ride.on, speed: n(me.ride.speed || 0)},
            trace,
            hits: hits.slice(0, 6),
            bodies: (day.bodies?.(me.l, me.x, me.z, 2.5) || []).map(b => ({id: b.id, x: n(b.x), z: n(b.z), r: b.r, down: b.down})),
            standing: day.standing.filter(b => b.l === me.l && Math.hypot(b.x - me.x, b.z - me.z) < 3),
            here: day.here?.(),
            room: day.world.nav[me.l].stand(me.x, me.z, 0.1),
          }
        }),
      ),
    )
    await player.shot('stuck-' + n)
    // lift it out of there and let it go on
    await player.ev(() => {
      const day = study.work.shift,
        b = window.__p.bot,
        p = b.path?.[Math.min(6, b.path.length - 1)]
      if (p) Object.assign(day.me, {x: p[0], z: p[1]})
      day.driver.reset(day.me, day.riding)
      window.__p.s = null
    })
  }
}
