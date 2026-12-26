// Light for the whole mountain, worked out from what stands in it.
// 1. The field: a box of one-metre cells. Each cell knows how much lamp light reaches it, in colour, and how much open sky it
//    sees. It is filled once at load from every glowing part, every lamp in the plan and every opening in the roof.
// 2. Every lit material reads the field, so a room takes the colour of its own lamps and unlit corners fall back.
// 3. The field has two settings. By day the house lights are up. After dark they burn low and cool, and signs, shop windows,
//    street lamps and whatever a land keeps for the night take over (guide §12).
// 4. The sun casts one fixed shadow map: it reaches the floor through skylights and never through a roof.
// Nothing here has to be told about a new room. Move a lamp or a sign and the light follows at the next load.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {land} from '../core/lands.mjs'
import {worn, WORN} from './worn-floor.mjs'
import {landAt, regionAt} from './power.mjs'

const X0 = -152,
  Z0 = -44,
  Y0 = -4.5,
  NX = 226,
  NZ = 142,
  NY = 17,
  DY = 1.5,
  N = NX * NZ * NY
const field = new T.Data3DTexture(new Uint16Array(N * 4), NX, NZ, NY)
Object.assign(field, {
  format: T.RGBAFormat,
  type: T.HalfFloatType,
  minFilter: T.LinearFilter,
  magFilter: T.LinearFilter,
  wrapS: T.ClampToEdgeWrapping,
  wrapT: T.ClampToEdgeWrapping,
  wrapR: T.ClampToEdgeWrapping,
  unpackAlignment: 1,
})
// The key of each land: one number per square metre and storey (red Underway, green Station, blue Loop, alpha Attic), 100 for "as painted".
const KEYMAX = 3.2,
  KEYED = 255 / KEYMAX // the brightest key a land can have, and what 1 is in the bytes of the picture that holds them
const keys = new T.DataTexture(new Uint8Array(NX * NZ * 4).fill(Math.round(KEYED)), NX, NZ)
Object.assign(keys, {minFilter: T.LinearFilter, magFilter: T.LinearFilter, unpackAlignment: 1, needsUpdate: true})
/** Keeps one part of a storey at its own key, for a room that was painted for it. box: [x0, z0, x1, z1] in the world, storeys: 0 Underway, 1 Station, 2 Loop, 3 Attic. */
export function keyRoom([x0, z0, x1, z1], {storeys, key}) {
  for (let z = Math.round(-z1); z < Math.round(-z0); z++) for (let x = Math.round(x0); x < Math.round(x1); x++) for (const s of storeys) keys.image.data[4 * (x - X0 + NX * (z - Z0)) + s] = key
  keys.needsUpdate = true
}
// Shared by every material. lamp: strength of the lamp light. indoor: share of the sky light that is left under a roof.
// eve: 0 by day, 1 after dark. shine: soft reflection of the lamps on anything smooth. glow: how far lit parts go past white, for the bloom.
export const light = {
  uPkField: {value: field},
  uPkLamp: {value: 1},
  uPkIndoor: {value: new T.Vector3(0.5, 0.5, 0.5)},
  uPkShine: {value: 1},
  uPkDress: {value: new T.Vector4(0, 0, 0, 0)}, // the lamp of a finished room that wants finer cloth on its guests, and how much of it: people/dress.mjs
  uPkGlow: {value: 0},
  uPkLens: {value: 0},
  uPkOut: {value: 0.3},
  uPkHush: {value: 1},
  uPkTone: {value: keys},
  uPkToned: {value: 1},
  uPkPaint: {value: new T.Vector3(1, 1, 1)},
  uPkSun: {value: new T.Vector4()},
  uPkSunC: {value: new T.Color()},
  uPkFlash: {value: new T.Color(0, 0, 0)},
  uPkEve: {value: 0},
  ...worn,
}
export const FIELD = {min: new T.Vector3(X0, Y0, Z0), size: new T.Vector3(NX, NY * DY, NZ)}

