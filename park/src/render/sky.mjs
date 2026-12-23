// The sky over the park through one whole day. An hour from 0 to 24 sets the sky, the sun or moon and its shadows, the
// colour of the far mountains and clouds, the base light under every roof and how strongly the lamps stand out.
//
//   paintSky(mesh)        give the far scenery (horizon.mjs) this sky; its three kinds of facets are told apart by `kind`
//   dayAt(hour)           every value for that hour, blended from the table below
//   setSky(day,{sun,sky,world})   put it on the lights
//   HOURS                 the named times the page offers
import * as T from 'three'
import {waterSky} from './water.mjs'
import {airSky} from './floating-air.mjs'

export const HOURS = {dawn: 6.3, morning: 9, day: 14.5, golden: 17.9, dusk: 19.25, night: 22}
/** Lamps, windows and pools are out from here on. */
export const isNight = h => h >= 19.05 || h < 5.9

// top, high, low, rim: the sky at 70, 32, 12 and 2 degrees. belt: the horizon opposite a low sun, and how much of it. key: the sun or moon and its strength. amb: light from above,
// from below, strength. relit: how much the far peaks answer to the real sun. n: how much of the night paint is on.
const NIGHT = {
  n: 1,
  stars: 1,
  planet: 1,
  top: '#0a0d2e',
  high: '#161a4c',
  low: '#2c2a70',
  rim: '#51428e',
  belt: '#51428e',
  beltK: 0,
  halo: '#9fc4ff',
  haloK: 0.2,
  cloud: '#3a3a72',
  under: '#241f4e',
  peak: '#2b2b62',
  mist: '#2f2c6c',
  haze: 0.34,
  relit: 0.5,
  key: '#a9d4ee',
  keyK: 0.62,
  amb: ['#5e70b8', '#241a3c', 0.4],
  fog: ['#1a1a44', 70, 300],
  indoor: [0.74, 0.68, 1.18],
  lamp: 1.12,
  eve: 1,
  shine: 0.85,
  glow: 0.9,
  air: [0.0066, 0.0006, 0.03, 0.003],
  out: 1,
  shade: 0.85,
  paint: [0.24, 0.27, 0.46],
  side: 0.34,
}
const TABLE = [
  {h: 0, ...NIGHT},
  {h: 4.7, ...NIGHT},
  {
    h: 6.3,
    n: 0.3,
    stars: 0.12,
    planet: 0.5,
    top: '#4656b0',
    high: '#9a94e0',
    low: '#f6aebf',
    rim: '#ffdcae',
    belt: '#c3a6e6',
    beltK: 0.8,
    halo: '#ffd3a0',
    haloK: 0.9,
    cloud: '#ffd9cf',
    under: '#b79fe0',
    peak: '#b7a0d8',
    mist: '#f0b4c4',
    haze: 0.36,
    relit: 0.8,
    key: '#ffc79c',
    keyK: 1.15,
    amb: ['#cdc6ff', '#a07a92', 1.2],
    fog: ['#dcb0c6', 90, 320],
    indoor: [0.7, 0.63, 0.88],
    lamp: 1,
    eve: 0.45,
    shine: 1,
    glow: 0.78,
    air: [0.007, 0.0014, 0.03, 0.0026],
    out: 0.75,
    shade: 1,
    paint: [0.86, 0.72, 0.8],
    side: 0.55,
  },
  {
    h: 9,
    n: 0,
    stars: 0,
    planet: 0.28,
    top: '#4a62c4',
    high: '#5fa6ee',
    low: '#a9e0f2',
    rim: '#fff0c8',
    belt: '#d8e4f6',
    beltK: 0.35,
    halo: '#fff0c8',
    haloK: 0.6,
    cloud: '#ffffff',
    under: '#f1ecff',
    peak: '#f2f0ff',
    mist: '#bfe3f2',
    haze: 0.12,
    relit: 0.4,
    key: '#ffe3b4',
    keyK: 1.75,
    amb: ['#ecf3ff', '#cc969a', 1.8],
    fog: ['#b9dcea', 130, 345],
    indoor: [0.82, 0.76, 0.92],
    lamp: 1,
    eve: 0,
    shine: 1,
    glow: 0.7,
    air: [0.005, 0.0016, 0.03, 0.0018],
    out: 0.35,
    shade: 1,
    paint: [1, 0.97, 0.95],
    side: 0.25,
  },
  {
    h: 12.5,
    n: 0,
    stars: 0,
    planet: 0.2,
    top: '#4848ae',
    high: '#4d96ec',
    low: '#82d7f5',
    rim: '#ffebbd',
    belt: '#ffebbd',
    beltK: 0,
    halo: '#fff3d0',
    haloK: 0.45,
    cloud: '#ffffff',
    under: '#ffffff',
    peak: '#ffffff',
    mist: '#aed7e8',
    haze: 0,
    relit: 0.15,
    key: '#ffe6bc',
    keyK: 1.78,
    amb: ['#f3f7ff', '#d09599', 1.93],
    fog: ['#aed7e8', 142, 354],
    indoor: [0.86, 0.8, 0.95],
    lamp: 1,
    eve: 0,
    shine: 1,
    glow: 0.7,
    air: [0.0045, 0.0016, 0.03, 0.0016],
    out: 0.3,
    shade: 1,
    paint: [1, 1, 1],
    side: 0,
  },
  {
    h: 15,
    n: 0,
    stars: 0,
    planet: 0.2,
    top: '#4848ae',
    high: '#4d96ec',
    low: '#82d7f5',
    rim: '#ffebbd',
    belt: '#ffebbd',
    beltK: 0,
    halo: '#fff3d0',
    haloK: 0.45,
    cloud: '#ffffff',
    under: '#ffffff',
    peak: '#ffffff',
    mist: '#aed7e8',
    haze: 0,
    relit: 0.15,
    key: '#ffe6bc',
    keyK: 1.78,
    amb: ['#f3f7ff', '#d09599', 1.93],
    fog: ['#aed7e8', 142, 354],
    indoor: [0.86, 0.8, 0.95],
    lamp: 1,
    eve: 0,
    shine: 1,
    glow: 0.7,
    air: [0.0045, 0.0016, 0.03, 0.0016],
    out: 0.3,
    shade: 1,
    paint: [1, 1, 1],
    side: 0,
  },
  {
    h: 17.9,
    n: 0.06,
    stars: 0,
    planet: 0.42,
    top: '#4a50b8',
    high: '#9d8fe0',
    low: '#ffb896',
    rim: '#ffdf93',
    belt: '#e59ac6',
    beltK: 0.92,
    halo: '#ffc46a',
    haloK: 1,
    cloud: '#ffe0b8',
    under: '#d79ac8',
    peak: '#f0b8b8',
    mist: '#ffbe96',
    haze: 0.28,
    relit: 0.85,
    key: '#ffb866',
    keyK: 2.1,
    amb: ['#d6c6ff', '#c67c86', 1.4],
    fog: ['#e8b4a4', 105, 330],
    indoor: [0.76, 0.67, 0.86],
    lamp: 1,
    eve: 0.16,
    shine: 1,
    glow: 0.78,
    air: [0.0075, 0.0022, 0.03, 0.0028],
    out: 0.6,
    shade: 1,
    paint: [1, 0.78, 0.74],
    side: 0.8,
  },
  {
    h: 19.25,
    n: 0.35,
    stars: 0.25,
    planet: 0.85,
    top: '#2a2674',
    high: '#7a4cc0',
    low: '#e8729e',
    rim: '#ffac78',
    belt: '#9a5fbe',
    beltK: 0.85,
    halo: '#ff9a5c',
    haloK: 1,
    cloud: '#f59ac0',
    under: '#7450b0',
    peak: '#8a64b4',
    mist: '#a85ca8',
    haze: 0.4,
    relit: 0.9,
    key: '#ff9c78',
    keyK: 0.85,
    amb: ['#a98ff0', '#6e4276', 1.02],
    fog: ['#8c5ca4', 95, 310],
    indoor: [0.76, 0.68, 1.04],
    lamp: 1.06,
    eve: 0.72,
    shine: 0.95,
    glow: 0.86,
    air: [0.0074, 0.0014, 0.03, 0.003],
    out: 0.95,
    shade: 1,
    paint: [0.6, 0.45, 0.7],
    side: 0.5,
  },
  {h: 20.5, ...NIGHT},
  {h: 24, ...NIGHT},
]
for (const k of TABLE)
  for (const [n, v] of Object.entries(k)) {
    if (typeof v === 'string') k[n] = new T.Color(v)
    else if (Array.isArray(v)) k[n] = v.map(q => (typeof q === 'string' ? new T.Color(q) : q))
  }
