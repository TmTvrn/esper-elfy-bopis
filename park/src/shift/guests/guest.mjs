// One living guest: the puppet, eased between poses, looking about, blinking, with something to say over their head.
import * as T from 'three'
import {createPuppet} from './puppet.mjs'
import {oneDraw, oneMaterial} from './one-draw.mjs'
import {POSES} from './poses.mjs'
import {balloon, moodBadge, drop} from './balloons.mjs'

const NEAR = 9, // meters within which words are worth reading
  FACE_ENOUGH = 3.2, // and nearer than this the face says it all
  FACE_PARTS = 12 // beyond this the lids and mouths are too small to see, and the badge says the mood
const angle = a => Math.atan2(Math.sin(a), Math.cos(a))
const hand = new T.Vector3()

const paint = oneMaterial({roughness: 0.6})

export function createGuest({species, tint, still = false}) {
  const puppet = createPuppet({species, tint}),
    group = puppet.group,
    B = puppet.size
  const phase = [...species].reduce((s, c) => s + c.charCodeAt(0), tint.charCodeAt(1)) % 17
  const badge = moodBadge()
  badge.position.y = puppet.top + 0.2
  badge.visible = false
  group.add(badge)
  let name = 'stand',
    t = phase,
    since = 0,
    words = null,
    wordsFor = 0,
    step = 0,
    stride = 0,
    blinkIn = 1 + (phase % 4),
    lean = 0,
    frozen = 0,
    moody = false,
    pitch = 0,
    yaw = 0,
    hop = 0,
    pop = 1

  const guest = {
    group,
    puppet,
    top: puppet.top,
    /** Where a held bag sits, in the guest's own space: between the hands. */
    grip: new T.Vector3(),
    holding: false,
    get pose() {
      return name
    },
    face: face => puppet.face.set(face),
    do(pose, face) {
      if (pose !== name && POSES[pose]) {
        name = pose
        since = 0
        pop = 0
      }
      if (face) puppet.face.set(face)
    },
    say(text, seconds = 2.6) {
      drop(words)
      words = null
      if (!text) return
      words = balloon(text)
      wordsFor = seconds
      group.add(words)
      words.born = 0
    },
    /** Hold perfectly still: no breath, no blink, no sway. The beat before a face changes. */
    freeze(seconds) {
      frozen = seconds
    },
    get saying() {
      return !!words
    },
    /** mood 0..3 and the ring of patience left, or null to hide the badge. */
    mood(mood, left) {
      moody = mood != null
      if (moody) badge.set(mood, left)
    },
    /** gaze: a point in the scene to look at, or null to look about. walked: meters covered this frame. */
    frame(dt, gaze, walked = 0, eye) {
      const hushed = frozen > 0
      if (hushed) {
        frozen -= dt
        puppet.face.step(dt, 0)
        return
      }
      t += dt
      since += dt
      pop = Math.min(1, pop + dt * 3.5)
      stride += ((walked > 0 ? 1 : 0) - stride) * (1 - Math.exp(-dt * 9))
      step += (walked / (B.hip * 0.75)) * Math.PI
      const p = POSES[name](still ? 0.2 : t, B, step)
      const k = 1 - Math.exp(-dt * (name === 'wave' || name === 'cheer' || name === 'fist' ? 20 : 11))
      puppet.arms.forEach((arm, i) => {
        arm.at.lerp(hand.fromArray(p.hands[i]), k)
        puppet.solve(arm)
      })
      guest.holding = !!p.bag
      guest.grip.copy(puppet.arms[0].at).add(puppet.arms[1].at).multiplyScalar(0.5)

      // The head finds whoever is worth looking at; otherwise it wanders.
      let turn = 0,
        nod = 0
      if (gaze) {
        const dx = gaze.x - group.position.x,
          dz = gaze.z - group.position.z,
          a = angle(Math.atan2(dx, dz) - group.rotation.y)
        if (Math.abs(a) < 2) {
          turn = Math.max(-1.1, Math.min(1.1, a))
          nod = Math.max(-0.4, Math.min(0.4, Math.atan2(group.position.y + B.hy - gaze.y, Math.hypot(dx, dz))))
        }
      } else if (!still) {
        const u = Math.sin(t * 0.47 + phase),
          v = Math.sin(t * 0.29 + phase * 2)
        turn = 0.8 * Math.sign(u) * Math.max(0, Math.abs(u) - 0.45) * 2
        nod = 0.12 * v
      }
      const ease = 1 - Math.exp(-dt * 8)
      yaw += (turn + (p.yaw || 0) - yaw) * (p.yaw ? k : ease)
      pitch += (nod + (p.pitch || 0) - pitch) * ease
      lean += ((p.lean || 0) - lean) * ease
      hop += ((still ? 0 : p.hop || 0) - hop) * Math.min(1, dt * 30)
      puppet.head.rotation.set(pitch, yaw, still ? 0 : 0.035 * Math.sin(t * 0.8 + phase), 'YXZ')

      // breathing, sway, and a small squash whenever the pose changes
      const breath = still ? 0 : Math.sin(t * 2.1),
        squash = still ? 0 : Math.sin(pop * Math.PI) * 0.035 * (1 - pop * 0.5)
      puppet.lean.rotation.set(lean, 0, still ? 0 : (p.sway || 0) + 0.012 * Math.sin(t * 0.9 + phase))
      puppet.lean.scale.set(1 + squash * 0.7, 1 - squash + breath * 0.004, 1 + squash * 0.7)
      puppet.lean.position.y = hop + (walked > 0 ? 0.025 * Math.abs(Math.sin(step)) : 0)
      puppet.legs.forEach((leg, i) => {
        const swing = Math.sin(step + i * Math.PI) * 0.55 * stride
        leg.rotation.x = swing - (i === 1 && p.tap ? p.tap * 0.16 : 0)
        leg.position.y =
          B.hip * 0.82 + hop + (i === 1 && p.tap ? p.tap * 0.012 : 0) + Math.max(0, Math.cos(step + i * Math.PI)) * 0.05 * stride
      })

      blinkIn -= dt
      if (blinkIn < -0.13) blinkIn = 1.6 + ((t * 7.3) % 3.4)
      puppet.face.step(dt, blinkIn < 0 && !still ? 1 : 0)

      // one thing over a head at a time: the badge for reading from far off, words for reading up close
      const far = eye ? Math.hypot(eye.x - group.position.x, eye.z - group.position.z) : 99,
        size = Math.min(1.5, Math.max(0.62, far / 6))
      puppet.face.group.visible = far < FACE_PARTS
      if (words) {
        wordsFor -= dt
        words.born += dt
        const g = words.born,
          s = still ? 1 : g < 0.22 ? 1 + 0.25 * Math.sin((g / 0.22) * Math.PI) - (1 - g / 0.22) ** 2 : 1
        words.visible = !moody || far < NEAR
        words.material.depthTest = far > NEAR // up close, no lamp or beam may run through the words
        words.scale.set(512 * 0.0031 * s * size, words.tall * s * size, 1)
        words.position.y = puppet.top + 0.14
        if (wordsFor <= 0) guest.say(null)
      }
      badge.visible = moody && !words?.visible && far > FACE_ENOUGH
      if (badge.visible) {
        badge.position.y = puppet.top + 0.2 + (still ? 0 : 0.02 * Math.sin(t * 3))
        badge.scale.setScalar(0.42 * Math.min(1.7, Math.max(1, far / 7)))
      }
    },
    free() {
      drop(words)
      drop(badge)
      one.free()
      puppet.free()
    },
  }
  const one = oneDraw(group, paint, 4)
  return guest
}
