// Flat things that float over a head and always face you: what a guest says, how they feel, and little bursts of feeling.
import * as T from 'three'

const INK = '#142039',
  CREAM = '#fff8e8'
const canvas = (w, h) => Object.assign(document.createElement('canvas'), {width: w, height: h})
function sprite(c, w, h, order = 8) {
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const s = new T.Sprite(new T.SpriteMaterial({map, transparent: true, depthWrite: false, fog: false, toneMapped: false}))
  s.scale.set(w, h, 1)
  s.renderOrder = order
  return s
}
export function drop(s) {
  if (!s) return
  s.removeFromParent()
  if (!s.material.map?.userData.shared) s.material.map?.dispose()
  s.material.dispose()
}

/** Sizes words by how far off the reader is, so the letters never drop much under 15 pixels on a 720p screen. */
export function fitWords(sprite, far, pop = 1) {
  const size = Math.min(3, Math.max(0.7, far * 0.25)) * pop
  sprite.scale.set(512 * 0.0031 * size, sprite.tall * size, 1)
}

/** A speech balloon, wrapped to two or three lines. Its height in meters is in .tall. */
export function balloon(text) {
  const px = 40,
    c = canvas(512, 256),
    x = c.getContext('2d')
  x.font = `800 ${px}px system-ui`
  const lines = ['']
  for (const word of String(text).split(' ')) {
    const next = lines.at(-1) ? lines.at(-1) + ' ' + word : word
    if (x.measureText(next).width > 440 && lines.at(-1)) lines.push(word)
    else lines[lines.length - 1] = next
  }
  const W = Math.min(500, Math.max(...lines.map(l => x.measureText(l).width)) + 56),
    H = lines.length * px * 1.2 + 34
  c.height = Math.ceil(H + 26)
  x.font = `800 ${px}px system-ui`
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillStyle = CREAM
  x.strokeStyle = INK
  x.lineWidth = 6
  x.lineJoin = 'round'
  const L = 256 - W / 2,
    r = 30
  x.beginPath()
  x.moveTo(L + r, 4)
  x.arcTo(L + W, 4, L + W, H, r)
  x.arcTo(L + W, H, L, H, r)
  x.lineTo(276, H)
  x.lineTo(256, H + 20)
  x.lineTo(236, H)
  x.arcTo(L, H, L, 4, r)
  x.arcTo(L, 4, L + W, 4, r)
  x.closePath()
  x.fill()
  x.stroke()
  x.fillStyle = INK
  lines.forEach((l, i) => x.fillText(l, 256, 22 + px * 0.55 + i * px * 1.2))
  const k = 0.0031,
    s = sprite(c, 512 * k, c.height * k, 9)
  s.center.set(0.5, 0)
  s.tall = c.height * k
  return s
}

const MOODS = ['#58e0a8', '#ffd650', '#ff9a4a', '#ff5470']
/** The badge over a waiting guest: a face in the color of the mood and, around it, the patience that is left. */
export function moodBadge() {
  const c = canvas(128, 128),
    x = c.getContext('2d'),
    s = sprite(c, 0.46, 0.46)
  let drawn = ''
  /** mood 0..3, left 0..1 of the ring. */
  s.set = (mood, left = 1) => {
    const key = mood + ':' + Math.round(left * 60)
    if (key === drawn) return
    drawn = key
    x.clearRect(0, 0, 128, 128)
    x.lineCap = 'round'
    x.beginPath()
    x.arc(64, 64, 58, 0, Math.PI * 2)
    x.fillStyle = INK
    x.fill()
    x.beginPath()
    x.arc(64, 64, 52, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, left))
    x.strokeStyle = MOODS[mood]
    x.lineWidth = 11
    x.stroke()
    x.beginPath()
    x.arc(64, 64, 39, 0, Math.PI * 2)
    x.fillStyle = MOODS[mood]
    x.fill()
    x.fillStyle = x.strokeStyle = INK
    x.lineWidth = 7
    for (const e of [-1, 1]) {
      x.beginPath()
      if (mood === 0) {
        x.arc(64 + e * 15, 58, 8, Math.PI, 0)
        x.stroke()
        continue
      }
      x.arc(64 + e * 14, 56, 6, 0, Math.PI * 2)
      x.fill()
      if (mood === 3) {
        x.beginPath()
        x.moveTo(64 + e * 26, 38)
        x.lineTo(64 + e * 6, 48)
        x.stroke()
      }
    }
    x.beginPath()
    if (mood === 0) {
      x.arc(64, 72, 17, 0.1, Math.PI - 0.1)
      x.fill()
    } else {
      if (mood === 1) x.arc(64, 70, 14, 0.5, Math.PI - 0.5)
      else if (mood === 2) {
        x.moveTo(50, 82)
        x.lineTo(78, 82)
      } else x.arc(64, 90, 15, Math.PI + 0.4, -0.4)
      x.stroke()
    }
    s.material.map.needsUpdate = true
  }
  s.set(0)
  return s
}

