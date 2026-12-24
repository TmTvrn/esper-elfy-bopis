// The ripple window: a six-sided frame in one tilted plane, its brass corners, and water seen through thick glass.
import {T} from '../../../../style/pbr/kit.mjs'
import {room} from '../../../../style/pbr/room-light.mjs'
import {hull, bolt} from './shapes.mjs'

const TILT = Math.atan(0.376),
  C = Math.cos(TILT),
  S = Math.sin(TILT)
/** A point of the window's plane: s to the right, t down the slope toward the guest, n up out of the plane. */
export const P = (s, t, n = 0) => [s, 3.28 + t * S + n * C, -3.95 + t * C - n * S]
const corner = (x, y) => [x, (y - 3.28) / S]
export const HEX = [corner(-1.78, 3.26), corner(-0.6, 2.91), corner(1.17, 2.91), corner(2.35, 3.26), corner(1.17, 3.62), corner(-0.6, 3.62)]
/** The six corners moved inward by d. */
export function inset(d) {
  const lines = HEX.map((a, i) => {
    const b = HEX[(i + 1) % 6], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    // the corners run counterclockwise in (s, t), so inward is to the left
    return {p: [a[0] - u[1] * d, a[1] + u[0] * d], u}
  })
  return lines.map((m, i) => {
    const k = lines[(i + 5) % 6], det = k.u[0] * m.u[1] - k.u[1] * m.u[0],
      t = ((m.p[0] - k.p[0]) * m.u[1] - (m.p[1] - k.p[1]) * m.u[0]) / det
    return [k.p[0] + k.u[0] * t, k.p[1] + k.u[1] * t]
  })
}
/** One mitred beam between the insets d0 and d1, from n0 to n1, with cut edges. */
function beam(i, d0, d1, n0, n1, b, gap = 0.003) {
  const pts = []
  for (const [n, cut] of [[n0, b], [n0 + b, 0], [n1 - b, 0], [n1, b]]) {
    const outer = inset(d0 + cut), inner = inset(d1 - cut)
    for (const ring of [outer, inner]) {
      const a = ring[i], c = ring[(i + 1) % 6], l = Math.hypot(c[0] - a[0], c[1] - a[1]), g = gap / l
      pts.push(P(a[0] + (c[0] - a[0]) * g, a[1] + (c[1] - a[1]) * g, n), P(c[0] + (a[0] - c[0]) * g, c[1] + (a[1] - c[1]) * g, n))
    }
  }
  return hull(pts)
}

export function frame(s) {
  const WOOD = [{a: '#fff6e6', b: '#cdb9ae', c: '#fffcf4'}, {a: '#f3e6da', b: '#b7a2a0', c: '#fbf5ee'}]
  for (let i = 0; i < 6; i++) {
    s.add('wood', beam(i, 0, 0.142, -0.065, 0.065, 0.022), {...WOOD[i % 2], wear: 0.3, rough: 0.55, k: [0]})
    // a shallow raised fillet along the outer beam, and the warm lip set back inside it
    s.add('wood', beam(i, 0.035, 0.075, -0.082, -0.05, 0.01, 0.06), {...WOOD[(i + 1) % 2], wear: 0.3, rough: 0.55, k: [0]})
    s.add('wood', beam(i, 0.138, 0.212, -0.046, 0.04, 0.015), {a: '#d79a5c', b: '#7a4a24', c: '#e3c29a', wear: 0.45})
  }
  // ---- corners: a short bent brass plate across both beams, one domed bolt on each arm
  const BRASS = {a: '#b87a38', b: '#35190a', smooth: 40}
  const out = inset(-0.012), mid = inset(0.15)
  for (let i = 0; i < 6; i++) {
    const along = (ring, j, far) => {
      const a = ring[i], b = ring[j], l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [a[0] + ((b[0] - a[0]) * far) / l, a[1] + ((b[1] - a[1]) * far) / l]
    }
    for (const j of [(i + 1) % 6, (i + 5) % 6]) {
      // each arm ends in a point
      const q = [out[i], along(out, j, 0.085), along(inset(0.066), j, 0.125), along(mid, j, 0.085), mid[i]]
      const c = q.reduce((a, p) => [a[0] + p[0] / q.length, a[1] + p[1] / q.length], [0, 0])
      const pts = []
      for (const [n, k] of [[-0.093, 0.92], [-0.086, 1], [-0.064, 1]]) for (const p of q) pts.push(P(c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k, n))
      s.add('brass', hull(pts), BRASS)
      const a = along(inset(0.04), j, 0.07)
      s.add('brass', bolt(0.015, 8).rotateX(Math.PI / 2 + -TILT), {at: P(a[0], a[1], -0.092), ...BRASS})
    }
  }
}

