// The evening show: fireworks over the roof when the park closes, three quarters of a minute long. Shells climb from the
// ridge and open as spheres, rings like the neighbour planet's, falling gold and, last of all, a turning Wonder Wheel.
// Every burst throws its colour on the front of the park and the people below. One draw, no pictures, and nothing at all
// is drawn or built until the first show. Reduced motion gets a slower show without the flashes on the ground.
//
//   finale()          start it now (again while it runs: nothing happens)
//   finale(false)     stop it
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'
import {every} from '../core/clock.mjs'
import {light} from '../render/light.mjs'
import {cue} from '../sound/index.mjs'

const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const PER = 120,
  LAST = 45
let seed = 11
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const HUES = [
  ['#ffc35a', '#fff2cf'],
  ['#ff5aa4', '#ffd9ea'],
  ['#46ecdf', '#e6fffb'],
  ['#a274ff', '#efe2ff'],
  ['#b9f53e', '#f6ffd6'],
  ['#ff8432', '#ffe6c2'],
]
// [second, x, z, height of the burst, reach in metres, kind, colours]; kinds: 0 sphere, 1 ring, 2 falling gold, 3 wheel
const SHELLS = []
for (let i = 0; i < 24; i++)
  SHELLS.push([
    1.2 + i * 1.42 + (i % 4 === 3 ? -0.7 : 0),
    -40 + 80 * ((i * 0.618) % 1),
    18 + 34 * ((i * 0.381) % 1),
    50 + 24 * rnd(),
    16 + 9 * rnd(),
    i % 6 === 4 ? 2 : i % 5 === 2 ? 1 : 0,
    HUES[i % 6],
  ])
SHELLS.push(
  [36.4, -30, 30, 56, 20, 0, HUES[1]],
  [36.6, 32, 30, 56, 20, 0, HUES[3]],
  [37.2, -16, 38, 68, 22, 2, HUES[0]],
  [37.4, 20, 38, 68, 22, 2, HUES[0]],
  [38, 1, 28, 66, 27, 3, HUES[0]],
  [38.4, 1, 28, 66, 10, 1, HUES[2]],
)
const U = {uT: {value: -1}, uHalf: {value: new T.Vector2(480, 270)}}
let cloud,
  start = null,
  heard = 0

