// The Radbug meadow: the same timed driving as the board line, with a floor of its own and things to send flying.
import {Grid} from '../../sim/floor-grid.mjs'
import {lawn} from '../../../outdoors/shore.mjs'
import {createTimedActivity} from './timed.mjs'
import {RADBUG_COURSE, FIELD, BARRELS, bumps, mudAt, inMud} from '../radbug-course.mjs'
import {Barrels} from '../barrels.mjs'
import {RADBUG} from '../tuning.mjs'
import {buildRadbugScene} from '../view/radbug-scene.mjs'

const ground = (x, z) => lawn(x, z) + bumps(x, z)

export function createRadbugActivity(env) {
  const {day, world, still, scene} = env
  const course = buildRadbugScene(ground, still),
    barrels = new Barrels(BARRELS)
  let inside = null,
    muddy = false,
    flown = 0
  // While you drive, the ground floor is the meadow: open inside a fence nobody can see.
  const field = new Grid('0', 0, FIELD.x0 - 1, FIELD.z0 - 1, FIELD.x1 + 1, FIELD.z1 + 1)
  field.rect([FIELD.x0, FIELD.z0, FIELD.x1 - FIELD.x0, FIELD.z1 - FIELD.z0], 1)
  scene.add(course.root)

  const activity = createTimedActivity(env, {
    course: RADBUG_COURSE,
    vehicle: 'radbug',
    stampAt: RADBUG.stamp,
    seal: 'Meadow Cup',
    ground: (l, x, z) => ground(x, z),
    surface: mudAt,
    scene: {frame: (run, trail, now) => course.frame(run, now, barrels.list)},
    extra: {
      reset() {
        inside ??= world.grids['0']
        world.grids['0'] = field
        barrels.stand()
        flown = 0
        day.me.y = world.levels['0'] + ground(day.me.x, day.me.z)
      },
      step(dt, run) {
        const me = day.me
        me.y = world.levels['0'] + ground(me.x, me.z) // the plain walker knows no hills
        for (const {speed} of barrels.step(me, dt)) {
          flown++
          if (run.state === 'riding') run.penalty += RADBUG.barrel
          env.cue('barrel', Math.min(1, speed / 10))
        }
        const now = inMud(me.x, me.z) && Math.hypot(me.vx, me.vz) > 1
        if (now && !muddy) env.cue('mud')
        muddy = now
      },
      lap: () => barrels.stand(),
      tally: () => (flown ? `${flown} barrels sent flying, ${RADBUG.barrel} s each` : 'Not a barrel touched. Why not?'),
      end() {
        if (inside) world.grids['0'] = inside
        inside = null
      },
    },
  })
  const stop = activity.end
  return Object.assign(activity, {
    end() {
      stop()
      course.dispose()
    },
  })
}
