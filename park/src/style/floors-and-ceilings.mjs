// Street surfaces: polished paving, inlays, water lines and a themed ceiling for every land.
// Park coordinates throughout: x east, y up, z north. Nothing has to be passed in by the viewer: the reflection map is
// a half-float DataTexture and WebGLRenderer pre-filters it itself. Calls with the same group and land merge into one
// mesh, so cutting a street into many polygons does not add draws. tick(seconds) is optional (water flow, turning gears).
// night(on) turns every surface dark and saturated, leaving lamps, bulbs, water and inlays glowing (one shared uniform).
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {LANDS} from '../core/lands.mjs'
import {TILE, PX, SPRING, landOf, SHEEN, nightly, envMap, painter, texture} from './floors/surface-paint.mjs'
import {FLOOR} from './floors/patterns.mjs'
import {batch, triangulate, ccw} from './floors/batching.mjs'

// (`both` draws one shape at all nine wraps before the next, which keeps the overlapping market fans in row order.)

const floorMats = {}

// tone 'pale' is the same stone, scrubbed lighter, for dining floors.
function floorMaterial(k, tone) {
  if (tone) {
    const id = k + tone
    if (!floorMats[id]) {
      const a = floorMaterial(k),
        m = (floorMats[id] = a.clone())
      m.onBeforeCompile = s => {
        a.onBeforeCompile(s)
        s.fragmentShader = s.fragmentShader.replace(
          '#include <map_fragment>',
          '#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.45,.36),.5);',
        )
      }
      m.customProgramCacheKey = () => a.customProgramCacheKey() + tone
    }
    return floorMats[id]
  }
  if (floorMats[k]) return floorMats[k]
  const P = painter(),
    E = document.createElement('canvas')
  E.width = E.height = PX
  const e = E.getContext('2d')
  e.fillStyle = '#000'
  e.fillRect(0, 0, PX, PX)
  FLOOR[k](P, LANDS[k], e)
  const mr = texture(P.m),
    map = texture(P.a, true)
  const mat = new T.MeshStandardMaterial({
    map,
    color: '#948ca4',
    roughness: 1,
    metalness: 1,
    roughnessMap: mr,
    metalnessMap: mr,
    envMap: envMap(),
    envMapIntensity: 1.05,
  })
  const lamps = k === 'midway' || k === 'collect'
  if (lamps) {
    mat.emissive.set('#ffffff')
    mat.emissiveMap = texture(E, true)
    mat.emissiveIntensity = k === 'midway' ? 0.55 : 0.5
  }
  // A little of the colour is self-lit so the polish never goes muddy away from the sun.
  else {
    mat.emissive.set('#ffffff')
    mat.emissiveMap = map
    mat.emissiveIntensity = 0.045
  }
  let patch
  if (k === 'tide') {
    // Polar lookup in the shader. The wheel count changes only on the brass circles (every 3 m), where the seam hides.
    patch = s => {
      s.vertexShader =
        'varying vec2 vPark;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n vec4 wp=modelMatrix*vec4(position,1.0); vPark=vec2(wp.x,-wp.z);',
        )
      const pre = `varying vec2 vPark;
    vec2 gUv, gDx, gDy;
    void springUv(){
     vec2 p=vPark-vec2(${SPRING[0].toFixed(1)},${SPRING[1].toFixed(1)}); float r=max(length(p),0.01);
     float n=max(1.0,floor(6.2831853*(floor(r/3.0)+0.5)*3.0/${TILE.toFixed(1)}+0.5));
     gUv=vec2(atan(p.y,p.x)/6.2831853*n, r/${TILE.toFixed(1)});
     vec2 er=p/r, et=vec2(-er.y,er.x); vec2 dx=dFdx(vPark), dy=dFdy(vPark);
     gDx=vec2(dot(dx,et)*n/(6.2831853*r), dot(dx,er)/${TILE.toFixed(1)});
     gDy=vec2(dot(dy,et)*n/(6.2831853*r), dot(dy,er)/${TILE.toFixed(1)});
    }\n`
      const sample = (chunk, m) =>
        T.ShaderChunk[chunk].replace(new RegExp(`texture2D\\( ${m}, \\w+ \\)`), `textureGrad( ${m}, gUv, gDx, gDy )`)
      s.fragmentShader =
        pre +
        s.fragmentShader.replace('#include <map_fragment>', 'springUv();\n' + sample('map_fragment', 'map'))
          .replace('#include <roughnessmap_fragment>', sample('roughnessmap_fragment', 'roughnessMap'))
          .replace('#include <metalnessmap_fragment>', sample('metalnessmap_fragment', 'metalnessMap'))
          .replace('#include <emissivemap_fragment>', sample('emissivemap_fragment', 'emissiveMap'))
    }
  }
  return (floorMats[k] = nightly(mat, {sheen: SHEEN[k], glow: lamps ? 1 : 0, patch, key: patch ? 'spring' : ''}))
}

/** Polished paving over a polygon [[x,z],...] with optional holes. `seed` is accepted but unused: the pattern is fixed
 *  in world space so that neighbouring polygons of a land always join. */
export function pave({land, level = '0', y = 0, outline, holes = [], seed, tone}) {
  const k = landOf(land),
    B = batch(ctx.group('pave' + level), 'pave_' + k + (tone || ''), floorMaterial(k, tone), {position: 3, normal: 3, uv: 2}),
    d = B.data
  for (const t of triangulate(outline, holes))
    for (const [x, z] of ccw(t)) {
      d.position.push(x, y, -z)
      d.normal.push(0, 1, 0)
      d.uv.push(x / TILE, z / TILE)
    }
  B.flush()
  return B.mesh
}
