// What floats in the air of each land (guide, layer 7: mist, dust, pollen, fireflies). One cloud of small things follows
// the visitor and changes with the land: petals under the market awnings, confetti on the Midway, bubbles in Pipe Row,
// paper on Paper Lane, pollen outdoors by day and fireflies by night. They catch the light of the lamps they drift past.
// One draw, no pictures, nothing in the way of reading a sign: small, sparse and never close to the eye.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {every, time} from '../core/clock.mjs'
import {light} from './light.mjs'
import {landAt} from './power.mjs'

// shape: 0 mote, 1 flake (tumbles), 2 bubble, 3 firefly. drift is metres a second, share how many of the cloud are seen,
// own how much it shines by itself.
const AIR = {
  tide: {shape: 0, c: ['#c8f8ff', '#ffe2ae'], size: 0.027, drift: [0.03, 0.07, 0.02], wob: 0.5, share: 0.5, own: 0.5},
  star: {shape: 1, c: ['#ffe39a', '#8ff0e6'], size: 0.03, drift: [0.02, -0.1, 0.01], wob: 0.4, share: 0.26, own: 0.5},
  pipe: {shape: 2, c: ['#c8ff6a', '#8dfce0'], size: 0.061, drift: [0, 0.2, 0], wob: 0.35, share: 0.2, own: 0.5},
  dig: {shape: 0, c: ['#ffc98a', '#d9a8ff'], size: 0.022, drift: [0.05, -0.015, 0.03], wob: 0.6, share: 0.6, own: 0.12},
  yard: {shape: 0, c: ['#ffc48a', '#fff0c8'], size: 0.023, drift: [0.16, 0.01, 0.05], wob: 0.5, share: 0.55, own: 0.12},
  market: {shape: 1, c: ['#ff9ab8', '#ffd98a'], size: 0.054, drift: [0.07, -0.2, 0.03], wob: 0.7, share: 0.16, own: 0.12},
  clock: {shape: 0, c: ['#ffe3a0', '#fff6dc'], size: 0.02, drift: [0.02, 0.03, 0.03], wob: 0.8, share: 0.6, own: 0.25},
  collect: {shape: 0, c: ['#fff0b8', '#d8ffc0'], size: 0.019, drift: [0.015, -0.01, 0.02], wob: 0.7, share: 0.5, own: 0.12},
  midway: {
    shape: 1,
    c: ['#ff5fb0', '#5ff0e0', '#ffd24a', '#c9ff4a'],
    size: 0.049,
    drift: [0.05, -0.3, 0.02],
    wob: 0.6,
    share: 0.26,
    own: 0.35,
  },
  paper: {shape: 1, c: ['#f7ead0', '#f7ead0', '#e8583c'], size: 0.074, drift: [0.1, -0.18, 0.04], wob: 0.9, share: 0.12, own: 0.1},
  cloud: {shape: 0, c: ['#ffe6ff', '#cfe8ff'], size: 0.046, drift: [0.03, 0.025, 0.02], wob: 0.6, share: 0.36, own: 0.18},
  orchard: {shape: 1, c: ['#ffb6d2', '#fff0f4'], size: 0.051, drift: [0.09, -0.17, 0.05], wob: 0.8, share: 0.22, own: 0.1},
  out: {shape: 0, c: ['#fff8dc', '#ffe9b0'], size: 0.032, drift: [0.22, 0.03, 0.08], wob: 0.8, share: 0.42, own: 0.1},
  fly: {shape: 3, c: ['#e4ff7a', '#ffe27a'], size: 0.06, drift: [0.03, 0.015, 0.02], wob: 1.5, share: 0.34, own: 1.6},
  none: {shape: 0, c: ['#ffffff'], size: 0.014, drift: [0, 0, 0], wob: 0, share: 0, own: 0},
}
const N = 900,
  BOX = [17, 6.4, 17]