// Elevation and azimuth (degrees, clockwise from north) of the light. The light stays at least 9 degrees up so shadows
// keep an edge; only the disc you see goes down to the ridge.
const PATH = [
  [5.6, -3, 78],
  [6.3, 5, 84],
  [9, 33, 128],
  [12.5, 59, 205],
  [14.5, 54.5, 237.2],
  [16.5, 30, 246],
  [17.9, 14, 251],
  [19.25, 1.5, 257],
  [19.9, -5, 260],
]
const along = (list, h) => {
  let i = 0
  while (i < list.length - 2 && h > list[i + 1][0]) i++
  const a = list[i],
    b = list[i + 1],
    t = Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0])))
  return a.map((v, k) => v + (b[k] - v) * t)
}
const toward = (el, az) => {
  el *= Math.PI / 180
  az *= Math.PI / 180
  return new T.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az))
}
const MOON = toward(34, 232)

export function dayAt(h) {
  h = ((h % 24) + 24) % 24
  let i = 0
  while (i < TABLE.length - 2 && h > TABLE[i + 1].h) i++
  const a = TABLE[i],
    b = TABLE[i + 1]
  let t = Math.min(1, Math.max(0, (h - a.h) / (b.h - a.h)))
  t = t * t * (3 - 2 * t)
  const o = {hour: h, night: isNight(h)},
    mix = (p, q) => (p?.isColor ? p.clone().lerp(q, t) : p + (q - p) * t)
  for (const k of Object.keys(a)) if (k !== 'h') o[k] = Array.isArray(a[k]) ? a[k].map((v, j) => mix(v, b[k][j])) : mix(a[k], b[k])
  const [, el, az] = along(PATH, h),
    down = h < 5.9 || h > 19.6
  o.disc = toward(el, az)
  o.light = down ? MOON.clone() : toward(Math.max(9, el), az)
  // The hand-over from sun to moon happens while neither is bright.
  if (down && h > 19.6 && h < 20.5) o.keyK *= (h - 19.6) / 0.9
  else if (h > 19.25 && h <= 19.6) o.keyK *= 1 - (h - 19.25) / 0.35
  if (h > 4.7 && h < 5.9) o.keyK *= 1 - (h - 4.7) / 1.2
  else if (h >= 5.9 && h < 6.3) o.keyK *= (h - 5.9) / 0.4
  return o
}