// ---------------------------------------------------------------- shader patches, before anything compiles
const C = T.ShaderChunk
C.common +=
  `
#if defined(PARK_FIELD)||defined(PARK_GLOW)
uniform highp sampler3D uPkField;
uniform float uPkLamp,uPkShine,uPkOut;uniform vec3 uPkIndoor,uPkFlash;
vec4 pkField(vec3 p){return texture(uPkField,(vec3(p.x,-p.z,p.y)-vec3(${X0}.,${Z0}.,${Y0}))/vec3(${NX}.,${NZ}.,${(NY * DY).toFixed(1)}));}
#endif
#if defined(PARK_FIELD)||defined(PARK_GLOW)||defined(PARK_STILL)
uniform float uPkHush,uPkToned;uniform sampler2D uPkTone;
// How light this land is kept, on everything but printed goods, signs and hung pictures.
float pkKey(vec3 p){vec4 t=texture(uPkTone,(vec2(p.x,-p.z)-vec2(${X0}.,${Z0}.))/vec2(${NX}.,${NZ}.));return mix(1.,(p.y<-.3?t.r:p.y<5.85?t.g:p.y<11.85?t.b:t.a)*${KEYMAX},uPkToned);}
// A lighter land lifts its shadows and middle tones and leaves its whites; a deeper one keeps more of its highlights.
vec3 pkKeyed(vec3 c,vec3 p){float k=pkKey(p);return c*k/(1.+(k-1.)*min(1.,max(c.r,max(c.g,c.b)))*(k>1.?.9:.5));}
// Pantry Row tells one story at a time: whatever stands on top of its shelves steps back, so the goods and the tower lead.
float pkQuiet(vec3 p){vec2 q=vec2(p.x,-p.z),d=smoothstep(vec2(-28.,11.6),vec2(-26.6,13.),q)*(1.-smoothstep(vec2(-19.4,22.4),vec2(-18.,23.8),q));
	return uPkHush*d.x*d.y*smoothstep(8.5,8.75,p.y)*(1.-smoothstep(11.8,11.95,p.y));}
#endif
#if defined(PARK_GLOW)
uniform float uPkGlow,uPkEve;uniform vec3 uPkPaint,uPkSunC;uniform vec4 uPkSun;
#endif
#if defined(PARK_GLOW)||defined(PARK_STILL)
varying vec3 pkW;
#endif
#if defined(PARK_GLOSS)||defined(PARK_SAFE)
uniform float uPkLens;
#endif
` + WORN.head
C.metalnessmap_fragment += WORN.body
C.lights_fragment_begin = C.lights_fragment_begin
  .replace(
    'IncidentLight directLight;',
    `IncidentLight directLight;
	#if defined(PARK_FIELD)
	#define PK_POS
	mat3 pkTurn=mat3(viewMatrix);
	vec3 pkPos=cameraPosition+geometryPosition*pkTurn,pkNor=geometryNormal*pkTurn;
	vec4 pk=pkField(pkPos+pkNor*.8);
	pk.rgb*=mix(1.,uPkOut,pk.a);                                  // a lamp hardly shows in full daylight
	#endif
	` + WORN.stand,
  )
  .replace(
    '#if NUM_LIGHT_PROBE_GRIDS > 0',
    `#if defined(PARK_FIELD)
	irradiance=irradiance*mix(uPkIndoor,vec3(1.),pk.a)+pk.rgb*uPkLamp+uPkFlash*(pk.a*2.4);
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0`,
  )
  .replace(
    'vec3 clearcoatRadiance = vec3( 0.0 );',
    `vec3 clearcoatRadiance = vec3( 0.0 );
	#if defined(PARK_FIELD)&&!defined(USE_ENVMAP)
	vec4 pkRef=pkField(pkPos+reflect(-geometryViewDir,geometryNormal)*pkTurn*2.4);
	radiance+=(pkRef.rgb*uPkLamp+pkRef.a*vec3(.55,.62,.75))*uPkShine;
	#endif`,
  )
C.lights_fragment_maps += `
#if defined(PARK_FIELD)&&defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
	radiance*=mix(1.,min(1.8,.3+.45*dot(pk.rgb,vec3(.33))+.6*pk.a),uPkShine);
#endif
`
C.project_vertex += `
#if defined(PARK_GLOW)||defined(PARK_STILL)
	vec4 pkP=vec4(transformed,1.);
	#ifdef USE_BATCHING
	pkP=batchingMatrix*pkP;
	#endif
	#ifdef USE_INSTANCING
	pkP=instanceMatrix*pkP;
	#endif
	pkW=(modelMatrix*pkP).xyz;
#endif
`
// Painted art carries its own light and shade, so by day it is left alone. In the open it still follows the hour: warm
// and low in the evening, blue at night, with the nearest lamps on it. Lamp-bright colours keep glowing.
C.opaque_fragment =
  `
#if defined(PARK_GLOW)
{vec4 pk=pkField(pkW);float pkHot=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
vec3 pkN=normalize(cross(dFdx(pkW),dFdy(pkW)));
vec3 pkPaint=uPkPaint*(1.-.3*uPkSun.w)+uPkSunC*(max(dot(pkN,uPkSun.xyz),0.)*uPkSun.w)+pk.rgb*uPkLamp*.2+uPkFlash;
outgoingLight*=mix(vec3(1.),min(pkPaint,vec3(1.35)),pk.a*(1.-.8*smoothstep(.86,1.,pkHot)));
// After dark under a roof: painted walls keep only the light that reaches them, and the lamps overhead burn low.
float pkIn=(1.-pk.a)*uPkEve;
if(pkIn>.01){
 float pkH=pkW.y<-.2?pkW.y+4.5:mod(pkW.y+.01,6.);if(max(abs(pkW.x+30.)-11.,abs(pkW.z+70.)-14.)<0.&&pkW.y>1.4&&pkW.y<9.)pkH=0.;
 float pkTop=step(14.4,distance(pkW.xz,vec2(0.,-28.)))*smoothstep(2.7,3.3,pkH);
 outgoingLight*=mix(vec3(1.),mix(min(vec3(.3,.3,.44)+pk.rgb*uPkLamp*.55,vec3(1.1)),vec3(1.-.45*pkTop),smoothstep(.86,1.,pkHot)),pkIn);
}}
{float pkTop=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));float pkSat=1.-min(outgoingLight.r,min(outgoingLight.g,outgoingLight.b))/max(pkTop,1e-3);outgoingLight*=1.+uPkGlow*smoothstep(.35,.95,pkTop)*smoothstep(.1,.5,pkSat);}
#endif
#if defined(PK_POS)||defined(PARK_GLOW)||defined(PARK_STILL)
{
#if defined(PK_POS)
 vec3 pkAt=pkPos;
#else
 vec3 pkAt=pkW;
#endif
#if !defined(USE_MAP)||defined(PARK_GLOSS)
 #if defined(PARK_GLOW)
 outgoingLight=mix(pkKeyed(outgoingLight,pkAt),outgoingLight,.8*smoothstep(.86,1.,max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b))));   // bulbs keep burning
 #else
 outgoingLight=pkKeyed(outgoingLight,pkAt);
 #endif
#endif
 float pkQ=pkQuiet(pkAt);
 if(pkQ>.01)outgoingLight=mix(outgoingLight,mix(vec3(dot(outgoingLight,vec3(.3,.59,.11))),outgoingLight,.55)*.4,pkQ);
}
#endif
` +
  C.opaque_fragment +
  `
#if defined(PARK_SAFE)
	gl_FragColor.a=mix(gl_FragColor.a,2.,uPkLens);
#endif
#if defined(PARK_GLOSS)
	gl_FragColor.a=mix(1.,1.-clamp(1.2-roughnessFactor,.05,.95),uPkLens);
#endif
`
if (!C.lights_fragment_begin.includes('pkNor') || !C.lights_fragment_begin.includes('pkRef'))
  console.warn('Park light: three.js changed its light chunks')

