// The ping. A bloom of rings runs out from the wrist, and the shelf answers: a bubble with the toy in it, seen through every wall,
// with a small tag that says how far and, when it is behind you or on another floor, which way.
import * as T from 'three'
import {make, dress, toy} from './kit.mjs'
import {LEVEL} from '../sim/work-terms.mjs'
import {PILL} from './glance-glass.mjs'

const ORDER = ['B', '0', '1', '2']
function ringPicture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d'),
    glow = g.createRadialGradient(128, 128, 84, 128, 128, 126)
  glow.addColorStop(0, 'rgba(120,240,255,0)')
  glow.addColorStop(0.62, 'rgba(120,240,255,.5)')
  glow.addColorStop(0.72, 'rgba(255,255,255,1)')
  glow.addColorStop(0.8, 'rgba(60,205,235,.7)')
  glow.addColorStop(1, 'rgba(60,205,235,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, 256, 256)
  return new T.CanvasTexture(c)
}
/** scene, cam: the park's. spotOf(line): {l, x, y, z} in the plan, or null. levels: heights by name. */
export function createSonar({root, scene, cam, spotOf, still}) {
  const tag = make('div', 'pinned'),
    arrow = make('i', 'way'),
    words = make('small')
  dress(tag, {shape: PILL, lift: 2})
  root.append(tag)
  let rings = null,
    until = 0,
    line = null,
    spot = null,
    since = 0,
    said = ''
  const at = new T.Vector3(),
    group = new T.Group()
  group.name = 'ping'
  function build() {
    const map = ringPicture()
    rings = [0, 1, 2].map(() => {
      const s = new T.Sprite(
        new T.SpriteMaterial({map, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false}),
      )
      s.renderOrder = 9000
      group.add(s)
      return s
    })
    scene.add(group)
  }
  const bloom = () => {
    const b = make('div', 'bloom3', {html: '<i></i><i></i><i></i>'})
    root.append(b)
    setTimeout(() => b.remove(), 1500)
  }
  const hush = () => {
    line = spot = null
    group.visible = false
    tag.classList.remove('on')
  }
  return {
    event(e, day) {
      if (e.kind !== 'ping' || !e.line) return
      if (!still) bloom()
      line = e.line
      until = e.until ?? day.t + 4
      since = 0
      spot = spotOf?.(line) || null
      if (!spot || !scene) return
      if (!rings) build()
      group.visible = true
      group.position.set(spot.x, spot.y, -spot.z)
      const t = toy(line.key)
      tag.replaceChildren(tag.querySelector('.dw-skin'), t, make('div', '', [line.shelf && make('b', '', line.shelf), words]), arrow)
      said = ''
      tag.classList.add('on')
    },
    frame(day, dt, now) {
      if (!line) return
      since += dt
      if (day.t > until) return hush()
      if (!spot || !cam) return
      const s = since - 0.25 // the answer takes a moment to come back
      const far = Math.hypot(cam.position.x - spot.x, cam.position.z + spot.z),
        size = Math.max(0.9, far * 0.085)
      rings.forEach((r, i) => {
        const k = still ? 0.35 + i * 0.3 : (((s * 0.75 + i / 3) % 1) + 1) % 1
        r.scale.setScalar(size * (0.35 + k * 1.5))
        r.material.opacity = s < 0 ? 0 : (still ? 0.7 : Math.sin(Math.PI * Math.min(1, k * 1.15)) ** 0.7) * Math.min(1, (until - day.t) * 2)
      })
      // Where the tag goes: beside the shelf, or at the edge of the picture on the side where the shelf is.
      at.set(spot.x, spot.y, -spot.z).project(cam)
      const behind = at.z > 1
      let x = behind ? -at.x : at.x,
        y = behind ? -1 : at.y
      const out = behind || Math.abs(x) > 0.86 || Math.abs(y) > 0.7
      if (out) {
        const m = Math.max(Math.abs(x) / 0.84, Math.abs(y) / 0.62, 0.001)
        if (behind || m > 1) {
          x /= m
          y /= m
        }
      }
      const px = Math.round((x * 0.5 + 0.5) * innerWidth),
        py = Math.round((-y * 0.5 + 0.5) * innerHeight)
      tag.style.transform = `translate(${px}px,${py}px) translate(-50%,${out ? '-50%' : 'calc(-100% - 46px)'})`
      arrow.style.display = out ? '' : 'none'
      if (out) arrow.style.transform = `rotate(${Math.round((Math.atan2(x, y) * 180) / Math.PI)}deg)`
      const l = day.me.l,
        up = ORDER.indexOf(spot.l) - ORDER.indexOf(l),
        w = up && ORDER.includes(l) ? `${up > 0 ? 'Up' : 'Down'} to ${LEVEL[spot.l]}` : `${Math.max(1, Math.round(far))} m`
      if (w !== said) words.textContent = said = w
    },
    end() {
      hush()
      group.removeFromParent()
      if (rings) {
        rings[0].material.map.dispose()
        for (const r of rings) r.material.dispose()
      }
    },
  }
}
