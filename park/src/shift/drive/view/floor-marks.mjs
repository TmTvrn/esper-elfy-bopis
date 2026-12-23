// What riding leaves on the floor: dark marks that fade, and sparks off the brass. Two meshes for all of it, written round and round.
import * as T from 'three'

const MARKS = 420,
  SPARKS = 260,
  FADE = 9 // seconds a mark can be seen
// Park floors carry tiles and rugs up to a hand high, so the marks' depth is taken a little nearer the eye.
const LIFT = 'vec4 near=projectionMatrix*vec4(mv.xyz*.94,1.);gl_Position=projectionMatrix*mv;gl_Position.z=near.z/near.w*gl_Position.w;'

export function createFloorMarks(scene) {
  const place = new Float32Array(MARKS * 4 * 3),
    born = new Float32Array(MARKS * 4 * 3).fill(-99), // birth, strength, side
    index = []
  for (let i = 0; i < MARKS; i++) index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(place, 3).setUsage(T.DynamicDrawUsage))
  g.setAttribute('born', new T.BufferAttribute(born, 3).setUsage(T.DynamicDrawUsage))
  g.setIndex(index)
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: {now: {value: 0}},
    vertexShader: `attribute vec3 born;uniform float now;varying float a,s;
      void main(){float t=clamp((now-born.x)/${FADE.toFixed(1)},0.,1.);a=born.y*(1.-t)*(1.-t);s=born.z;vec4 mv=modelViewMatrix*vec4(position,1.);${LIFT}}`,
    fragmentShader: `varying float a,s;void main(){float e=1.-s*s;gl_FragColor=vec4(.07,.055,.1,a*smoothstep(0.,.55,e));}`,
  })
  const marks = new T.Mesh(g, m)
  marks.frustumCulled = false
  marks.renderOrder = 2
  marks.name = 'wheel marks'

  const at = new Float32Array(SPARKS * 3),
    go = new Float32Array(SPARKS * 3),
    life = new Float32Array(SPARKS * 3).fill(-99), // birth, length, size
    hue = new Float32Array(SPARKS * 3),
    sg = new T.BufferGeometry()
  for (const [k, a] of [['position', at], ['go', go], ['life', life], ['hue', hue]])
    sg.setAttribute(k, new T.BufferAttribute(a, 3).setUsage(T.DynamicDrawUsage))
  const sm = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: {now: {value: 0}, tall: {value: 720}},
    vertexShader: `attribute vec3 go,life,hue;uniform float now,tall;varying vec4 c;
      void main(){float t=now-life.x,f=t/life.y;vec3 p=position+go*t+vec3(0.,-5.5*t*t,0.);p.y=max(p.y,position.y-.05+abs(p.y-position.y+.05)*.25*step(p.y,position.y-.05));
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;c=vec4(mix(vec3(1.),hue,smoothstep(0.,.4,f)),f<0.||f>1.?0.:(1.-f*f));
      gl_PointSize=c.a>0.?life.z*tall*projectionMatrix[1][1]/max(.2,-mv.z):0.;}`,
    fragmentShader: `varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb*(1.+2.*smoothstep(.5,0.,d)),c.a*smoothstep(1.,.2,d));}`,
  })
  const sparks = new T.Points(sg, sm)
  sparks.frustumCulled = false
  sparks.renderOrder = 4
  sparks.name = 'sparks'
  marks.visible = sparks.visible = false
  scene.add(marks, sparks)

  let n = 0,
    k = 0,
    until = 0,
    glow = 0
  const ends = [null, null],
    color = new T.Color()
  return {
    /** One wheel, 0 or 1, at a place of the scene; strong 0 lifts it off the floor. */
    mark(wheel, x, y, z, strong, now, wide = 0.034) {
      const e = ends[wheel]
      if (strong < 0.04) {
        ends[wheel] = null
        return
      }
      if (!e) {
        ends[wheel] = {x, y, z, px: 0, pz: 0, strong: 0}
        return
      }
      const dx = x - e.x,
        dz = z - e.z,
        d = Math.hypot(dx, dz)
      if (d < 0.07) return
      if (d > 1.2) {
        ends[wheel] = null
        return
      }
      const px = (-dz / d) * wide,
        pz = (dx / d) * wide,
        i = n++ % MARKS,
        first = !e.px && !e.pz
      const rows = [
        [e.x - (first ? px : e.px), e.y, e.z - (first ? pz : e.pz), e.strong, -1],
        [e.x + (first ? px : e.px), e.y, e.z + (first ? pz : e.pz), e.strong, 1],
        [x - px, y, z - pz, strong, -1],
        [x + px, y, z + pz, strong, 1],
      ]
      rows.forEach(([a, b, c, s, side], j) => {
        place.set([a, b, c], (i * 4 + j) * 3)
        born.set([now, s, side], (i * 4 + j) * 3)
      })
      for (const a of [g.attributes.position, g.attributes.born]) {
        a.addUpdateRange(i * 12, 12)
        a.needsUpdate = true
      }
      ends[wheel] = {x, y, z, px, pz, strong}
      until = now + FADE
    },
    /** `count` sparks from a place, thrown along (vx, vy, vz) and apart. */
    spark(x, y, z, vx, vy, vz, count, tint, now, size = 0.02) {
      color.set(tint)
      for (let j = 0; j < count; j++) {
        const i = k++ % SPARKS,
          r = () => Math.random() - 0.5,
          wild = 0.35 * Math.hypot(vx, vy, vz) + 0.5
        at.set([x + r() * 0.05, y, z + r() * 0.05], i * 3)
        go.set([vx + r() * wild, vy * (0.5 + Math.random()), vz + r() * wild], i * 3)
        life.set([now, 0.22 + Math.random() * 0.34, size * (0.5 + Math.random())], i * 3)
        hue.set([color.r, color.g, color.b], i * 3)
        for (const a of [sg.attributes.position, sg.attributes.go, sg.attributes.life, sg.attributes.hue]) {
          a.addUpdateRange(i * 3, 3)
          a.needsUpdate = true
        }
      }
      glow = now + 0.7
    },
    frame(now, height) {
      m.uniforms.now.value = sm.uniforms.now.value = now
      sm.uniforms.tall.value = height / 2
      marks.visible = now < until
      sparks.visible = now < glow
    },
    end() {
      scene.remove(marks, sparks)
      for (const o of [g, m, sg, sm]) o.dispose()
    },
  }
}