const drawn = new Map()
function icon(kind) {
  let t = drawn.get(kind)
  if (t) return t
  const c = canvas(96, 96),
    x = c.getContext('2d')
  x.translate(48, 48)
  x.lineJoin = x.lineCap = 'round'
  x.strokeStyle = INK
  x.lineWidth = 6
  const fill = color => {
    x.fillStyle = color
    x.stroke()
    x.fill()
  }
  const path = pts => {
    x.beginPath()
    pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)))
    x.closePath()
  }
  if (kind === 'heart') {
    x.beginPath()
    x.moveTo(0, 34)
    x.bezierCurveTo(-56, -4, -24, -48, 0, -18)
    x.bezierCurveTo(24, -48, 56, -4, 0, 34)
    fill('#ff5f8f')
  } else if (kind === 'star') {
    path(
      Array.from({length: 8}, (_, i) => {
        const r = i % 2 ? 11 : 40,
          a = (i * Math.PI) / 4
        return [r * Math.sin(a), -r * Math.cos(a)]
      }),
    )
    fill('#ffe45c')
  } else if (kind === 'steam') {
    x.beginPath()
    for (const [a, b, r] of [[-14, 8, 18], [8, -10, 22], [20, 12, 15]]) {
      x.moveTo(a + r, b)
      x.arc(a, b, r, 0, Math.PI * 2)
    }
    fill('#f4f1ff')
  } else if (kind === 'drop') {
    x.beginPath()
    x.moveTo(0, -36)
    x.bezierCurveTo(36, 8, 26, 34, 0, 34)
    x.bezierCurveTo(-26, 34, -36, 8, 0, -36)
    fill('#7fd8ff')
  } else if (kind === 'cloud') {
    x.beginPath()
    for (const [a, b, r] of [[-20, -6, 18], [2, -18, 22], [22, -4, 17], [0, -2, 20]]) {
      x.moveTo(a + r, b)
      x.arc(a, b, r, 0, Math.PI * 2)
    }
    fill('#8a86b8')
    x.strokeStyle = '#7fd8ff'
    x.lineWidth = 7
    for (const a of [-20, 0, 20]) {
      x.beginPath()
      x.moveTo(a, 22)
      x.lineTo(a - 6, 38)
      x.stroke()
    }
  } else if (kind === 'vein') {
    x.strokeStyle = '#ff4d5e'
    x.lineWidth = 11
    for (let i = 0; i < 4; i++) {
      x.rotate(Math.PI / 2)
      x.beginPath()
      x.arc(24, 24, 17, Math.PI, Math.PI * 1.5)
      x.stroke()
    }
  } else {
    // a mark such as ? or !
    x.font = '900 76px system-ui'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.lineWidth = 12
    x.strokeText(kind, 0, 4)
    x.fillStyle = '#ffe45c'
    x.fillText(kind, 0, 4)
  }
  t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.userData.shared = true
  drawn.set(kind, t)
  return t
}