const seen = new WeakSet()

function wire(m, o) {
  if (!m || m.name === 'lid' || seen.has(m)) return
  const lit = m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial,
    glow = m.isMeshBasicMaterial && !m.map && !m.transparent && m.name !== 'lid' && !/^pave/.test(o.parent?.name || ''),
    still = m.isMeshBasicMaterial && m.map && /^Pantry Row/.test(o.name) // the row's printed dressing
  if (!lit && !glow && !still && !m.userData.safe) return
  seen.add(m)
  const own = m.onBeforeCompile,
    key = Object.hasOwn(m, 'customProgramCacheKey') ? m.customProgramCacheKey() : own.toString()
  const plain = own === T.Material.prototype.onBeforeCompile
  m.defines = {
    ...m.defines,
    ...(lit ? {PARK_FIELD: ''} : glow ? {PARK_GLOW: ''} : still ? {PARK_STILL: ''} : {}),
    ...(m.userData.safe ? {PARK_SAFE: ''} : {}),
    ...(lit && /^pave/.test(o.parent?.name || '') ? {PARK_GLOSS: ''} : {}),
  }
  m.onBeforeCompile = plain
    ? bind
    : (s, r) => {
        own.call(m, s, r)
        bind(s)
      }
  m.customProgramCacheKey = () => 'park ' + (plain ? '' : key)
  m.needsUpdate = true
}
const bind = s => {
  Object.assign(s.uniforms, light)
}
const quiet = /^(people|walkers|shafts|night)/

/** Give the park's light to everything under `root`. Safe to call again for things that arrive later. */
export function wireLight(root) {
  root.traverse(o => {
    if (!o.isMesh) return
    for (const m of [o.material].flat()) wire(m, o)
    const m = [o.material].flat()[0],
      lit = m.isMeshStandardMaterial || m.isMeshLambertMaterial
    let g = o
    while (g.parent && g.parent !== root && !g.parent.isScene) g = g.parent
    if (lit) o.receiveShadow = true
    o.castShadow =
      !m.transparent &&
      !m.isShaderMaterial &&
      !quiet.test(g.name) &&
      !/^(pave|horizon)/.test(g.name) &&
      !o.userData.moving &&
      (lit || g.name !== 'Site')
    // The slab is cut round the spring in its shader. Its shadow needs the same hole.
    if (o.name === 'floor' && /^slab[12]/.test(g.name)) o.customDepthMaterial ??= cutDepth()
    // Everything solid shares two depth materials, so the shadow needs no pictures and two small programs.
    else if (o.castShadow && !m.alphaMap && !(m.alphaTest > 0) && !o.isSkinnedMesh)
      o.customDepthMaterial ??= o.isInstancedMesh ? SOLIDS : SOLID
  })
}
const SOLID = new T.MeshDepthMaterial({depthPacking: T.RGBADepthPacking}),
  SOLIDS = new T.MeshDepthMaterial({depthPacking: T.RGBADepthPacking})
let cut

function cutDepth() {
  if (cut) return cut
  cut = new T.MeshDepthMaterial({depthPacking: T.RGBADepthPacking, side: T.DoubleSide})
  cut.onBeforeCompile = s => {
    s.vertexShader =
      'varying vec2 pkXZ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npkXZ=position.xy;')
    s.fragmentShader =
      'varying vec2 pkXZ;\n' +
      s.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\nif(distance(pkXZ,vec2(0.,28.))<14.2)discard;',
      )
  }
  return cut
}

/** One shadow map for the whole site, drawn once. */
export function sunShadow(renderer, sun, world) {
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.06
  sun.shadow.radius = 2
  const c = sun.shadow.camera
  c.left = -105
  c.right = 105
  c.bottom = -85
  c.top = 95
  c.near = 1
  c.far = 430
  world.add(sun.target)
  // A camera that looks at nothing: the frame is empty, only the shadow map is drawn.
  const away = new T.PerspectiveCamera(1, 1, 0.1, 1),
    tiny = new T.WebGLRenderTarget(4, 4)
  away.position.set(0, 5000, 0)
  away.updateMatrixWorld()
  const last = new T.Vector3()
  /** Draw the shadows again if the sun has moved by more than about a degree, or always with `now`. */
  return (now = true) => {
    const dir = sun.position.clone().normalize()
    if (!now && dir.dot(last) > 0.99985) return false
    last.copy(dir)
    sun.updateMatrixWorld()
    const was = renderer.getRenderTarget()
    renderer.shadowMap.needsUpdate = true
    renderer.setRenderTarget(tiny)
    renderer.render(world, away)
    renderer.setRenderTarget(was)
    return true
  }
}

