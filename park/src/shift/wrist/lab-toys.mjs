// Stand-in toys for the lab, which has no shelves: a few plain solids in bright colors, photographed like the real ones.
import * as T from 'three'
import {picturesFrom} from './toy-pictures.mjs'

const COLORS = ['#ff6f91', '#36c5c0', '#ffc542', '#7c6cf2', '#ff8a4c', '#54c26b', '#4aa3ff']
const sum = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
export function labToys() {
  const renderer = new T.WebGLRenderer({antialias: true, alpha: true})
  picturesFrom({
    renderer,
    hold(key) {
      const n = sum(key),
        w = 0.14 + (n % 5) * 0.02,
        h = 0.13 + (n % 7) * 0.022,
        d = 0.09,
        c = COLORS[n % COLORS.length],
        solid = new T.Mesh(
          n % 3 ? new T.BoxGeometry(w, h, d) : new T.CylinderGeometry(w / 2, w / 2.2, h, 28),
          new T.MeshStandardMaterial({color: c, roughness: 0.4}),
        ),
        label = new T.Mesh(new T.SphereGeometry(w * 0.27, 24, 16), new T.MeshStandardMaterial({color: '#fff6dd', roughness: 0.3})),
        group = new T.Group()
      solid.position.y = h / 2
      label.position.set(0, h * 0.58, d / 2)
      label.scale.z = 0.35
      group.add(solid, label)
      group.userData.size = [w, h, d]
      return group
    },
  })
  return renderer
}
