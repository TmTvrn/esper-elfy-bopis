// A careless day with three write-ups already filed: a guest, a crewmate and a shelf, the form, let go, and coming back.
import {fromMenu, put} from './playthrough-kit.mjs'
import {office} from './playthrough-office.mjs'

/** Stands a few meters from somebody, looks at them, and runs into them at crash speed. */
const flatten = (player, pick) =>
  player.ev(pick => {
    const day = study.work.shift,
      me = day.me,
      all = pick === 'crew' ? day.standing.filter(b => b.l === '0') : (day.bodies?.(me.l, me.x, me.z, 60) || []).filter(b => !b.down),
      who = all.sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0]
    if (!who) return null
    const nav = day.world.nav['0'],
      from = [0, 1, 2, 3, 4, 5, 6, 7].map(k => [who.x + 3.2 * Math.sin(k), who.z + 3.2 * Math.cos(k)]).find(p => nav.stand(p[0], p[1], 0.3)) || [who.x, who.z - 3],
      yaw = Math.atan2(who.x - from[0], who.z - from[1])
    Object.assign(me, {l: '0', x: from[0], z: from[1], y: day.world.levels['0'], yaw, vx: 0, vz: 0})
    day.driver?.reset(me, day.riding)
    Object.assign(day.cart, {l: '0', x: me.x + Math.sin(yaw) * 0.8, z: me.z + Math.cos(yaw) * 0.8, yaw})
    study.work.look(yaw, -0.12)
    window.__p.kept ||= window.__p.drive
    window.__p.drive = () => ({x: 0, z: 0, yaw})
    day.hit({what: 'person', id: who.id, l: '0', x: who.x, z: who.z, y: day.world.levels['0'] + 0.8, speed: 14, nx: -Math.sin(yaw), nz: -Math.cos(yaw)})
    return {id: who.id, incidents: day.incidents.length}
  }, pick)

async function watch(player, name) {
  for (const [n, s] of [[1, 0.8], [2, 4], [3, 5], [4, 7], [5, 9]]) {
    await player.advance({seconds: s})
    await player.shot(name + '-' + n, 0.5)
  }
  await player.ev(() => (window.__p.drive = window.__p.kept))
}

export default async function careless(player) {
  await player.ev(async () => {
    const {openSave} = await import('/src/shift/day/save.mjs'),
      s = openSave()
    s.week = {...s.week, writeUps: 3}
  })
  await fromMenu(player, 2, {pictures: false})
  console.log('start', JSON.stringify(await player.ev(() => ({writeUps: study.work.shift.week.writeUps}))))
  await player.advance({seconds: 30})
  await put(player, {l: '0', x: 2, z: 14, yaw: 0})
  await player.advance({seconds: 2})
  console.log('guest', JSON.stringify(await flatten(player, 'guest')))
  await watch(player, 'guest')
  console.log('crew', JSON.stringify(await flatten(player, 'crew')))
  await watch(player, 'crewmate')
  await player.advance({seconds: 2000, test: "day.phaseId === 'office'"})
  await player.wait(1)
  await office(player, 'form', 24)
  await player.shot('fired-result', 5)
  console.log('buttons', JSON.stringify(await player.buttons()))
  console.log('summary', JSON.stringify(await player.ev(() => (({incidents, writeUp, writeUps, letGo, bill}) => ({incidents: incidents.length, writeUp, writeUps, letGo, bill}))(study.work.shift.summary()))))
  await player.press('^Be rehired|^Clock in tomorrow')
  await player.wait(3)
  await player.shot('rehired', 4)
  console.log('after', JSON.stringify(await player.buttons()), JSON.stringify(await player.ev(() => ({day: study.work.shift.week.day, writeUps: study.work.shift.week.writeUps, n: study.work.shift.week.n}))))
}
