// Somebody likes you: a doughnut rides on the corner of your cart.
import * as T from 'three'

export function createDoughnut(scene, world) {
  const g = new T.Group(),
    dough = new T.Mesh(new T.TorusGeometry(0.075, 0.04, 10, 24), new T.MeshStandardMaterial({color: '#d99a52', roughness: 0.55})),
    icing = new T.Mesh(new T.TorusGeometry(0.075, 0.033, 10, 24), new T.MeshStandardMaterial({color: '#ff6fa3', roughness: 0.3})),
    bit = new T.BoxGeometry(0.006, 0.006, 0.022),
    paints = ['#fff4c2', '#8ff7ff', '#7c5cc9'].map(color => new T.MeshBasicMaterial({color}))
  dough.rotation.x = icing.rotation.x = Math.PI / 2
  icing.position.y = 0.014
  g.add(dough, icing)
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4,
      r = 0.062 + (i % 3) * 0.013,
      s = new T.Mesh(bit, paints[i % 3])
    s.position.set(Math.cos(a) * r, 0.047, Math.sin(a) * r)
    s.rotation.y = a * 3
    g.add(s)
  }
  g.name = 'doughnut'
  g.visible = false
  scene.add(g)
  let on = false
  return {
    give() {
      on = true
    },
    frame(day) {
      const c = day.cart,
        yaw = c.yaw ?? 0
      g.visible = on && c.l === day.me.l
      if (!g.visible) return
      // front left corner of the cart, on the rail
      const x = c.x + Math.sin(yaw) * 0.42 - Math.cos(yaw) * 0.26,
        z = c.z + Math.cos(yaw) * 0.42 + Math.sin(yaw) * 0.26
      g.position.set(x, world.levels[c.l] + 1.1, -z)
    },
    end() {
      scene.remove(g)
      for (const o of [dough.geometry, icing.geometry, bit, dough.material, icing.material, ...paints]) o.dispose()
    },
  }
}
