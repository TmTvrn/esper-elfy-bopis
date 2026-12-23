// What you ride when it is not the cart, seen from where you stand or sit: bars that turn, a nose that dips, a hood on springs.
import * as T from 'three'
import {wireLight} from '../../../render/light.mjs'
import {piece} from '../../stage/stage-kit.mjs'
import {RADBUG, SCOOTER} from './vehicle-models.mjs'
import {createSpring} from './spring.mjs'
import {drawnRide} from './pose.mjs'

const at = (o, [x, y, z]) => {
  o.position.set(x, y, -z) // the models look along +z in the kit, and -z in the scene
  return o
}
const grips = (parent, places) =>
  places.map(([x, y, z, turn = 0, roll = 0]) => {
    const h = piece('hand_bar')
    h.position.set(x, y, z)
    h.rotation.set(0.15, turn, roll)
    parent.add(h)
    return h
  })

/** Each returns {root, frame(ride, dt, now, share)}. */
const MAKE = {
  scooter() {
    const root = new T.Group(),
      deck = piece('ride_scooter_deck'),
      stem = at(new T.Group(), SCOOTER.stem),
      steer = createSpring(200, 20)
    stem.add(piece('ride_scooter_bars'))
    grips(stem, [[-0.335, 0.752, 0.36, -0.5], [0.335, 0.752, 0.36, 0.5]])
    // The mirrors show the light behind you, sliding by as you go.
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 128
    const x = c.getContext('2d'),
      sky = x.createLinearGradient(0, 0, 0, 64)
    sky.addColorStop(0, '#8fc7e8')
    sky.addColorStop(0.55, '#ffe9c2')
    sky.addColorStop(1, '#c99a6e')
    x.fillStyle = sky
    x.fillRect(0, 0, 64, 64)
    x.fillRect(0, 64, 64, 64)
    for (let i = 0; i < 9; i++) {
      x.fillStyle = `rgba(${i % 2 ? '70,60,110' : '255,250,235'},.5)`
      x.fillRect((i * 23) % 60, 30 + ((i * 11) % 14), 5 + (i % 3) * 4, 20)
    }
    const picture = new T.CanvasTexture(c)
    picture.colorSpace = T.SRGBColorSpace
    picture.repeat.set(0.8, 0.5)
    const glass = new T.MeshBasicMaterial({map: picture})
    for (const s of [-1, 1]) {
      const m = new T.Mesh(new T.CircleGeometry(0.046, 24), glass)
      m.scale.set(1.25, 0.85, 1)
      m.position.set(s * SCOOTER.mirrors[0], SCOOTER.mirrors[1], 0.281)
      m.rotation.set(-0.06, s * -0.16, 0)
      m.userData.own = true
      stem.add(m)
    }
    root.add(deck, stem)
    return {
      root,
      shift: 0.34,
      frame(ride, dt, now, share) {
        stem.rotation.y = -steer.step(ride.steer * 0.3, dt)
        root.position.y = 0.03 + (Math.sin(now * 2.6) * 0.012 + Math.sin(now * 19) * 0.0015 * ride.throttle) * share
        picture.offset.x = (picture.offset.x + ride.turning * dt * 0.12 + 1) % 1
      },
      end() {
        picture.dispose()
        glass.dispose()
      },
    }
  },
  board() {
    const root = new T.Group(),
      plank = piece('ride_board')
    root.add(plank)
    return {
      root,
      shift: 0.42,
      frame(ride, dt, now, share) {
        root.position.y = 0.03 + Math.sin(now * 2.1) * 0.014 * share
        plank.rotation.z = -ride.lean * 0.75
        plank.rotation.y = -ride.steer * 0.1
      },
    }
  },
  radbug() {
    const root = new T.Group(),
      body = new T.Group(),
      hood = at(piece('radbug_hood'), RADBUG.hood),
      dash = at(piece('radbug_dash'), RADBUG.dash),
      column = at(new T.Group(), RADBUG.steering),
      disc = piece('radbug_steering'),
      flap = createSpring(420, 7),
      steer = createSpring(160, 18),
      heave = createSpring(120, 7),
      wheels = RADBUG.wheels.map(p => {
        const g = at(new T.Group(), p),
          w = piece('radbug_wheel'),
          s = at(piece('radbug_spring'), [p[0] * 0.62, 0.5, p[2] * 0.94])
        g.add(w)
        root.add(g, s)
        return {g, w, s, y: p[1], front: p[2] > 0, hop: createSpring(300, 12)}
      })
    column.rotation.x = -0.5
    column.add(disc)
    grips(disc, [[-0.128, 0.03, 0.01, 0.2, 1.1], [0.128, 0.03, 0.01, -0.2, -1.1]])
    body.add(piece('radbug_shell'), hood, dash, column)
    root.add(body)
    let was = 0
    return {
      root,
      shift: 0.25,
      frame(ride, dt, now, share) {
        disc.rotation.z = -steer.step(ride.steer * 1.5, dt)
        const jump = ride.vy - was
        was = ride.vy
        heave.push(-Math.min(2.5, ride.land * 0.1) - jump * 0.05)
        const y = heave.step(0, dt) * 0.12
        body.position.y =
          Math.max(-0.12, Math.min(0.12, y)) + share * Math.sin(ride.rolled * 7) * 0.004 * Math.min(1, Math.abs(ride.speed) / 5)
        body.rotation.z = (ride.lean / 0.55) * 0.07
        body.rotation.x = -ride.squeeze * 0.04
        // The hood never sits quite still.
        flap.push(
          (Math.sin(ride.rolled * 13) * 0.24 * Math.min(1, Math.abs(ride.speed) / 6) +
            ride.bumpy * Math.sin(now * 57) * 1.4 +
            ride.land * 0.12) *
            share *
            dt *
            60 *
            0.4,
        )
        hood.rotation.x = Math.max(0, flap.step(0, dt)) * 0.09 + Math.sin(now * 41) * 0.0022 * share
        for (const w of wheels) {
          if (ride.bumpy > 0.05) w.hop.push(Math.sin(ride.rolled * 5 + w.g.position.x * 3 + w.g.position.z * 5) * ride.bumpy * 0.8)
          w.g.position.y = w.y + Math.max(-0.05, Math.min(0.1, w.hop.step(ride.air ? -0.08 : 0, dt) * 0.15))
          w.g.rotation.y = w.front ? -ride.steer * 0.42 : 0
          w.w.rotation.x = -ride.rolled / 0.36
          w.s.scale.y = 1 + (body.position.y - w.g.position.y + w.y) * 2.5
        }
      },
    }
  },
}