/** Set the strength of everything for the view: the hour (sky.mjs), an open dollhouse deck, or plain light for checking colours. */
export function mood({day, cut, plain, sun, lens}) {
  const night = day.night
  const flat = cut || plain
  // Under a roof the base light leans violet, so the warm lamps stand out against it.
  if (flat) light.uPkIndoor.value.set(1, 1, 1)
  else light.uPkIndoor.value.set(...day.indoor)
  light.uPkEve.value = flat ? 0 : day.eve
  evening(flat ? 0 : day.eve)
  light.uPkHush.value = flat ? 0 : 1
  light.uPkToned.value = flat ? 0 : 1 - 0.4 * day.eve
  light.uPkLamp.value = flat ? (night ? 0.5 : 0.12) : day.lamp
  light.uPkOut.value = flat ? 1 : day.out
  light.uPkPaint.value.set(...(plain ? [1, 1, 1] : day.paint))
  light.uPkSun.value.set(...day.light, plain ? 0 : day.side)
  light.uPkSunC.value.copy(day.key)
  light.uPkShine.value = flat ? 0.25 : day.shine
  light.uPkGlow.value = plain ? 0 : day.glow
  sun.shadow.intensity = flat ? 0 : day.shade
  lens.quality = plain ? 0 : (lens.best ?? 2)
  const a = lens.look.air.value
  if (cut) a.set(0, 0, 0.03, 0)
  else a.set(...day.air)
}

// ---------------------------------------------------------------- the field
const inRect = (b, x, z) => x >= b[0] && x < b[0] + b[2] && z >= b[1] && z < b[1] + b[3]
const any = (list, x, z) => list.some(b => inRect(b, x, z))
const at = (x, z, y) => x + NX * (z + NZ * y)
const layer = y => Math.floor((y - Y0) / DY)