/** The water: its own shader. Rings run out from the drop, light stands behind them, and once in a while somebody swims by overhead. */
export function water() {
  const q = inset(0.19), pos = [], st = []
  for (let i = 1; i < 5; i++) for (const p of [q[0], q[i], q[i + 1]]) pos.push(...P(p[0], p[1], -0.012)), st.push(p[0] - 0.28, p[1] - (3.18 - 3.28) / S)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('st', new T.Float32BufferAttribute(st, 2))
  g.computeVertexNormals()
  const col = h => ({value: new T.Color(h)})
  const m = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {uTime: room.uTime, uDeep: col('#0c6f88'), uMid: col('#2ab4c2'), uCrest: col('#a6eee9'), uLight: col('#e8fffa')},
    vertexShader: `attribute vec2 st;varying vec2 vS;varying vec3 vL,vEye;
      void main(){vS=st;vL=position;vEye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uTime;uniform vec3 uDeep,uMid,uCrest,uLight;varying vec2 vS;varying vec3 vL,vEye;
      float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
      float n2(vec2 p,float z){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h31(vec3(i,z)),h31(vec3(i+vec2(1,0),z)),f.x),mix(h31(vec3(i+vec2(0,1),z)),h31(vec3(i+vec2(1,1),z)),f.x),f.y);}
      // the soft shadow of a round swimmer: a belly and two feet with three round toes
      float blob(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.65,1.35,length((p-c)/r));}
      float swimmer(vec2 p){
        float tt=mod(uTime,40.);if(tt<20.||tt>26.)return 0.;
        float k=(tt-20.)/6.;vec2 c=vec2(mix(-2.5,2.5,k),.36+.07*sin(k*9.));p-=c;
        float a=blob(p,vec2(0.),vec2(.45,.27));a=max(a,blob(p,vec2(.42,.01),vec2(.19,.17)));
        for(float side=-1.;side<2.;side+=2.){
          float kick=sin(uTime*7.+side*1.57);vec2 f=vec2(-.54-.09*kick,side*(.2+.04*kick));
          a=max(a,blob(p,f,vec2(.14,.1)));a=max(a,blob(p,mix(f,vec2(-.3,side*.14),.6),vec2(.13,.055)));
          for(float t=-1.;t<1.5;t+=1.)a=max(a,blob(p,f+vec2(-.13+.02*abs(t),t*.075),vec2(.052,.047)));
        }
        return a;
      }
      // height of the water at p and its slope: nine round ridges that travel outward, light and dark in turn
      vec3 rings(vec2 p){
        float r=length(p);
        r+=.03*(n2(p*2.6,1.)-.5)+.008*sin(atan(p.y,p.x)*3.+r*4.);
        float h=0.,d=0.,run=uTime*.11;
        float at[9]=float[9](.17,.29,.45,.62,.88,1.1,1.36,1.66,2.02);
        float wide[9]=float[9](.028,.032,.034,.042,.048,.052,.056,.06,.065);
        float tall[9]=float[9](1.,.95,.7,1.,.9,.7,.66,.55,.45);
        for(int i=0;i<9;i++){
          float a=mod(at[i]+run-.05,2.3)+.05,x=(r-a)/wide[i],fade=smoothstep(.05,.14,a)*(1.-smoothstep(2.05,2.35,a));
          float e=exp(-x*x)*tall[i]*fade,back=exp(-(x+1.7)*(x+1.7))*tall[i]*fade*.7,fore=exp(-(x-1.7)*(x-1.7))*tall[i]*fade*.3;
          h+=e-back-fore;d+=(-2.*x*e+2.*(x+1.7)*back+2.*(x-1.7)*fore)/wide[i]*.04;
        }
        return vec3(h,p/max(length(p),1e-4)*d);
      }
      // thin lines where two drifting noises agree
      float thread(vec2 u,float z,float t){return pow(max(0.,1.-abs(n2(u+vec2(t,-t*.6),z)-n2(u*1.13-vec2(t*.7,t),z+6.))),22.);}
      void main(){
        // the glass is only the window: the water itself lies level above it, so follow the view up to it
        vec3 ray=vL-vEye,hit=vL+ray*(3.68-vL.y)/max(ray.y,.02);
        vec2 p=(hit.xz-vec2(.33,-5.45))*.8;p.y=-p.y;
        float shadow=swimmer(p);
        p+=shadow*.035*normalize(p+1e-4);
        vec3 w=rings(p);
        vec2 slope=w.yz+.45*(vec2(n2(p*2.6+uTime*.14,3.),n2(p*2.6-uTime*.12,7.))-.5);
        // what lies beyond, bent by the slope of the water
        vec2 b=p+slope*.13;
        float far=n2(b*1.5+vec2(uTime*.05,0.),11.),streak=n2(vec2(b.x*1.8+b.y*.6,b.y*5.5-b.x)+uTime*.1,17.);
        float near_=exp(-dot(p,p)*.9),r=length(p);
        vec3 c=mix(uDeep,uMid,smoothstep(.1,.72,near_*.6+far*.62));
        c+=uMid*.3*smoothstep(.52,.82,streak);
        c=mix(c,uDeep*.75,clamp(-w.x*.95,0.,.85));
        float crest=smoothstep(.16,.8,w.x),broken=smoothstep(.2,.6,n2(p*3.4+vec2(uTime*.1,0.),59.));
        c=mix(c,uCrest,crest*(.45+.4*broken+.15*near_));
        c+=uLight*(pow(crest,3.)*broken*.4+exp(-dot(p,p)*45.)*.6+near_*.06);
        // many bright, thin, broken lines, lying flat and bent by the ripples
        float l1=thread(vec2(b.x*3.,b.y*7.5),31.,uTime*.12),l2=thread(vec2(b.x*5.+b.y*2.,b.y*11.-b.x*2.),37.,-uTime*.1);
        float wide_=smoothstep(.2,.55,n2(b*2.+uTime*.05,61.));
        c=mix(c,uLight,clamp(l1*wide_*.95+l2*(1.-.5*wide_)*.6,0.,1.)*smoothstep(.1,.45,r));
        float arcs=pow(.5+.5*sin(r*46.-uTime*3.+n2(p*2.2,43.)*6.),12.)*smoothstep(.45,.72,n2(p*vec2(3.,5.)+uTime*.07,47.));
        c=mix(c,uLight,arcs*.55*smoothstep(.1,.4,r));
        float bright=smoothstep(.64,.84,n2(vec2(b.x*1.5+uTime*.08,b.y*8.+b.x*1.5),53.));
        c=mix(c,uCrest,bright*.55);
        // thick glass: a slow broad sheen across it and a few glints
        float sheen=smoothstep(.55,.9,n2(vec2(vS.x*1.3-vS.y*1.8,vS.x*.35+vS.y*.4),23.));
        c=mix(c,uCrest,sheen*.2);
        float glint=smoothstep(.84,.97,n2(b*vec2(11.,26.)+uTime*.3,29.))*smoothstep(.2,.8,far);
        c+=uLight*glint*.35;
        c=mix(c,uDeep*.3,shadow*(.8-.2*crest));
        gl_FragColor=vec4(c,1.);
      }`,
  })
  const mesh = new T.Mesh(g, m)
  mesh.name = 'ceiling ripple window'
  return mesh
}