export function createVehicleView(scene) {
  const made = {}
  let shown = null
  const heading = new T.Group()
  scene.add(heading)
  heading.name = 'your vehicle'
  return {
    root: heading,
    frame(day, eye, dt, now, share) {
      const r = day.me.ride,
        v = r.on && MAKE[r.vehicle] ? r.vehicle : null
      if (v !== shown) {
        if (shown) made[shown].root.removeFromParent()
        if (v) {
          if (!made[v]) {
            made[v] = MAKE[v]()
            wireLight(made[v].root)
          }
          heading.add(made[v].root)
        }
        shown = v
      }
      heading.visible = !!v
      if (!v) return
      const p = drawnRide(day.me, eye),
        q = made[v]
      heading.position.set(p.x + Math.sin(p.heading) * q.shift, p.y, -(p.z + Math.cos(p.heading) * q.shift))
      // On a floating thing the whole of it banks; wheels stay on the ground.
      heading.rotation.set(0, -p.heading, 0, 'YXZ')
      q.frame(r, dt, now, share)
      if (v !== 'radbug') {
        q.root.rotation.z = -p.lean * (v === 'board' ? 0.5 : 0.4)
        q.root.rotation.x = -r.squeeze * 0.07
      }
    },
    end() {
      scene.remove(heading)
      for (const q of Object.values(made)) {
        q.end?.()
        q.root.traverse(o => o.userData.own && o.geometry.dispose())
      }
    },
  }
}