/** Work out the field from the finished scene. Returns the time it took and the mean light on each guest floor. */
export function fillField(world) {
  const t0 = performance.now(),
    P = ctx.P,
    F = P.floors,
    H = P.holes,
    spring = (x, z) => Math.hypot(x, z - 28) < 14.2
  const skylights = P.skylights || [[26, 37, 7, 10]]
  // Rooms: 0 outdoors, 1 street, 2 and up a room. Light passes freely along a street, less through a shop front, little through a wall.
  const id = new Uint8Array(N),
    dense = new Uint8Array(N),
    open = new Uint8Array(N),
    rooms = Object.entries(P.rooms)
  const storey = [],
    bands = {B: [0, 2], 0: [3, 6], 1: [7, 10], 2: [11, 15]}
  for (const [l, [a, b]] of Object.entries(bands)) for (let y = a; y <= b; y++) storey[y] = l
  for (let z = 0; z < NZ; z++)
    for (let x = 0; x < NX; x++) {
      const px = X0 + x + 0.5,
        pz = Z0 + z + 0.5,
        f0 = any(F['0'], px, pz),
        f1 = any(F['1'], px, pz),
        f2 = any(F['2'], px, pz),
        fb = any(F.B, px, pz),
        hall = any(H['0'], px, pz)
      for (let y = 0; y < NY; y++) {
        const l = storey[y],
          c = at(x, z, y)
        let v = 0
        if (l === 'B')
          v = fb ? 1 : 255 // 255: solid ground
        else if (l === '0') v = f0 ? 1 : 0
        else if (l === '1') v = f1 || (hall && y <= 9) || (f0 && pz > 56 && px > -40 && y <= 9) ? 1 : 0
        else if (l === '2') v = f2 ? 1 : 0
        id[c] = v
      }
      // open[c]: the boundary between this cell and the one above lets light through.
      for (let y = 0; y < NY - 1; y++) {
        const c = at(x, z, y),
          a = id[c],
          b = id[c + NX * NZ]
        let o = a !== 255 && b !== 255 && (a === 0) === (b === 0)
        if (o && a) {
          if (y === 2) o = false
          else if (y === 6) o = spring(px, pz) || any(H['1'], px, pz)
          else if (y === 10) o = spring(px, pz) || any(H['2'], px, pz)
        }
        if (!o && a === 1 && b === 0 && any(skylights, px, pz)) o = true
        open[c] = o ? 1 : 0
      }
    }
  rooms.forEach(([k, r], i) => {
    const [a, b] = r.level === 'G' ? [3, 9] : bands[r.level],
      [x, z, w, d] = r.b
    for (let y = a; y <= b; y++)
      for (let j = Math.max(0, Math.round(z - Z0)); j < Math.min(NZ, Math.round(z + d - Z0)); j++)
        for (let i2 = Math.max(0, Math.round(x - X0)); i2 < Math.min(NX, Math.round(x + w - X0)); i2++) {
          const c = at(i2, j, y)
          if (id[c] === 1) id[c] = 2 + (i % 250)
        }
  })
  for (const q of P.cores || []) {
    const [x, z, w, d] = q.box,
      B = bands[q.level]
    if (!B) continue
    for (let y = B[0]; y <= B[1]; y++)
      for (let j = Math.max(0, Math.round(z - Z0)); j < Math.min(NZ, Math.round(z + d - Z0)); j++)
        for (let i = Math.max(0, Math.round(x - X0)); i < Math.min(NX, Math.round(x + w - X0)); i++) dense[at(i, j, y)] = 1
  }
  const dark = new Set(rooms.map(([k, r], i) => (k === 'L1' ? 2 + (i % 250) : -1)))
  const pass = (a, b) =>
    a === b ? 1 : a === 255 || b === 255 ? 0 : !a || !b ? 0.32 : dark.has(a) || dark.has(b) ? 0.12 : a === 1 || b === 1 ? 0.72 : 0.3
  const TX = new Float32Array(N),
    TZ = new Float32Array(N)
  for (let y = 0; y < NY; y++)
    for (let z = 0; z < NZ; z++)
      for (let x = 0; x < NX; x++) {
        const c = at(x, z, y),
          d = dense[c] ? 0.3 : 1
        TX[c] = x < NX - 1 ? pass(id[c], id[c + 1]) * d * (dense[c + 1] ? 0.3 : 1) ** 0.5 : 0
        TZ[c] = z < NZ - 1 ? pass(id[c], id[c + NX]) * d * (dense[c + NX] ? 0.3 : 1) ** 0.5 : 0
      }

  // What glows, and how much of it.
  const E = [new Float32Array(N), new Float32Array(N), new Float32Array(N), new Float32Array(N)],
    col = new T.Color(),
    m = new T.Matrix4(),
    v = new T.Vector3(),
    e1 = new T.Vector3(),
    e2 = new T.Vector3(),
    pa = new T.Vector3(),
    pb = new T.Vector3(),
    pc = new T.Vector3()
  // The fourth part of E is the share of the house lights: whatever glows more than 2.7 m above its floor, away from the spring.
  const above = (x, y, z) => (x > -41 && x < -19 && z < -56 && z > -84 && y > 1.4 && y < 9 ? 0 : y < -0.2 ? y + 4.5 : y > 18 ? 0 : y % 6)
  const drop = (x, y, z, r, g, b, a, house = above(x, y, z) > 2.7 && Math.hypot(x, z + 28) > 14.4) => {
    const top = Math.max(r, g, b)
    if (top < 0.1) return
    const w = a * Math.min(1, Math.max(0, (top - 0.1) / 0.5)),
      i = Math.floor(x - X0),
      j = Math.floor(-z - Z0),
      k = layer(y)
    if (i < 0 || j < 0 || k < 0 || i >= NX || j >= NZ || k >= NY) return
    const c = at(i, j, k)
    E[0][c] += r * w
    E[1][c] += g * w
    E[2][c] += b * w
    if (house) E[3][c] += ((r + g + b) / 3) * w
  }
  const shape = new Map()
  const measure = g => {
    // mean colour and the area seen along each axis
    if (shape.has(g)) return shape.get(g)
    const p = g.attributes.position,
      c = g.attributes.color,
      ix = g.index,
      n = (ix ? ix.count : p.count) / 3,
      o = {ax: 0, ay: 0, az: 0, r: 0, g: 0, b: 0, x: 0, y: 0, z: 0}
    let A = 0
    for (let t = 0; t < n; t++) {
      const a = ix ? ix.getX(3 * t) : 3 * t,
        b = ix ? ix.getX(3 * t + 1) : 3 * t + 1,
        d = ix ? ix.getX(3 * t + 2) : 3 * t + 2
      pa.fromBufferAttribute(p, a)
      pb.fromBufferAttribute(p, b)
      pc.fromBufferAttribute(p, d)
      e1.subVectors(pb, pa)
      e2.subVectors(pc, pa).cross(e1).multiplyScalar(0.5)
      const s = e2.length()
      A += s
      o.ax += Math.abs(e2.x)
      o.ay += Math.abs(e2.y)
      o.az += Math.abs(e2.z)
      o.x += ((pa.x + pb.x + pc.x) / 3) * s
      o.y += ((pa.y + pb.y + pc.y) / 3) * s
      o.z += ((pa.z + pb.z + pc.z) / 3) * s
      if (c) {
        o.r += c.getX(a) * s
        o.g += c.getY(a) * s
        o.b += c.getZ(a) * s
      } else {
        o.r += s
        o.g += s
        o.b += s
      }
    }
    A = A || 1
    for (const k of ['r', 'g', 'b', 'x', 'y', 'z']) o[k] /= A
    shape.set(g, o)
    return o
  }
  let parts = 0
  world.traverse(o => {
    if (!o.isMesh || Array.isArray(o.material)) return
    const mat = o.material
    const wet = mat.name === 'water'
    if ((!wet && !mat.isMeshBasicMaterial) || mat.blending === T.AdditiveBlending) return
    let g = o
    while (g.parent && !g.parent.isScene) g = g.parent
    if (quiet.test(g.name) || (/^(Site|Horizon|sky)/i.test(g.name) && !o.isInstancedMesh) || /^doors/.test(g.name)) return
    if (!o.geometry.attributes.position) return
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere()
    const k =
        (wet ? 0.3 * mat.uniforms.uGlow.value : mat.map ? 0.22 : mat.name === 'lid' || /^lid/.test(g.name) ? 0.12 : 1) *
        (mat.transparent ? mat.opacity * 0.6 : 1),
      mc = wet ? mat.uniforms.uShallow.value : mat.color
    parts++
    if (o.isInstancedMesh) {
      const s = measure(o.geometry)
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m)
        m.premultiply(o.matrixWorld)
        if (o.instanceColor) o.getColorAt(i, col)
        else col.setRGB(1, 1, 1)
        const e = m.elements,
          sx = Math.hypot(e[0], e[1], e[2]),
          sy = Math.hypot(e[4], e[5], e[6]),
          sz = Math.hypot(e[8], e[9], e[10])
        v.set(s.x, s.y, s.z).applyMatrix4(m)
        drop(
          v.x,
          v.y,
          v.z,
          col.r * mc.r * s.r,
          col.g * mc.g * s.g,
          col.b * mc.b * s.b,
          Math.min(6, (s.ax * sy * sz + s.ay * sx * sz + s.az * sx * sy) * 0.5) * k,
        )
      }
      return
    }
    if (o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() > 150) return
    const p = o.geometry.attributes.position,
      c = mat.vertexColors && o.geometry.attributes.color,
      ix = o.geometry.index,
      n = (ix ? ix.count : p.count) / 3,
      step = Math.max(1, Math.floor(n / 60000))
    for (let t = 0; t < n; t += step) {
      const a = ix ? ix.getX(3 * t) : 3 * t,
        b = ix ? ix.getX(3 * t + 1) : 3 * t + 1,
        d = ix ? ix.getX(3 * t + 2) : 3 * t + 2
      pa.fromBufferAttribute(p, a).applyMatrix4(o.matrixWorld)
      pb.fromBufferAttribute(p, b).applyMatrix4(o.matrixWorld)
      pc.fromBufferAttribute(p, d).applyMatrix4(o.matrixWorld)
      const s = e1.subVectors(pb, pa).cross(e2.subVectors(pc, pa)).length() * 0.25 * step * k
      drop(
        (pa.x + pb.x + pc.x) / 3,
        (pa.y + pb.y + pc.y) / 3,
        (pa.z + pb.z + pc.z) / 3,
        mc.r * (c ? c.getX(a) : 1),
        mc.g * (c ? c.getY(a) : 1),
        mc.b * (c ? c.getZ(a) : 1),
        Math.min(6, s),
      )
    }
  })
  // A lamp gives more light than its small bulb would. Heights are above the floor it stands on.
  const lamps = {lamp: [3.1, 2.6], pendant: [0, 2.2], sconce: [0, 1.5], basket: [0, 4.5]}
  const pools = []
  for (const [name, level, x, z, , y = 0] of P.props || []) {
    const [kind, k] = name.split('_'),
      q = lamps[kind]
    if (!q) continue
    const c = col.set(kind === 'lamp' && k === 'out' ? '#ffd9a0' : land(k).glow)
    if (level !== 'B' && kind !== 'sconce') pools.push([x, z, P.levels[level], c.r, c.g, c.b, kind === 'lamp' ? 1 : 0.72])
    drop(x, P.levels[level] + (y || 0) + q[0] - 0.3, -z, c.r, c.g, c.b, q[1], kind === 'pendant' || kind === 'basket')
  }
  // The night rig (lights.mjs): street lamps, raking lights and landmarks join the same field, so a night costs no more
  // to draw than a day. The lights themselves are then switched off.
  for (const g of Object.values(ctx.groups))
    if (g.name.startsWith('night'))
      g.traverse(l => {
        if (l.isPointLight) {
          l.getWorldPosition(v)
          drop(v.x, v.y - 0.5, v.z, l.color.r, l.color.g, l.color.b, Math.min(7, l.intensity * 0.17), false)
        } else if (l.isSpotLight) {
          l.target.getWorldPosition(v)
          l.getWorldPosition(pa)
          const far = Math.max(2, v.distanceTo(pa))
          for (const [t, w] of [[0.35, 0.3], [0.75, 0.7]]) {
            pb.lerpVectors(pa, v, t)
            drop(pb.x, pb.y, pb.z, l.color.r, l.color.g, l.color.b, Math.min(5, (l.intensity / far) * 0.34) * w, false)
          }
        } else return
        l.visible = false
      })
  // One sign or one bright case must not drown a room.
  for (let c = 0; c < N; c++) {
    const s = Math.max(E[0][c], E[1][c], E[2][c])
    if (s > 2) {
      const f = (2 + 3 * (1 - Math.exp(-(s - 2) / 3))) / s
      for (const e of E) e[c] *= f
    }
  }

  // Spread it: three soft reaches, short, room and hall. A wall, a slab or a tower stops the run.
  const run = (src, k) => {
    // two-way running blur along x, z and y
    const out = new Float32Array(src),
      tmp = new Float32Array(N),
      ky = k ** DY
    const sweep = (n, stride, outer, T_, kk) => {
      const norm = (1 - kk) / (1 + kk)
      tmp.set(out)
      for (const o0 of outer) {
        let s = 0,
          c = o0
        for (let i = 0; i < n; i++, c += stride) {
          s = s * kk + tmp[c]
          out[c] = s
          s *= T_[c]
        }
        s = 0
        c -= stride
        for (let i = n - 1; i >= 0; i--, c -= stride) {
          out[c] = (out[c] + s) * norm
          s = (s + tmp[c]) * kk * (i ? T_[c - stride] : 0)
        }
      }
    }
    sweep(NX, 1, rowsX, TX, k)
    sweep(NZ, NX, rowsZ, TZ, k)
    sweep(NY, NX * NZ, rowsY, open, ky)
    return out
  }
  const rowsX = [],
    rowsZ = [],
    rowsY = []
  for (let y = 0; y < NY; y++) {
    for (let z = 0; z < NZ; z++) rowsX.push(at(0, z, y))
    for (let x = 0; x < NX; x++) rowsZ.push(at(x, 0, y))
  }
  for (let i = 0; i < NX * NZ; i++) rowsY.push(i)
  const L = E.map(src => {
    const out = new Float32Array(N)
    for (const [reach, w] of [[0.9, 1], [2.2, 2.4], [5.2, 5]]) {
      const b = run(src, Math.exp(-1 / reach))
      for (let c = 0; c < N; c++) out[c] += w * b[c]
    }
    return out
  })
  // Sky: full outside, fading in from the glass and straight down from a skylight.
  const S = new Float32Array(N)
  for (let c = 0; c < N; c++) S[c] = id[c] === 0 ? 1 : 0
  for (let i = 0; i < NX * NZ; i++)
    for (let y = NY - 2; y >= 0; y--) {
      const c = i + y * NX * NZ
      if (open[c]) S[c] = Math.max(S[c], S[c + NX * NZ] * 0.97)
    }
  const far = 0.84
  for (let r = 0; r < 2; r++) {
    for (const o0 of rowsX) {
      let s = 0
      for (let i = 0, c = o0; i < NX; i++, c++) {
        s = Math.max(S[c], s * far)
        S[c] = s
        s *= TX[c]
      }
      s = 0
      for (let i = NX - 1, c = o0 + NX - 1; i >= 0; i--, c--) {
        s = Math.max(S[c], s * far)
        S[c] = s
        s *= i ? TX[c - 1] : 0
      }
    }
    for (const o0 of rowsZ) {
      let s = 0
      for (let i = 0, c = o0; i < NZ; i++, c += NX) {
        s = Math.max(S[c], s * far)
        S[c] = s
        s *= TZ[c]
      }
      s = 0
      for (let i = NZ - 1, c = o0 + (NZ - 1) * NX; i >= 0; i--, c -= NX) {
        s = Math.max(S[c], s * far)
        S[c] = s
        s *= i ? TZ[c - NX] : 0
      }
    }
  }
  const d = field.image.data,
    half = T.DataUtils.toHalfFloat,
    mean = {}
  // After dark every street lamp and pendant draws a round pool of its own on the floor, and on whoever stands in it.
  const spot = new Float32Array(N * 3)
  for (const [x, z, f, r, g, b, k] of pools) {
    const cx = x - X0,
      cz = z - Z0,
      at0 = layer(f + 0.3),
      home = id[at(Math.floor(cx), Math.floor(cz), at0)]
    for (const [dy, w] of [[0, 1], [1, 0.7], [2, 0.35]])
      for (let j = Math.max(0, Math.floor(cz) - 4); j <= Math.min(NZ - 1, Math.floor(cz) + 4); j++)
        for (let i = Math.max(0, Math.floor(cx) - 4); i <= Math.min(NX - 1, Math.floor(cx) + 4); i++) {
          const c = at(i, j, at0 + dy)
          if (at0 + dy >= NY || id[c] !== home) continue
          const e = k * w * POOL * Math.exp(-((i + 0.5 - cx) ** 2 + (j + 0.5 - cz) ** 2) / 1.8)
          if (e < 0.004) continue
          spot[c * 3] += (r * 0.7 + 0.3) * e
          spot[c * 3 + 1] += (g * 0.7 + 0.3) * e
          spot[c * 3 + 2] += (b * 0.7 + 0.3) * e
        }
  }
  // How much of its overhead light each square metre keeps after dark, by layer.
  const storeys = ['B', '0', '1', '2'].map(l => {
    const a = new Float32Array(NX * NZ)
    for (let z = 0; z < NZ; z++)
      for (let x = 0; x < NX; x++) {
        const q = landAt(l, X0 + x + 0.5, Z0 + z + 0.5)
        a[x + z * NX] = Math.max(q.room ? 0.44 : 0.3, STAY[q.land] ?? 0.3)
      }
    return a
  })
  const kept = Array.from({length: NY}, (_, y) => storeys[y < 3 ? 0 : y < 7 ? 1 : y < 11 ? 2 : 3])
  // Lamp colour is softened towards white: full lamp orange would turn every violet wall brown.
  for (let c = 0; c < N; c++) {
    const i = c * 4,
      y = (0.3 * L[0][c] + 0.55 * L[1][c] + 0.15 * L[2][c]) * (1 - TINT)
    const h = Math.min(1, (3 * L[3][c]) / Math.max(1e-6, L[0][c] + L[1][c] + L[2][c]))
    const cell = c % (NX * NZ),
      b = Math.floor(c / (NX * NZ)),
      stay = kept[b][cell]
    // Where a dozen shelf strips meet, the sum is far more than any one lamp gives, and white cards lose their print. The
    // top is bent over, all three colours by the same share, so the hue stays.
    const top = Math.max(L[0][c], L[1][c], L[2][c]) * TINT * GAIN + y * GAIN,
      ease = top > KNEE ? (KNEE + (top - KNEE) / (1 + (top - KNEE) / ROOM)) / top : 1
    for (let q = 0; q < 3; q++) {
      const w = (L[q][c] * TINT + y) * GAIN * ease,
        v = w,
        n =
          b < 3 ? w : w * ((1 - h) * LATE[q] + h * Math.min(LATE[q] * Math.max(1, stay), (HOUSE[q] * stay) / 0.3)) + spot[c * 3 + q] * ease
      d[i + q] = dayside[c * 3 + q] = half(v)
      nightside[c * 3 + q] = half(n)
    }
    d[i + 3] = half(S[c])
  }
  mixed = 0
  field.needsUpdate = true
  keyed()
  const late = {},
    full = T.DataUtils.fromHalfFloat
  for (const l of '012B') {
    let s = 0,
      n = 0,
      hi = 0
    const y = bands[l][0] + 1
    for (let j = 0; j < NX * NZ; j++) {
      const c = j + y * NX * NZ
      if (id[c] === 1) {
        const q = ((L[0][c] + L[1][c] + L[2][c]) / 3) * GAIN
        s += q
        n++
        hi = Math.max(hi, q)
      }
    }
    mean[l] = [+(s / n).toFixed(2), +hi.toFixed(2)]
    let t = 0
    for (let j = 0; j < NX * NZ; j++) {
      const c = j + y * NX * NZ
      if (id[c] === 1) t += (full(nightside[c * 3]) + full(nightside[c * 3 + 1]) + full(nightside[c * 3 + 2])) / 3
    }
    late[l] = +(t / n).toFixed(2)
  }
  const spread = {}
  for (const l of '012B') {
    const y = bands[l][0] + 1,
      v = []
    for (let j = 0; j < NX * NZ; j++) {
      const c = j + y * NX * NZ
      if (id[c] === 1) v.push((full(dayside[c * 3]) + full(dayside[c * 3 + 1]) + full(dayside[c * 3 + 2])) / 3)
    }
    v.sort((a, b) => a - b)
    spread[l] = [0.1, 0.5, 0.8, 0.9, 0.95, 0.99].map(k => +v[Math.floor(k * v.length)].toFixed(2))
  }
  return {ms: Math.round(performance.now() - t0), parts, mean, late, spread}
}
const GAIN = 4.4,
  TINT = 0.5,
  KNEE = 1.7,
  ROOM = 1.5 // from 1.7 the light grows ever slower and stays under 3.2
