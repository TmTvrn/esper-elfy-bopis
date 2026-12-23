// What the playthrough visits share: getting from the menu into a day, waiting for moments, and the stunts a bot never does.

/** From the front menu into the day `weekday` (0 is Monday), the way a player goes: the week pod, then "Clock in" twice. */
export async function fromMenu(player, weekday = 0, {pictures = true} = {}) {
  await player.ev(async d => {
    const {openSave} = await import('/src/shift/day/save.mjs'),
      save = openSave()
    save.week = {...save.week, day: d}
  }, weekday)
  await player.menu()
  await player.mem('park, before this day')
  if (pictures) await player.shot('menu', 3)
  await player.press('^The week')
  if (pictures) await player.shot('week')
  await player.press('^Clock in')
  await player.wait(1)
  await player.hold()
  await player.advance({seconds: 2})
  if (pictures) await player.shot('clockin', 4)
  await player.press('^Clock in')
  await player.wait(0.5)
  await player.mem('after clock-in')
}

/** Puts the player somewhere, standing still, looking `yaw`. */
export const put = (player, at) =>
  player.ev(a => {
    const w = study.work,
      day = w.shift,
      me = day.me
    Object.assign(me, {l: a.l, x: a.x, z: a.z, y: day.world.levels[a.l], yaw: a.yaw, ramp: null, vx: 0, vz: 0})
    day.driver.reset(me, day.riding)
    w.look(a.yaw, a.pitch ?? 0)
  }, at)

/** Drives with fixed hands for `seconds`: {x, z, run, drift, bell, yaw}. Returns the events told meanwhile. */
export const drive = (player, hands, seconds, kinds) =>
  player.ev(
    ({hands, seconds, kinds}) => {
      const p = window.__p,
        w = study.work,
        day = w.shift,
        from = p.log.length
      let n = 0
      p.drive = () => ({
        x: 0,
        z: 0,
        pitch: 0,
        yaw: hands.turn ? day.me.yaw + hands.turn / 60 : (hands.yaw ?? day.me.yaw),
        ...hands,
        kick: hands.run && !n++,
      })
      let got = null
      for (let i = 0; i < seconds * 60 && w.on; i++) {
        w.run(() => true, 1 / 60)
        got = p.log.slice(from).find(e => kinds?.includes(e.kind))
        if (got) break
      }
      p.drive = null
      w.draw()
      return {
        got: got?.kind || null,
        kinds: [...new Set(p.log.slice(from).map(e => e.kind))],
        speed: day.me.ride?.speed,
        at: [day.me.l, +day.me.x.toFixed(1), +day.me.z.toFixed(1)],
      }
    },
    {hands, seconds, kinds},
  )