const u = {
  uTime: time,
  uCam: {value: new T.Vector3()},
  uDrift: {value: new T.Vector3()},
  uSize: {value: 0.02},
  uWob: {value: 0},
  uShape: {value: 0},
  uShare: {value: 0},
  uOwn: {value: 0},
  uC: {value: Array.from({length: 4}, () => new T.Color())},
  uN: {value: 1},
  uPkField: light.uPkField,
  uPkLamp: light.uPkLamp,
  uSky: {value: new T.Color()},
}
const geo = new T.InstancedBufferGeometry()
geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
geo.setIndex([0, 1, 2, 0, 2, 3])
{
  let s = 7
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  geo.setAttribute('seed', new T.InstancedBufferAttribute(Float32Array.from({length: N * 4}, rnd), 4))
  geo.instanceCount = N
}
const cloud = new T.Mesh(
  geo,
  new T.ShaderMaterial({
    name: 'air',
    uniforms: u,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    // Colour is laid over or added as each kind needs; the scene's own alpha (its gloss) is left alone.
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    blendSrcAlpha: T.ZeroFactor,
    blendDstAlpha: T.OneFactor,
    vertexShader: `
attribute vec4 seed;uniform float uTime,uSize,uWob,uShape,uShare,uN,uOwn,uPkLamp;uniform vec3 uCam,uDrift,uSky;uniform vec3 uC[4];uniform highp sampler3D uPkField;
varying vec2 vQ;varying vec4 vC;
void main(){
 vec3 box=vec3(${BOX.map(v => v.toFixed(1))});float t=uTime,k=seed.w;
 vec3 go=uDrift*(.6+.8*k)*t+uWob*.35*vec3(sin(t*(.3+.4*k)+k*40.),.4*sin(t*(.24+.3*seed.x)+k*17.),cos(t*(.27+.35*seed.y)+k*23.));
 vec3 p=(fract(seed.xyz+(go-uCam)/box)-.5)*box;float d=length(p);
 vec3 w=uCam+p;
 vec4 pk=texture(uPkField,(vec3(w.x,-w.z,w.y)-vec3(-152.,-44.,-6.))/vec3(226.,142.,25.5));
 float seen=step(k,uShare)*smoothstep(.7,1.8,d)*smoothstep(8.4,5.,length(p.xz));
 float s=uSize*(.6+.8*seed.y);vec2 q=position.xy;
 if(uShape>.5&&uShape<1.5){float a=t*(1.2+2.*seed.x)+k*50.,b=t*(.7+1.4*seed.z)+k*31.;q=vec2(q.x*cos(a),q.y*.62*(.35+.65*abs(cos(b))));q=mat2(cos(b*.5),-sin(b*.5),sin(b*.5),cos(b*.5))*q;}
 vec4 v=viewMatrix*vec4(w,1.);v.xy+=q*s;
 vec3 c=uC[int(mod(floor(seed.z*97.),uN))];
 vec3 lit=pk.rgb*uPkLamp*.55+uSky*pk.a;float glow=uOwn;
 if(uShape>2.5){glow=pow(.5+.5*sin(t*(.9+.9*k)+k*60.),6.);seen*=.15+glow;}
 vC=vec4(c*(lit*(1.-uOwn*.5)+glow*1.15),seen);vQ=position.xy;gl_Position=projectionMatrix*v;
 if(seen<.004)gl_Position=vec4(2.,2.,2.,1.);
}`,
    fragmentShader: `
varying vec2 vQ;varying vec4 vC;uniform float uShape;
void main(){
 float r=length(vQ),a;vec3 c=vC.rgb;float over=0.;
 if(uShape<.5)a=exp(-r*r*3.2)*.55;
 else if(uShape<1.5){a=smoothstep(1.,.86,abs(vQ.x)*.8+pow(abs(vQ.y),1.6)*.55);over=1.;c*=.75+.3*vQ.y;}
 else if(uShape<2.5){a=smoothstep(1.,.93,r)*(.12+.75*smoothstep(.62,.95,r))+.9*smoothstep(.28,.12,length(vQ-vec2(-.38,.42)));over=.12;}
 else a=exp(-r*r*16.)*1.6+exp(-r*r*2.6)*.35;
 a*=vC.a;if(a<.004||r>1.42)discard;gl_FragColor=vec4(c*a,a*over);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  }),
)
cloud.name = 'air'
cloud.frustumCulled = false
cloud.renderOrder = 20
cloud.userData.moving = true
let kind = 'none',
  strength = 0,
  added = false
/** Hold one land's air for a review sheet. */
const level = y => (y < -0.2 ? 'B' : y < 5.8 ? '0' : y < 11.8 ? '1' : '2')
every((t, dt, {cam, night, cut}) => {
  if (!added) {
    added = true
    ctx.group('air').add(cloud)
    cloud.userData.plan = true
  }
  const p = cam.position,
    want = cut ? {land: 'none'} : landAt(level(p.y - 1), p.x, -p.z)
  let next = want.land
  if (next === 'out' && night) next = 'fly'
  if (!AIR[next]) next = 'none'
  if (next !== kind) {
    strength = Math.max(0, strength - dt * 1.6)
    if (strength <= 0 || AIR[kind].share === 0) kind = next
  } else strength = Math.min(1, strength + dt * 0.9)
  const A = AIR[kind]
  cloud.visible = A.share > 0
  u.uCam.value.copy(p)
  u.uDrift.value.set(A.drift[0], A.drift[1], -A.drift[2])
  u.uSize.value = A.size
  u.uWob.value = A.wob
  u.uShape.value = A.shape
  u.uOwn.value = A.own
  u.uShare.value = A.share * strength * (want.room ? 0.55 : 1)
  u.uN.value = A.c.length
  A.c.forEach((c, i) => u.uC.value[i].set(c))
})
/** The colour of daylight on floating things. The sky sets it with the hour. */
export const airSky = (c, k) => u.uSky.value.copy(c).multiplyScalar(k)
