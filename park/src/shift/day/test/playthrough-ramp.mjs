// Who can a cart meet on the spring ramp? Lists the people within the ramp's ring on every level, with their heights.
import {fromMenu} from './playthrough-kit.mjs'

export default async function ramp(player) {
  await fromMenu(player, 0, {pictures: false})
  await player.advance({seconds: 20})
  console.log(
    'ring',
    JSON.stringify(
      await player.ev(() => {
        const day = study.work.shift,
          e = day.world.eye,
          out = {levels: day.world.levels, eye: [e.x, e.z, e.r]}
        for (const l of Object.keys(day.world.levels)) {
          const all = (day.bodies?.(l, e.x, e.z, 16) || []).filter(b => {
            const d = Math.hypot(b.x - e.x, b.z - e.z)
            return d > 10.6 && d < 14.4
          })
          out[l] = all.map(b => [b.id.split(':').slice(0, 1)[0] + ':' + b.id.split(':')[2], +Math.hypot(b.x - e.x, b.z - e.z).toFixed(1), +((Math.atan2(b.z - e.z, b.x - e.x) * 180) / Math.PI).toFixed(0), +(b.vx ** 2 + b.vz ** 2).toFixed(1)])
        }
        return out
      }),
    ),
  )
}