/** Little flying feelings. burst() throws some out from a point; step() moves them and clears them away. */
export function createEmotes(parent) {
  const live = []
  return {
    /** kind: heart, star, steam, drop, cloud, vein or a letter. */
    burst(kind, at, n = 1, {rise = 0.5, spread = 0.5, size = 0.22, life = 1.4, gravity = 0} = {}) {
      for (let i = 0; i < n; i++) {
        const s = new T.Sprite(new T.SpriteMaterial({map: icon(kind), transparent: true, depthWrite: false, fog: false, toneMapped: false}))
        const a = n > 1 ? -1 + (2 * i) / (n - 1) : 0
        s.position.set(at.x, at.y + (i % 2) * 0.05, at.z + a * 0.18)
        s.renderOrder = 10
        parent.add(s)
        live.push({
          s,
          size,
          life: life * (0.85 + 0.3 * ((i * 0.618) % 1)),
          age: -i * 0.05,
          v: new T.Vector3(((i % 3) - 1) * spread * 0.3, rise * (0.8 + 0.4 * ((i * 0.37) % 1)), a * spread),
          gravity,
        })
      }
    },
    /** A few big ones in an arc beside and above a face. side: the scene direction from the face's one ear to the other. */
    crown(kinds, head, side, {size = 0.34, life = 2.2} = {}) {
      kinds.forEach((kind, i) => {
        const s = new T.Sprite(new T.SpriteMaterial({map: icon(kind), transparent: true, depthWrite: false, fog: false, toneMapped: false}))
        const u = i % 2 ? 1 : -1,
          high = Math.floor(i / 2),
          out = 0.66 - high * 0.14
        s.position.copy(head).addScaledVector(side, u * out)
        s.position.y += 0.05 + high * 0.5
        s.renderOrder = 10
        parent.add(s)
        const v = new T.Vector3().copy(side).multiplyScalar(u * 0.22)
        v.y = 0.2
        live.push({s, size, life, age: -i * 0.09, v, gravity: 0})
      })
    },
    step(dt) {
      for (let i = live.length - 1; i >= 0; i--) {
        const e = live[i]
        e.age += dt
        const k = e.age / e.life
        if (k >= 1) {
          drop(e.s)
          live.splice(i, 1)
          continue
        }
        e.s.visible = e.age > 0
        if (e.age <= 0) continue
        e.v.y -= e.gravity * dt
        e.v.multiplyScalar(Math.exp(-dt * 0.9))
        e.s.position.addScaledVector(e.v, dt)
        // pop in with a little overshoot, fade at the end
        const pop = k < 0.18 ? 1 + 0.35 * Math.sin((k / 0.18) * Math.PI) - (1 - k / 0.18) ** 2 : 1
        e.s.scale.setScalar(Math.max(0.01, e.size * pop))
        e.s.material.opacity = k > 0.7 ? (1 - k) / 0.3 : 1
      }
    },
    clear() {
      for (const e of live.splice(0)) drop(e.s)
    },
  }
}

/** The guest's code, one letter to a tile. tick(n) turns the first n green: this is the bag being compared. */
export function codeCard(code) {
  const c = canvas(384, 148),
    x = c.getContext('2d'),
    s = sprite(c, 0.96, 0.37, 9)
  let shown = -1
  s.center.set(0.5, 0)
  s.tick = (n, bad = false) => {
    const key = n + (bad ? 100 : 0)
    if (key === shown) return
    shown = key
    x.clearRect(0, 0, 384, 148)
    x.font = '900 84px system-ui'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.lineWidth = 8
    ;[...String(code).slice(0, 3)].forEach((letter, i) => {
      const lit = i < n,
        up = lit && i === n - 1 ? 0 : 10
      x.fillStyle = lit ? (bad ? '#ff5470' : '#58e0a8') : CREAM
      x.strokeStyle = INK
      x.beginPath()
      x.roundRect(12 + i * 124, 6 + up, 112, 128, 24)
      x.fill()
      x.stroke()
      x.fillStyle = INK
      x.fillText(letter, 68 + i * 124, 74 + up)
    })
    s.material.map.needsUpdate = true
  }
  s.tick(0)
  return s
}