// ---------------------------------------------------------------- after dark
// How strong a lamp's own pool is.
const POOL = 2.4
// What is left of the house lights, and what the rest gains: red, green, blue.
const HOUSE = [0.3, 0.34, 0.52],
  LATE = [1.3, 1.22, 1.1]
// Some lands are lit by what hangs overhead: the Midway's bulbs, the lanterns of Paper Lane, the moons of the Cloud Garden.
// Those stay on. The number is the share that is left, in place of .3; shops keep a little more than the street. The fairground
// goes past 1: when the rest of the park turns its lights down, the Midway turns them up.
const STAY = {midway: 2.1, paper: 0.74, cloud: 0.6, orchard: 0.46, market: 0.46, clock: 0.42, collect: 0.7, crew: 0.7, out: 0.6}
// Known in gray (guide, sections 3 and 4): lands that touch differ in how light they are, not only in color. Star Post, Tumble Yard
// and the Diggings are bright, Tide Court lies between, Pipe Row and the Switchyard are deep. On the Loop the Collectors' Quarter is
// the bright gallery between two darker streets; upstairs the Cloud Garden is light and Orchard Trail lies in leaf shade.
// 1 is "as painted". A room can have a key of its own. Printed goods, signs and hung pictures are left alone, so they stand out.
const KEY = {
  '0': {tide: 1.55, star: 1.6, dig: 3.1, pipe: 0.26, yard: 0.26, midway: 2, paper: 1.2, orchard: 2.2, L1: 0.9},
  '1': {market: 1.2, clock: 0.76, collect: 1.6, midway: 0.82, L1: 0.9},
  '2': {paper: 0.42, cloud: 2.3, orchard: 0.62},
}

