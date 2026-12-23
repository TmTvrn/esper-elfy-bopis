// The people you work with, and the office. The crew on the floor, the morning roster, the loudspeakers and posters,
// the ambulance when somebody is flattened, and the manager's desk after closing.
import {createTalk} from './bubbles.mjs'
import {createCrew} from './at-work.mjs'
import {createPa} from './pa.mjs'
import {createPosters} from './posters.mjs'
import {createDoughnut} from './doughnut.mjs'
import {createIncidents} from './incident/index.mjs'
import {createClockIn} from './clockin.mjs'
import {createOfficeScreen} from './office/index.mjs'
import {portraits} from './portraits.mjs'
import {DOUGHNUT} from './lines-crew.mjs'
import {makeRng} from '../../../../game/src/core/rng.js'

export function createCrewLifePart(kit) {
  const {scene, world, still, layout, cam} = kit,
    auto = new URLSearchParams(location.search).get('shift') === 'bot'
  let talk, crew, pa, posters, doughnut, incidents, clockin, office, greeted, gave, held

  const part = {
    name: 'crew',
    /** True while the office is still to come after the day is over: the cuff then waits for it before the result. */
    get hasOffice() {
      return !auto && !held
    },
    /** A face for the cuff's Crew page and messages. */
    portrait: id => portraits()[id],
    /** For tests and pictures. */
    get pieces() {
      return {talk, crew, incidents, clockin, office}
    },
    begin(day) {
      const sound = (name, o) => kit.parts.sound?.play(name, o)
      talk = createTalk(cam, sound)
      crew = createCrew({scene, world, still, layout, talk})
      crew.begin(day)
      pa = createPa(talk, makeRng((day.options.seed || 1) * 13 + 1))
      posters = createPosters(scene, world)
      posters.show((day.view().week.day || 1) - 1)
      doughnut = createDoughnut(scene, world)
      incidents = createIncidents({
        scene,
        world,
        still,
        crew,
        crash: () => kit.parts.crash,
        sound: {play: sound, hold: (name, o) => kit.parts.sound?.hold(name, o)},
      })
      clockin = createClockIn({kit, crew})
      office = createOfficeScreen({kit})
      greeted = gave = held = false
    },
    fixed(day, dt) {
      if (day.phaseId === 'clockin' && !greeted && !auto) {
        greeted = true
        clockin.open(day)
      }
      crew.fixed(day, dt)
      if (day.phaseId !== 'clockin') pa.fixed(dt)
      incidents.fixed(day, dt)
    },
    frame(day, eye, dt) {
      talk.frame(dt, day.me.l)
      posters.visible(day.me.l === '0')
      doughnut.frame(day)
    },
    event(e, day) {
      pa.event(e)
      if (e.kind === 'clockIn') {
        clockin.close()
        crew.disperse()
      } else if (e.kind === 'incident') incidents.open(e, day)
      else if (e.kind === 'hit' && e.contact.what === 'person') crew.bumped(day, e.contact.id, e.force)
      else if (e.kind === 'runner') crew.send(e.who, e.state === 'out')
      else if (e.kind === 'phase' && e.id === 'office') {
        if (auto) return
        held = true
        incidents.end(day)
        office.open(day, day.summary(), () => day.act('clockOut'))
      } else if (e.kind === 'phase') {
        crew.roster(day)
        const warm = [...crew.members.values()].some(m => m.here && m.id !== 'brightly' && m.warm > 0.62)
        if (!gave && warm && (e.id === 'midday' || e.id === 'rush')) {
          gave = true
          doughnut.give()
          talk.note(DOUGHNUT[(day.options.seed || 0) % DOUGHNUT.length])
        }
      } else if (e.kind === 'dayOver') {
        office.close()
        incidents.end(day)
        // a day that ends without an office phase still gets its talk, then hands the result to the cuff
        if (!held && !auto)
          office.open(day, e.summary, summary => {
            if (kit.parts.wrist?.result) kit.parts.wrist.result(summary)
            else kit.action('leave')
          })
      }
    },
    end(day) {
      clockin?.close()
      office?.close()
      incidents?.end(day)
      crew?.end(day)
      talk?.clear()
      posters?.end()
      doughnut?.end()
    },
  }
  return part
}
