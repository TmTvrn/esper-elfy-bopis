// Finer cloth for guests in a finished room: woven thread, soft folds, stitched seams along every cut edge, and light that comes from the lamp
// of the room. Outside of such a room uPkDress.w is 0 and a guest looks as ever. A room asks for it in its LENS: dress: [x, y, z of its lamp in the world, 1].
import * as T from 'three'
import {light} from '../render/light.mjs'
import {measure} from '../style/pbr/kit.mjs'

const REACH = 0.12
/** Gives a figure (loose triangles, meters) how far every corner is from the sharp edges of its face. 0 is far, so a shape without it has no seams. */
export function seams(g) {
  const {rim3, nook3} = measure(new T.BufferGeometry().setAttribute('position', g.attributes.position), 24).attributes,
    n = rim3.count,
    out = new Uint8Array(4 * n)
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) out[4 * i + k] = 255 * Math.max(0, 1 - Math.min(rim3.array[3 * i + k], nook3.array[3 * i + k]) / REACH)
  g.setAttribute('aSeam', new T.BufferAttribute(out, 4, true))
}

const NOISE = `
float drH(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float drN(vec3 p){vec3 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(mix(drH(i),drH(i+vec3(1,0,0)),f.x),mix(drH(i+vec3(0,1,0)),drH(i+vec3(1,1,0)),f.x),f.y),mix(mix(drH(i+vec3(0,0,1)),drH(i+vec3(1,0,1)),f.x),mix(drH(i+vec3(0,1,1)),drH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float drWeave(vec2 q){vec2 c=q*160.,f=fract(c)-.5;float over=mod(floor(c.x)+floor(c.y),2.);return mix(1.-4.*f.x*f.x,1.-4.*f.y*f.y,over);} // threads of 6 mm, one over, one under
float drHigh(vec3 p,vec2 q,float near){return .010*drN(p*vec3(11.,3.2,11.))+.004*drN(p*31.)+.0011*near*drWeave(q);}
`
/** Patches a shader. `person`: a GLSL number above .5 where the vertex belongs to a person. */
export function dress(s, person) {
  s.uniforms.uPkDress = light.uPkDress
  s.vertexShader =
    'attribute vec4 aSeam;varying vec4 vDress;varying vec3 vSeam;\n' +
    s.vertexShader.replace('#include <begin_vertex>', `vDress=vec4(position,${person});vSeam=aSeam.xyz;\n#include <begin_vertex>`)
  s.fragmentShader =
    `uniform vec4 uPkDress;varying vec4 vDress;varying vec3 vSeam;${NOISE}\n` +
    s.fragmentShader
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        bool dressed=uPkDress.w>0.&&vDress.w>.5;float drNear=0.,drSeam=0.;vec2 drQ=vec2(0.);
        if(dressed){
          vec3 p=vDress.xyz,a=abs(cross(dFdx(p),dFdy(p)));drQ=a.y>max(a.x,a.z)?p.xz:a.x>a.z?p.zy:p.xy;
          float px=length(fwidth(p));drNear=1.-smoothstep(.0016,.0045,px);
          float d=${REACH}*(1.-max(vSeam.x,max(vSeam.y,vSeam.z))),fold=drN(p*vec3(11.,3.2,11.)),felt=drN(p*31.),fine=drN(p*210.),w=mix(.62,drWeave(drQ),drNear);
          vec3 c=diffuseColor.rgb;
          c*=mix(1.,(.74+.26*fold+.24*felt)*(.62+.58*w)*(.86+.28*fine),uPkDress.w);
          // a pressed edge, rubbed pale, and a row of stitches beside it
          float line=px*.8,edge=1.-smoothstep(.0035,.0045+line,d+.003*(felt-.5)),stitch=smoothstep(.0125-line,.0135,d)*(1.-smoothstep(.0158,.0166+line,d))*step(.36,fract((p.x+p.y*1.31+p.z)*34.))*(1.-smoothstep(.004,.009,px));
          float under=smoothstep(.0045,.007,d)*(1.-smoothstep(.011,.03,d));
          c*=1.-.24*under*uPkDress.w;
          c=mix(c,c*1.5+vec3(.05,.035,.025)*(.4+c),.75*edge*uPkDress.w);
          c=mix(c,c*1.7+vec3(.16,.11,.045),.8*stitch*uPkDress.w);
          drSeam=edge;diffuseColor.rgb=c;
        }`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        if(dressed){vec3 p=vDress.xyz,a=dFdx(p),b=dFdy(p);vec2 qa=dFdx(drQ),qb=dFdy(drQ);float h=drHigh(p,drQ,drNear),hx=drHigh(p+a,drQ+qa,drNear)-h,hy=drHigh(p+b,drQ+qb,drNear)-h;
          vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
          if(abs(det)>0.&&length(a)<.02)normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2)*uPkDress.w);}`,
      )
      .replace(
        '#include <opaque_fragment>',
        `if(dressed){ // the lamp of the room gives the figure a warm and a cool side, and a thin bright outline toward it
          mat3 back=mat3(viewMatrix);vec3 nw=normal*back,at=cameraPosition-vViewPosition*back,l=uPkDress.xyz-at,e=normalize(vViewPosition)*back;float far=length(l);l/=far;
          float lit=max(0.,dot(nw,l)*.62+.38),near=5./(3.+far),rim=pow(1.-max(0.,dot(nw,e)),2.6);
          vec3 c=outgoingLight*(vec3(.72,.7,.82)+vec3(2.1,1.6,1.1)*lit*lit*near)+rim*(.35+.65*lit)*near*(diffuseColor.rgb+.06)*vec3(.6,.44,.26);
          outgoingLight=mix(outgoingLight,c,uPkDress.w);}
        #include <opaque_fragment>`,
      )
}
