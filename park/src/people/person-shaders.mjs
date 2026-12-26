// How the crowd moves and is tinted, in the shaders: standing people breathe, sway and glance about; walkers step.
// The tint colors cloth only. Cloth is painted in pure greys (r=g=b); every other color carries a flag and is left alone,
// so skin, eyes, trim and uniforms never take the tint.
import * as T from 'three'
import {solid} from '../core/prop-kit.mjs'
import {time} from '../core/clock.mjs'
import {dress} from './dress.mjs'

// aPerson = (keep colour, 0 or 1 + head pivot z, is a person); aLimb = signed (side) leg stride and arm swing in metres.
const KEEP =
  '#include <color_vertex>\n#if defined( USE_COLOR ) && defined( USE_INSTANCING_COLOR )\n if( aPerson.x > 0.5 ) vColor.rgb = color.rgb;\n#endif'
const TURN =
  'float c=cos(a), n=sin(a), pz=aPerson.y-1.; vec2 q=vec2(transformed.x, transformed.z-pz); transformed.x=c*q.x+n*q.y; transformed.z=pz-n*q.x+c*q.y;'
// Standing people breathe, sway and glance about. Everything is zero at time 0, so a still is the modelled pose.
const IDLE = `#include <begin_vertex>
#ifdef USE_INSTANCING
if( aPerson.z > 0.5 ){
 float ph = fract( sin( dot( instanceMatrix[3].xz, vec2(12.9898,78.233) ) ) * 43758.5453 ) * 6.2832;
 float head = step( 0.5, aPerson.y ), br = 0.5*( sin(uTime*1.9+ph) - sin(ph) );
 transformed.xz *= 1. + 0.018*br*smoothstep(0.25,0.55,position.y)*(1.-head);
 transformed.y += 0.007*br*smoothstep(0.4,0.8,position.y);
 float h = clamp(position.y/1.5, 0., 1.);
 transformed.x += 0.018*( sin(uTime*0.8+ph*1.7) - sin(ph*1.7) )*h*h;
 if( head > 0.5 ){
  float u = sin(uTime*0.41+ph), v = sin(ph);
  float a = 0.45*( smoothstep(0.5,0.9,u)-smoothstep(0.5,0.9,-u) - smoothstep(0.5,0.9,v)+smoothstep(0.5,0.9,-v) );
  ${TURN}
 }
}
#endif`
// Walkers: aGait = (cycle 0..1, amount 0..1, head yaw). The planted foot travels back exactly as fast as the body goes forward.
const GAIT = `#include <begin_vertex>
{
 float A = aGait.y;
 if( aLimb.x != 0. || aLimb.y != 0. ){
  float side = aLimb.x != 0. ? sign(aLimb.x) : sign(aLimb.y);
  float q = fract( aGait.x + (side>0. ? 0. : 0.5) );
  float f = q < 0.5 ? 1.-4.*q : -cos( (q-0.5)*6.2832 ), lift = q < 0.5 ? 0. : sin( (q-0.5)*6.2832 );
  transformed.z += abs(aLimb.x)*A*f - abs(aLimb.y)*A*f;
  transformed.y += 0.3*abs(aLimb.x)*A*lift + 0.15*abs(aLimb.y)*A*f*f;
 }
 if( aLimb.x == 0. ) transformed.y += 0.011*A*( 1. - cos( aGait.x*12.5664 ) );
 if( aPerson.y > 0.5 ){ float a = aGait.z; ${TURN} }
}`
// Nobody stands on your toes: whoever is nearer than uClear.x metres to the eye steps back to that distance. Test pictures
// (?still) leave out anyone nearer than uClear.y, so a wall can be seen past the crowd; ?still&crowd keeps them.
const clear = {uClear: {value: new T.Vector2(0.78, typeof location !== 'undefined' && /still(?!.*crowd)/.test(location.search) ? 1.7 : 0)}}
const CLEAR = `
#ifdef USE_INSTANCING
if(aPerson.z>.5){vec4 pc=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);vec2 pv=pc.xz-cameraPosition.xz;float pd=length(pv);
 if(abs(pc.y+.9-cameraPosition.y)<1.7){
  if(pd<uClear.y)transformed*=0.;
  else if(pd<uClear.x){vec2 pw=(pd>.02?pv/pd:vec2(1.,0.))*(uClear.x-pd);mat3 pm=mat3(modelMatrix)*mat3(instanceMatrix);transformed+=transpose(pm)*vec3(pw.x,0.,pw.y)/dot(pm[0],pm[0]);}}}
#endif
`

function patch(mat, key, decl, body, uniforms) {
  const prev = mat.onBeforeCompile
  mat.onBeforeCompile = (s, r) => {
    prev?.call(mat, s, r)
    Object.assign(s.uniforms, uniforms, clear)
    s.vertexShader =
      'attribute vec3 aPerson;\nuniform vec2 uClear;\n' +
      decl +
      s.vertexShader.replace('#include <color_vertex>', KEEP).replace('#include <begin_vertex>', body + CLEAR)
    dress(s, 'aPerson.z')
  }
  mat.customProgramCacheKey = () => key
  return mat
}
// Walkers move, so they cannot take their idle phase from where they are: they get a material of their own.
export const walkerMaterial = patch(
  new T.MeshStandardMaterial({vertexColors: true, roughness: 0.58, metalness: 0.06, flatShading: true}),
  'people-walk',
  'attribute vec2 aLimb;\nattribute vec3 aGait;\n',
  GAIT,
  {},
)
patch(solid, 'people-idle', 'uniform float uTime;\n', IDLE, {uTime: time})