const u = Object.fromEntries(
  ['uTop', 'uHigh', 'uLow', 'uRim', 'uBelt', 'uHalo', 'uCloud', 'uUnder', 'uPeak', 'uMist', 'uKey'].map(k => [k, {value: new T.Color()}]),
)
Object.assign(u, {
  uHaloK: {value: 0},
  uBeltK: {value: 0},
  uHaze: {value: 0},
  uStars: {value: 0},
  uPlanet: {value: 0},
  uRelit: {value: 0},
  uTime: {value: 0},
  uDisc: {value: new T.Vector3(0, 1, 0)},
  uAt: {value: toward(33, 47)},
})

export function paintSky(mesh) {
  mesh.material = new T.ShaderMaterial({
    uniforms: u,
    side: T.DoubleSide,
    fog: false,
    vertexShader: `
attribute vec3 color;attribute float kind;varying vec3 vC,vW;varying float vK;uniform float uTime;
void main(){
 vec3 p=position;
 if(kind>.5&&kind<1.5){float a=uTime*.0011;p.z+=28.;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;p.z-=28.;}
 vec4 w=modelMatrix*vec4(p,1.);vC=color;vW=w.xyz;vK=kind;gl_Position=projectionMatrix*viewMatrix*w;
}`,
    fragmentShader: `
varying vec3 vC,vW;varying float vK;
uniform vec3 uTop,uHigh,uLow,uRim,uBelt,uHalo,uCloud,uUnder,uPeak,uMist,uKey,uDisc,uAt;uniform float uHaloK,uBeltK,uHaze,uStars,uPlanet,uRelit,uTime;
float rnd(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wave(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1,1)),f.x),f.y);}
// away: 0 towards the sun, 1 opposite, where a low sun leaves a band of rose and lilac.
float away;
vec3 band(float e){vec3 c=mix(uRim,uLow,smoothstep(1.,12.,e));c=mix(c,uBelt*mix(.86,1.,smoothstep(-2.,9.,e)),uBeltK*smoothstep(.12,.8,away)*(1.-smoothstep(9.,30.,e)));c=mix(c,uHigh,smoothstep(9.,33.,e));return mix(c,uTop,smoothstep(28.,72.,e));}
// Our neighbour: a banded world with a tilted ring. Only its lit side adds light, as the moon does by day.
vec4 world(vec3 d){
 vec3 r=normalize(cross(uAt,vec3(0.,1.,0.))),up=cross(r,uAt);vec2 q=vec2(dot(d,r),dot(d,up))/.105;
 if(dot(d,uAt)<.5||length(q)>3.)return vec4(0.);
 q=mat2(.92,-.39,.39,.92)*q;vec3 c=vec3(0.);float body=0.,aa=fwidth(q.x)*1.5,l=length(q);
 if(l<1.+aa){
  vec3 n=vec3(q,sqrt(max(0.,1.-l*l)));float lit=smoothstep(-.12,.62,dot(n,normalize(vec3(-.8,.12,.46))));
  float s=n.y*6.+.5*sin(n.x*3.+n.y*9.);vec3 b=mix(vec3(.98,.66,.52),vec3(.62,.44,.9),.5+.5*sin(s));b=mix(b,vec3(1.,.9,.74),.35+.35*sin(s*2.3+1.));
  body=1.-smoothstep(1.-aa,1.+aa,l);c=b*lit*body;c+=vec3(.5,.6,1.)*pow(l,7.)*lit*.5*body;
 }
 vec2 g=vec2(q.x,q.y/.24);float a=length(g),ring=smoothstep(1.4,1.46,a)*(1.-smoothstep(2.3,2.36,a))*(.55+.45*sin(a*26.))*(1.-smoothstep(1.84,1.87,a)*(1.-smoothstep(1.92,1.95,a)));
 if(q.y>0.)ring*=1.-body;                                     // the far half passes behind
 ring*=1.-.85*smoothstep(.1,.5,q.x)*step(0.,q.y)*step(abs(q.x),1.4);  // the body's shadow on it
 c=mix(c,vec3(1.,.86,.72)*.8,ring*.8);return vec4(c,max(body,ring*.8));
}
void main(){
 vec3 d=normalize(vW-cameraPosition),c;float e=degrees(asin(clamp(d.y,-1.,1.))),s=max(dot(d,uDisc),0.);
 away=.5-.5*dot(normalize(d.xz+1e-5),normalize(uDisc.xz+1e-5));
 float glow=pow(s,5.)*.28+pow(s,28.)*.4+pow(s,220.)*.6;
 if(vK<.5){
  c=band(e);c=mix(c,uHalo,clamp(glow*uHaloK,0.,.85)*smoothstep(-14.,2.,e+8.));
  // Long thin banks of high cloud, lit by the same sun.
  vec2 hq=mat2(.92,.39,-.39,.92)*d.xz/(max(d.y,0.)+.28);
  float hi=wave(vec2(hq.x*.9+uTime*.0007,hq.y*3.4))*.62+wave(vec2(hq.x*3.3,hq.y*9.))*.38;
  c=mix(c,mix(mix(uCloud,uUnder,uStars*.55),uHalo,(.3+.5*pow(s,4.))*(1.-.7*uStars)),smoothstep(.56,.86,hi)*smoothstep(14.,26.,e)*(1.-smoothstep(40.,66.,e))*.34);
  vec4 w=uPlanet>.01?world(d):vec4(0.);
  if(uStars>.01){
   float row=floor(e*.62);vec2 g=vec2(atan(d.x,d.z)*cos(radians((row+.5)/.62))*57.3,e)*.62,i=floor(g),f=fract(g)-.5;float r=rnd(i),big=step(.965,r);
   vec2 o=(vec2(rnd(i+7.),rnd(i+13.))-.5)*.7;float t=length(f-o),px=fwidth(g.y);
   float star=smoothstep(max(.045+.05*big,px*1.3),0.,t)*step(.72,r)*(.35+.65*rnd(i+3.)+big)*(.8+.2*sin(uTime*(1.+3.*rnd(i+5.))+r*40.));
   c+=mix(vec3(.75,.85,1.),vec3(1.,.82,.7),rnd(i+9.))*star*uStars*smoothstep(3.,16.,e)*(1.-w.a);
   // A quiet veil of teal and violet above the north ridge.
   float az=atan(d.x,-d.z),v=wave(vec2(az*5.+uTime*.012,uTime*.02))*.6+wave(vec2(az*17.-uTime*.02,3.))*.4;
   float veil=smoothstep(.42,.9,v)*smoothstep(8.,20.,e)*exp(-max(0.,e-17.-9.*v)*.11)*smoothstep(1.5,.4,abs(az+.25));
   c+=mix(vec3(.12,.75,.62),vec3(.55,.28,.95),smoothstep(14.,36.,e))*veil*uStars*.34*(1.-w.a);
  }
  c+=w.rgb*uPlanet;
  float disc=smoothstep(.99945,.99965,s);c=mix(c,uKey*2.6+.6,disc*step(.02,uHaloK-.2)*smoothstep(-3.,0.,degrees(asin(uDisc.y))+2.));
 }else if(vK<1.5){
  float up=smoothstep(.62,.93,dot(vC,vec3(.3,.59,.11)));
  c=vC*mix(uUnder,uCloud,up);c=mix(c,uHalo*1.05,clamp(glow*uHaloK*.9,0.,.7));c=mix(c,band(6.),uHaze*.25);
 }else{
  vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(n,d)>0.)n=-n;
  float l=max(dot(n,uDisc),0.);
  c=vC*uPeak;c=mix(c,c*(.62+.2*n.y)+uKey*vC*l*.85,uRelit);
  c=mix(c,mix(uMist,uHalo,clamp(glow*uHaloK*.8,0.,.6)),uHaze*(1.-.45*smoothstep(0.,80.,vW.y))+.0);
 }
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  })
  mesh.material.name = 'sky'
  return mesh
}

export function setSky(day, {sun, sky, world}) {
  for (const [k, n] of [
    ['uTop', 'top'],
    ['uHigh', 'high'],
    ['uLow', 'low'],
    ['uRim', 'rim'],
    ['uBelt', 'belt'],
    ['uHalo', 'halo'],
    ['uCloud', 'cloud'],
    ['uUnder', 'under'],
    ['uPeak', 'peak'],
    ['uMist', 'mist'],
    ['uKey', 'key'],
  ])
    u[k].value.copy(day[n])
  waterSky(day.low)
  airSky(day.key, (0.5 * day.keyK) / 1.78 + (0.2 * day.amb[2]) / 1.93)
  u.uHaloK.value = day.haloK
  u.uBeltK.value = day.beltK
  u.uHaze.value = day.haze
  u.uStars.value = day.stars
  u.uPlanet.value = day.planet
  u.uRelit.value = day.relit
  u.uDisc.value.copy(day.night && (day.hour < 5.6 || day.hour > 19.9) ? day.light : day.disc)
  sun.color.copy(day.key)
  sun.intensity = day.keyK
  sun.position.copy(day.light).multiplyScalar(190)
  sky.color.copy(day.amb[0])
  sky.groundColor.copy(day.amb[1])
  sky.intensity = day.amb[2]
  const far = day.fog[0]
  ;(world.background ??= new T.Color()).copy(far)
  world.fog ??= new T.Fog(far, 1, 2)
  world.fog.color.copy(far)
  world.fog.near = day.fog[1] * 1.25
  world.fog.far = day.fog[2] * 1.8
}
export const skyTime = t => {
  u.uTime.value = t
}
/** Where the ringed neighbour hangs: elevation and azimuth in degrees. */