function build() {
  const n = SHELLS.length * PER,
    at = new Float32Array(n * 3),
    dir = new Float32Array(n * 4),
    col = new Float32Array(n * 3),
    info = new Float32Array(n * 4),
    a = new T.Color(),
    b = new T.Color()
  SHELLS.forEach(([t, x, z, h, r, kind, [c0, c1]], s) => {
    a.set(c0)
    b.set(c1)
    const tilt = rnd() * 0.7 - 0.35,
      turn = rnd() * 6.28,
      o = V(x, h, z),
      up = new T.Vector3(0, 1, 0)
    for (let i = 0; i < PER; i++) {
      const k = s * PER + i,
        q = new T.Vector3()
      if (kind === 1) {
        const g = (i / PER) * 6.2832
        q.set(Math.cos(g), Math.sin(g) * Math.sin(tilt), Math.sin(g) * Math.cos(tilt)).applyAxisAngle(up, turn)
      } else if (kind === 3) {
        if (i < 64) {
          const g = (i / 64) * 6.2832
          q.set(Math.cos(g), Math.sin(g), 0)
        } else {
          const g = (((i - 64) % 8) / 8) * 6.2832,
            f = 0.16 + (0.84 * Math.floor((i - 64) / 8)) / 7
          q.set(Math.cos(g) * f, Math.sin(g) * f, 0)
        }
      } else {
        const y = 1 - (2 * (i + 0.5)) / PER,
          g = i * 2.39996,
          e = Math.sqrt(1 - y * y)
        q.set(Math.cos(g) * e, y, Math.sin(g) * e).multiplyScalar(kind === 2 ? 0.6 + 0.4 * rnd() : 0.88 + 0.12 * rnd())
      }
      at.set([o.x, o.y, o.z], k * 3)
      dir.set([q.x * r, q.y * r, q.z * r, kind], k * 4)
      const m = rnd() < 0.25 ? b : a
      col.set([m.r, m.g, m.b], k * 3)
      info.set([t, rnd(), i / PER, r], k * 4)
    }
  })
  const g = new T.InstancedBufferGeometry(),
    I = (v, s) => new T.InstancedBufferAttribute(v, s)
  g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3))
  g.setIndex([0, 1, 2, 0, 2, 3])
  g.setAttribute('at', I(at, 3))
  g.setAttribute('dir', I(dir, 4))
  g.setAttribute('tone', I(col, 3))
  g.setAttribute('info', I(info, 4))
  g.instanceCount = n
  // Every spark is a streak from where it was to where it is. The first spark of a shell is its climbing comet, the
  // second its flash.
  cloud = new T.Mesh(
    g,
    new T.ShaderMaterial({
      name: 'finale',
      uniforms: U,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      blendSrcAlpha: T.ZeroFactor,
      blendDstAlpha: T.OneFactor,
      vertexShader: `
attribute vec3 at,tone;attribute vec4 dir,info;uniform float uT;uniform vec2 uHalf;varying vec3 vC;varying vec2 vQ;varying float vDisc;
vec3 go(float t){
 float gold=step(1.5,dir.w)*step(dir.w,2.5),wheel=step(2.5,dir.w);vec3 d=dir.xyz;
 if(wheel>.5){float g=t*.5;d.xy=mat2(cos(g),-sin(g),sin(g),cos(g))*d.xy;}
 vec3 p=at+d*(1.-exp(-t*mix(2.5,1.6,gold)));p.y-=mix(.6,1.6,gold)*t*t*(1.-wheel);return p;
}
vec3 climb(float f){f=clamp(f,0.,1.);return vec3(at.x+.5*sin(f*14.)*(1.-f),mix(14.,at.y,1.-(1.-f)*(1.-f)),at.z);}
void main(){
 float t=uT-info.x,up=1.25,k=info.y,first=info.z*${PER}.,a=0.,w=.13;vec3 h=at,q=at;vDisc=0.;
 if(t<0.&&t>-up&&first<.5){float f=(t+up)/up;h=climb(f);q=climb(f-.14);a=.9*smoothstep(1.,.8,f);w=.17;}
 else if(t>=0.){
  float gold=step(1.5,dir.w)*step(dir.w,2.5),wheel=step(2.5,dir.w),life=mix(mix(2.,3.6,gold),5.2,wheel)*(.8+.35*k),age=t/life;
  if(first>.5&&first<1.5&&t<.7){vDisc=1.;a=.5*exp(-t*6.);w=info.w*.8;}
  else if(age<1.){
   h=go(t);q=go(max(0.,t-mix(mix(.2,.6,gold),.1,wheel)*(1.+age)));
   a=(1.-smoothstep(.5,1.,age))*(1.-.6*step(.5,fract(k*17.+t*(5.+6.*k)))*smoothstep(.4,.6,age))*(1.+1.6*exp(-t*6.));
   w=mix(mix(.13,.09,gold),.2,wheel)*(1.-.35*age);
  }
 }
 vC=tone*a;vQ=position.xy;if(a<.004){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec4 A=viewMatrix*vec4(h,1.),B=viewMatrix*vec4(q,1.);if(A.z>-.5||B.z>-.5){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec4 cA=projectionMatrix*A,cB=projectionMatrix*B;float px=max(w*uHalf.y*projectionMatrix[1][1]/-A.z*3.,3.);
 vec2 d=(cA.xy/cA.w-cB.xy/cB.w)*uHalf;float L=length(d);d=L>.5?d/L:vec2(0.,1.);vec2 n=vec2(-d.y,d.x);
 vec4 c=mix(cB,cA,position.y);c.xy+=(n*position.x+d*(position.y*2.-1.))*px/uHalf*c.w;gl_Position=c;
}`,
      fragmentShader: `
varying vec3 vC;varying vec2 vQ;varying float vDisc;
void main(){
 float a;if(vDisc>.5){float r=length(vec2(vQ.x,vQ.y*2.-1.));if(r>1.)discard;a=pow(1.-r,2.);}
 else{float x=vQ.x*vQ.x,y=vQ.y;a=(exp(-x*28.)*1.5+exp(-x*5.)*.35*(1.-x))*pow(y,1.7)*smoothstep(1.,.86,y);}
 vec3 c=vC*a;c+=vec3(dot(vC,vec3(.3)))*a*a*.5*(1.-vDisc);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
    }),
  )
  cloud.name = 'finale'
  cloud.frustumCulled = false
  cloud.renderOrder = 6
  cloud.userData.moving = cloud.userData.plan = true
  ctx.group('air').add(cloud)
}

/** Start the show, or stop it with false. */
export function finale(on = true) {
  if (!on) {
    start = null
    if (cloud) cloud.visible = false
    light.uPkFlash.value.setRGB(0, 0, 0)
    return false
  }
  if (start === null) start = 'now'
  return true
}
/** Whether the show is running. */
export const finaleOn = () => start !== null
const c = new T.Color()
every((t, dt, {cam}) => {
  if (start === null) return
  if (start === 'now') {
    start = t
    heard = 0
  }
  if (!cloud) build()
  const now = (t - start) * (calm ? 0.6 : 1)
  cloud.visible = true
  U.uT.value = now
  U.uHalf.value.set(innerWidth / 2, innerHeight / 2)
  // Heard outdoors and under the glass roof, faint below it.
  const near = cam.position.y > -2 && (-cam.position.z < -3 || cam.position.y > 12) ? 0.8 : 0.2
  for (const s of SHELLS) {
    if (s[0] - 1.2 > heard && s[0] - 1.2 <= now) cue('shell', near * 0.35)
    if (s[0] + 0.12 > heard && s[0] + 0.12 <= now) cue('burst', near * (s[5] === 3 ? 0.5 : 0.4 + 0.6 * rnd()))
  }
  heard = now
  // The colour each burst throws on what stands below.
  const f = light.uPkFlash.value.setRGB(0, 0, 0)
  if (!calm)
    for (const [t0, , , , r, , [c0]] of SHELLS) {
      const a = now - t0
      if (a > 0 && a < 1.6) f.add(c.set(c0).multiplyScalar(Math.exp(-a * 3) * r * 0.021))
    }
  if (now > LAST) finale(false)
})
