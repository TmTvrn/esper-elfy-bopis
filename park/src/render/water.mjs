// All moving liquid in the park: guide streams, pools, the spring, waterfalls and goo. One shader, no pictures.
// It runs along its own path, breaks into light webs, foams at the bank, glints, follows the hour outdoors, stays bright
// at night and mirrors the room (the lens reads its gloss). Coordinates are plan metres: x east, y up, z north.
//
//   pool({level,y,outline,tone,flow,foam,group})   a flat surface inside [[x,z],...]; flow [dx,dz] in metres a second
//   ring({level,y,at:[x,z],r0,r1,a0,a1,speed,tone})   a disc, a moat or part of one; it turns at `speed` metres a second
//   ribbon({level,y,path,w,speed,tone})             a stream along a line. Give y as a list to follow a slope
//   fall({level,from:[x,y,z],to:[x,y,z],w,tone,bow})   a sheet of falling water, foam at the foot
//   Tones: tide (the park's cyan line), spring, lagoon, river, lake, sea, goo, amber.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {time} from '../core/clock.mjs'
import {light} from './light.mjs'

const TONES = {
  // deep, shallow, web of light, foam, how much it glows by itself, web size in metres, thickness, how much web in open water
  tide: ['#0a4a86', '#1fb4d8', '#8ff6fa', '#eaffff', 0.95, 0.34, 0],
  spring: ['#0b3f86', '#16a3c4', '#7af0ea', '#f2fff4', 0.9, 0.62, 0],
  lagoon: ['#127f8c', '#36cdb8', '#b9fff0', '#fffdf0', 0.75, 0.5, 0],
  river: ['#164f7a', '#2aa3b8', '#a6f2ee', '#ffffff', 0.45, 0.8, 0],
  lake: ['#0b4f8c', '#2fc2c2', '#a8f6ea', '#ffffff', 0.5, 1.5, 0, 0.42],
  sea: ['#12386e', '#1f80a6', '#8adfe6', '#ffffff', 0.4, 2.6, 0, 0.3],
  goo: ['#1f6a1e', '#62d62a', '#d9ff6a', '#f6ffb8', 0.95, 0.55, 1],
  amber: ['#8a3d12', '#f09a2a', '#ffe08a', '#fff4cf', 0.95, 0.5, 1],
}
const VERT = `
attribute float edge;attribute float speed;varying vec3 vW;varying vec2 vQ;varying float vE,vS;
#include <common>
#include <fog_pars_vertex>
void main(){
 vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vQ=uv;vE=edge;vS=speed;
 vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`