/** Fill the keys, softened over about four metres where two lands meet. `more` changes some of them for a trial: {'0':{pipe:.6}} */
function keyed(more = {}) {
  const d = keys.image.data
  ;['B', '0', '1', '2'].forEach((l, q) => {
    const K = {...KEY[l], ...more[l]}
    let a = new Float32Array(NX * NZ)
    for (let z = 0; z < NZ; z++)
      for (let x = 0; x < NX; x++) {
        const X = X0 + x + 0.5,
          Z = Z0 + z + 0.5
        a[x + z * NX] = K[regionAt(l, X, Z)] ?? K[landAt(l, X, Z).land] ?? 1
      }
    for (let r = 0; r < 2; r++) {
      const b = new Float32Array(a),
        e = new Float32Array(a)
      for (let z = 0; z < NZ; z++)
        for (let x = 2; x < NX - 2; x++) {
          const i = x + z * NX
          b[i] = (a[i - 2] + a[i - 1] + a[i] + a[i + 1] + a[i + 2]) / 5
        }
      for (let z = 2; z < NZ - 2; z++)
        for (let x = 0; x < NX; x++) {
          const i = x + z * NX
          e[i] = (b[i - 2 * NX] + b[i - NX] + b[i] + b[i + NX] + b[i + 2 * NX]) / 5
        }
      a = e
    }
    for (let i = 0; i < NX * NZ; i++) d[i * 4 + q] = Math.min(255, Math.round(a[i] * KEYED))
  })
  keys.needsUpdate = true
  return Object.keys(KEY).length
}
const dayside = new Uint16Array(N * 3),
  nightside = new Uint16Array(N * 3)
let mixed = -1

/** Turn the field from its day setting (0) to its evening one (1). Half floats lie close to a logarithmic scale, so mixing
 *  their bits gives an even fade. Takes a few milliseconds, and nothing when the step is too small to see. */
function evening(k) {
  k = Math.round(k * 24) / 24
  if (mixed < 0 || k === mixed) return
  mixed = k
  const d = field.image.data
  for (let c = 0, i = 0, j = 0; c < N; c++, i += 4, j += 3) {
    d[i] = dayside[j] + (nightside[j] - dayside[j]) * k
    d[i + 1] = dayside[j + 1] + (nightside[j + 1] - dayside[j + 1]) * k
    d[i + 2] = dayside[j + 2] + (nightside[j + 2] - dayside[j + 2]) * k
  }
  field.needsUpdate = true
}