const FRAG = `
varying vec3 vW;varying vec2 vQ;varying float vE,vS;
uniform float uTime,uGlow,uSize,uThick,uNet,uPkLamp,uPkLens,uFall;uniform vec3 uDeep,uShallow,uWeb,uFoam,uPkPaint,uSkyC;uniform highp sampler3D uPkField;
#include <common>
#include <fog_pars_fragment>
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y);}
// Thin bright lines between slowly wandering cells, the way light nets on a pool floor.
float web(vec2 p,float t,float w){
 vec2 i=floor(p),f=p-i;float a=9.,b=9.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h2(i+g);o=.5+.4*sin(t+6.2831*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}
 return 1.-smoothstep(w*.12,w,b-a);
}
void main(){
 float t=uTime,far=max(length(dFdx(vQ)),length(dFdy(vQ)))/uSize,near=1.-smoothstep(.25,1.1,far);
 vec2 q=vec2(vQ.x-t*vS,vQ.y)/uSize;
 q+=.16*vec2(sin(q.y*2.1+t*.9),cos(q.x*1.7-t*.7));
 float slow=mix(1.,.45,uThick),w=mix(.2,.42,uThick);
 float a=web(q,t*.9*slow,w),b=web(q*1.9+vec2(t*.13,-t*.09)+7.,t*1.3*slow,w*1.2);
 float net=(a*.7+b*.4)*near;
 float swell=vn(q*.42+vec2(-t*.12,t*.07));
 if(uNet<1.){float bed=vn(vQ*.055+3.)*.65+vn(vQ*.13)*.35;swell=mix(swell,smoothstep(.2,.85,bed),.7);net*=mix(uNet*(.35+1.1*bed),1.,smoothstep(.0,.55,vE));}
 vec3 c=mix(uDeep,uShallow,clamp(.18+.55*swell+.42*vE,0.,1.));
 if(uFall>.5){float s=vn(vec2(vQ.y*9.,vQ.x*.7-t*vS*.7)),s2=vn(vec2(vQ.y*23.,vQ.x*1.6-t*vS*1.6));net=smoothstep(.45,.9,s*.6+s2*.5)*1.1;c=mix(uShallow,uWeb,.25+.4*s);}
 c=mix(c,uWeb,net*mix(.55,.45,uThick));
 // Foam lies against the bank and breaks off in scallops.
 float lap=vE*(uNet<1.?.86:1.)+.2*vn(q*1.7+vec2(t*.22,0.))-.1+.07*sin(t*1.4+vQ.x*2.3);
 float foam=smoothstep(.74,.82,lap)*(.7+.3*vn(q*5.))+.55*smoothstep(.5,.53,lap)*(1.-smoothstep(.56,.6,lap))*near;
 c=mix(c,uFoam,clamp(foam,0.,1.)*mix(.85,.4,uThick));
 vec4 pk=texture(uPkField,(vec3(vW.x,-vW.z,vW.y)-uMin)/uExt);
 vec3 v=normalize(cameraPosition-vW);float f=pow(1.-abs(v.y),4.)*(1.-uFall);
 c=mix(c,mix(pk.rgb*uPkLamp*.5+.05,uSkyC,pk.a),f*.38);
 // A lit sheet in the open follows the hour, but keeps its own glow.
 c*=mix(vec3(1.),max(uPkPaint,vec3(uGlow*.62))+pk.rgb*uPkLamp*.12,pk.a);
 float star=pow(a*b,2.)*step(.8,h2(floor(q*1.9)).x)*near*step(1.,uNet);
 // Open water twinkles instead: four-pointed glints that open and close, one cell in nine.
 if(uNet<1.&&uFall<.5){vec2 g=vQ*.8,id=floor(g),o=h2(id+3.7),d=abs(fract(g)-.25-.5*o);float r=h2(id+9.).x,ph=fract(t*.28+r*13.),tw=smoothstep(0.,.12,ph)*(1.-smoothstep(.12,.34,ph))*step(.89,h2(id+5.).y);
  float arm=.3*tw+1e-4;star=(max(0.,1.-(d.x+7.*d.y)/arm)+max(0.,1.-(d.y+7.*d.x)/arm))*tw*1.6*(1.-smoothstep(.5,2.2,far*uSize*.8));}
 c+=uFoam*star*.9*mix(vec3(1.),max(uPkPaint,vec3(.5)),pk.a);
 gl_FragColor=vec4(c,mix(1.,mix(.3,1.,clamp(foam+uFall,0.,1.)),uPkLens));
 #include <fog_fragment>
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const shared = {
  uTime: time,
  uPkField: light.uPkField,
  uPkLamp: light.uPkLamp,
  uPkLens: light.uPkLens,
  uPkPaint: light.uPkPaint,
  uSkyC: {value: new T.Color('#82d7f5')},
}
/** The colour of the open sky in the water. The viewer sets it with the hour. */
export const waterSky = c => shared.uSkyC.value.copy(c)
const mats = new Map()

export function liquid(tone = 'tide', falling = false) {
  const key = tone + falling
  if (mats.has(key)) return mats.get(key)
  const [deep, shallow, web, foam, glow, size, thick, net = 1] = TONES[tone] || TONES.tide,
    C = c => ({value: new T.Color(c)}),
    n = x => x.toFixed(1)
  const min = [-152, -44, -6],
    ext = [226, 142, 25.5]
  const m = new T.ShaderMaterial({
    name: 'water',
    vertexShader: VERT,
    fragmentShader: FRAG.replaceAll('uMin', 'vec3(' + min.map(n) + ')').replaceAll('uExt', 'vec3(' + ext.map(n) + ')'),
    uniforms: {
      ...T.UniformsUtils.clone(T.UniformsLib.fog),
      ...shared,
      uDeep: C(deep),
      uShallow: C(shallow),
      uWeb: C(web),
      uFoam: C(foam),
      uGlow: {value: glow},
      uSize: {value: size},
      uThick: {value: thick},
      uNet: {value: net},
      uFall: {value: +falling},
    },
    fog: true,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 0,
    polygonOffsetUnits: -2,
  })
  mats.set(key, m)
  return m
}
// One mesh per level and tone, so a whole land of water is one draw.
const open = new Map()

function sheet({group, level = '0', tone = 'tide', falling = false}) {
  const g = typeof group === 'string' ? ctx.group(group) : group || ctx.group('water' + level),
    key = (g.uuid || g.name) + tone + falling
  if (!open.has(key)) open.set(key, {g, tone, falling, p: [], q: [], e: [], s: []})
  return open.get(key)
}
const push = (S, [x, y, z], u, v, e, s) => {
  S.p.push(x, y, -z)
  S.q.push(u, v)
  S.e.push(e)
  S.s.push(s)
}
const face = (S, ...pts) => {
  for (let i = 1; i < pts.length - 1; i++) for (const k of [0, i, i + 1]) push(S, ...pts[k])
}

/** Build everything asked for so far. The viewer calls it after the rooms are built. */
export function finishWater() {
  for (const S of open.values()) {
    if (!S.p.length) continue
    const G = new T.BufferGeometry()
    G.setAttribute('position', new T.Float32BufferAttribute(S.p, 3))
    G.setAttribute('uv', new T.Float32BufferAttribute(S.q, 2))
    G.setAttribute('edge', new T.Float32BufferAttribute(S.e, 1))
    G.setAttribute('speed', new T.Float32BufferAttribute(S.s, 1))
    const m = new T.Mesh(G, liquid(S.tone, S.falling))
    m.name = 'water'
    S.g.add(m)
    m.userData.plan = true // already at its place in the new plan
  }
  open.clear()
}
const area = r =>
  r.reduce((s, p, i) => {
    const q = r[(i + 1) % r.length]
    return s + p[0] * q[1] - q[0] * p[1]
  }, 0) / 2

function inset(r, d) {
  const n = r.length
  return r.map((p, i) => {
    const a = r[(i + n - 1) % n],
      b = r[(i + 1) % n],
      u = [p[0] - a[0], p[1] - a[1]],
      v = [b[0] - p[0], b[1] - p[1]],
      lu = Math.hypot(...u) || 1,
      lv = Math.hypot(...v) || 1
    const nx = -u[1] / lu - v[1] / lv,
      nz = u[0] / lu + v[0] / lv,
      l = Math.hypot(nx, nz) || 1,
      c = Math.max(0.4, (nx * -u[1] + nz * u[0]) / lu / l)
    return [p[0] + ((nx / l) * d) / c, p[1] + ((nz / l) * d) / c]
  })
}

export function pool({outline, y = 0, foam = 0.7, flow = [0, 0], ...where}) {
  const S = sheet(where),
    r = area(outline) < 0 ? [...outline].reverse() : outline,
    i = inset(r, foam),
    k = Math.hypot(...flow),
    a = Math.atan2(flow[1], flow[0]),
    cos = Math.cos(a),
    sin = Math.sin(a)
  const at = ([x, z], e) => [[x, y, z], x * cos + z * sin, -x * sin + z * cos, e, k]
  r.forEach((p, n) => {
    const m = (n + 1) % r.length
    face(S, at(p, 1), at(r[m], 1), at(i[m], 0), at(i[n], 0))
  })
  for (const t of T.ShapeUtils.triangulateShape(
    i.map(p => new T.Vector2(...p)),
    [],
  ))
    face(S, ...t.map(n => at(i[n], 0)))
}

/** Open water between two loops of the same number of plan points. */
export function between({a, b, y = 0, speed = 0.2, ...where}) {
  const S = sheet(where),
    n = a.length,
    at = ([x, z]) => [[x, y, z], x, z, 0, speed]
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    face(S, at(a[i]), at(a[j]), at(b[j]), at(b[i]))
  }
}

export function ring({at: [cx, cz], r0 = 0, r1, a0 = 0, a1 = Math.PI * 2, y = 0, foam = 0.7, speed = 0.25, ...where}) {
  const S = sheet(where),
    n = Math.max(12, Math.round((a1 - a0) * r1 * 1.1)),
    mid = (r0 + r1) / 2 || 1,
    R = [r0, ...(r0 ? [Math.min(r0 + foam, mid)] : []), Math.max(r1 - foam, mid), r1],
    E = [r0 ? 1 : 0, ...(r0 ? [0] : []), 0, 1]
  const at = (k, j) => {
    const a = a0 + ((a1 - a0) * k) / n
    return [[cx + Math.cos(a) * R[j], y, cz + Math.sin(a) * R[j]], a * mid, R[j], E[j], speed]
  }
  for (let k = 0; k < n; k++) for (let j = 0; j < R.length - 1; j++) face(S, at(k, j), at(k + 1, j), at(k + 1, j + 1), at(k, j + 1))
}

export function ribbon({path, y = 0, w = 0.6, speed = 0.8, foam = 0.45, ...where}) {
  const S = sheet(where),
    n = path.length,
    h = w / 2,
    f = Math.min(foam, 0.45) * w,
    Y = i => (Array.isArray(y) ? y[i] : y)
  let run = 0
  const side = path.map((p, i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(n - 1, i + 1)],
      u = [p[0] - a[0], p[1] - a[1]],
      v = [b[0] - p[0], b[1] - p[1]],
      lu = Math.hypot(...u) || 0,
      lv = Math.hypot(...v) || 0
    const U = lu ? u.map(q => q / lu) : v.map(q => q / lv),
      W = lv ? v.map(q => q / lv) : U,
      nx = -U[1] - W[1],
      nz = U[0] + W[0],
      l = Math.hypot(nx, nz) || 1,
      c = Math.max(0.35, (nx * -U[1] + nz * U[0]) / l)
    return [nx / l / c, nz / l / c]
  })
  for (let i = 0; i < n - 1; i++) {
    const l = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]),
      at = (k, o, e) => [[path[k][0] + side[k][0] * o, Y(k), path[k][1] + side[k][1] * o], run + (k === i ? 0 : l), o, e, speed]
    for (const [a, b, ea, eb] of [[-h, -h + f, 1, 0], [-h + f, h - f, 0, 0], [h - f, h, 0, 1]])
      if (b > a) face(S, at(i, a, ea), at(i + 1, a, ea), at(i + 1, b, eb), at(i, b, eb))
    run += l
  }
}

export function fall({from, to, w = 1, speed = 3, bow = 0.35, ...where}) {
  const S = sheet({...where, falling: true}),
    n = 6,
    dx = to[0] - from[0],
    dz = to[2] - from[2],
    l = Math.hypot(dx, dz) || 1e-6,
    H = from[1] - to[1]
  const nx = l > 0.02 ? -dz / l : 1,
    nz = l > 0.02 ? dx / l : 0,
    Q = k => {
      const t = k / n,
        o = Math.sqrt(t) * (1 - bow) + t * bow
      return [from[0] + dx * o, from[1] - H * t * t * (1 - bow) - H * t * bow, from[2] + dz * o]
    }
  const at = (k, s) => {
    const [x, y, z] = Q(k)
    return [
      [x + (nx * s * w) / 2, y, z + (nz * s * w) / 2],
      (H * k) / n,
      (s * w) / 2,
      k === n ? 1 : Math.abs(s) * 0.35 + 0.25 * (k / n) ** 3,
      speed,
    ]
  }
  for (let k = 0; k < n; k++)
    for (const [a, b] of [[-1, 0], [0, 1]])
      face(S, at(k, a), at(k, b), at(k + 1, b), at(k + 1, a))
}
