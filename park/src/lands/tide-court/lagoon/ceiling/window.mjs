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
  // ---- corners: a bent brass plate across both beams, four domed bolts
  const BRASS = {a: '#dfa05a', b: '#4a2a14', c: '#4f8a72', wear: 0.6, rough: 0.26, smooth: 40}
  const out = inset(-0.014), mid = inset(0.15)
  for (let i = 0; i < 6; i++) {
    const along = (ring, j, far) => {
      const a = ring[i], b = ring[j], l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [a[0] + ((b[0] - a[0]) * far) / l, a[1] + ((b[1] - a[1]) * far) / l]
    }
    for (const j of [(i + 1) % 6, (i + 5) % 6]) {
      // each arm ends in a point
      const q = [out[i], along(out, j, 0.2), along(inset(0.066), j, 0.27), along(mid, j, 0.2), mid[i]]
      const c = q.reduce((a, p) => [a[0] + p[0] / q.length, a[1] + p[1] / q.length], [0, 0])
      const pts = []
      for (const [n, k] of [[-0.093, 0.94], [-0.086, 1], [-0.064, 1]]) for (const p of q) pts.push(P(c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k, n))
      // the short edge between both arms is cut back a little, so the plate reads as two straps
      s.add('brass', hull(pts), BRASS)
      // a raised rib down the middle of the strap
      const r0 = along(inset(0.066), j, 0.015), r1 = along(inset(0.066), j, 0.235), rib = []
      for (const p of [r0, r1]) for (const [dn, dw] of [[-0.091, 0.014], [-0.102, 0.006]]) {
        const l = Math.hypot(r1[0] - r0[0], r1[1] - r0[1]), ux = (r1[0] - r0[0]) / l, uy = (r1[1] - r0[1]) / l
        rib.push(P(p[0] - uy * dw, p[1] + ux * dw, dn), P(p[0] + uy * dw, p[1] - ux * dw, dn))
      }
      s.add('brass', hull(rib), BRASS)
      for (const far of [0.07, 0.2]) {
        const a = along(inset(0.03), j, far)
        s.add('brass', bolt(0.019, 8).rotateX(Math.PI / 2 + -TILT), {at: P(a[0], a[1], -0.092), ...BRASS})
      }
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
    uniforms: {uTime: room.uTime, uDeep: col('#127f98'), uMid: col('#32b8c4'), uCrest: col('#b4f2ec'), uLight: col('#e8fffa')},
    vertexShader: `attribute vec2 st;varying vec2 vS;varying vec3 vP;
      void main(){vS=st;vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    fragmentShader: `uniform float uTime;uniform vec3 uDeep,uMid,uCrest,uLight;varying vec2 vS;varying vec3 vP;
      float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
      float n2(vec2 p,float z){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h31(vec3(i,z)),h31(vec3(i+vec2(1,0),z)),f.x),mix(h31(vec3(i+vec2(0,1),z)),h31(vec3(i+vec2(1,1),z)),f.x),f.y);}
      // the soft shadow of a round swimmer: a belly and two feet with three round toes
      float blob(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.65,1.35,length((p-c)/r));}
      float swimmer(vec2 p){
        float tt=mod(uTime,40.);if(tt<20.||tt>26.)return 0.;
        float k=(tt-20.)/6.;vec2 c=vec2(mix(-2.5,2.5,k),-.34+.07*sin(k*9.));p-=c;
        float a=blob(p,vec2(0.),vec2(.45,.27));a=max(a,blob(p,vec2(.42,.01),vec2(.19,.17)));
        for(float side=-1.;side<2.;side+=2.){
          float kick=sin(uTime*7.+side*1.57);vec2 f=vec2(-.54-.09*kick,side*(.2+.04*kick));
          a=max(a,blob(p,f,vec2(.14,.1)));a=max(a,blob(p,mix(f,vec2(-.3,side*.14),.6),vec2(.13,.055)));
          for(float t=-1.;t<1.5;t+=1.)a=max(a,blob(p,f+vec2(-.13+.02*abs(t),t*.075),vec2(.052,.047)));
        }
        return a;
      }
      // height of the water at p, and its slope, as sums of round ridges that travel outward
      vec3 rings(vec2 p){
        float r=length(p);
        r+=.012*(n2(p*3.,1.)-.5)+.006*sin(atan(p.y,p.x)*3.+r*4.);
        float h=0.,d=0.,run=uTime*.11;
        float at[7]=float[7](.17,.29,.62,.88,1.15,1.45,1.8);
        float wide[7]=float[7](.026,.032,.042,.047,.06,.07,.08);
        float tall[7]=float[7](1.,.9,1.,.85,.45,.34,.26);
        for(int i=0;i<7;i++){
          float a=mod(at[i]+run-.05,1.95)+.05,x=(r-a)/wide[i],fade=smoothstep(.05,.14,a)*(1.-smoothstep(1.7,2.,a));
          float e=exp(-x*x)*tall[i]*fade,back=exp(-(x+1.7)*(x+1.7))*tall[i]*fade*.65,fore=exp(-(x-1.7)*(x-1.7))*tall[i]*fade*.3;
          h+=e-back-fore;d+=(-2.*x*e+2.*(x+1.7)*back+2.*(x-1.7)*fore)/wide[i]*.04;
        }
        return vec3(h,p/max(length(p),1e-4)*d);
      }
      void main(){
        vec2 p=vS;
        float shadow=swimmer(p);
        p+=shadow*.035*normalize(p+1e-4);
        vec3 w=rings(p);
        vec2 slope=w.yz+.32*(vec2(n2(p*2.6+uTime*.14,3.),n2(p*2.6-uTime*.12,7.))-.5);
        // what lies beyond the glass, bent by the slope of the water
        vec2 b=p+slope*.11;
        float far=n2(b*1.5+vec2(uTime*.05,0.),11.),streak=n2(vec2(b.x*3.+b.y*2.,b.y*8.-b.x*2.)+uTime*.1,17.);
        float near_=exp(-dot(p*vec2(.85,1.15),p*vec2(.85,1.15))*1.1);
        vec3 c=mix(uDeep,uMid,smoothstep(.1,.75,near_*.85+far*.45));
        c+=uMid*.22*smoothstep(.55,.85,streak);
        c=mix(c,uDeep*.72,clamp(-w.x*.85+max(-slope.y,0.)*.12,0.,.8));
        float crest=smoothstep(.22,.95,w.x);
        c=mix(c,uCrest,crest*(.6+.4*near_));
        c+=uLight*(pow(crest,4.)*.34+exp(-dot(p,p)*55.)*.55+near_*.05);
        // thick glass: a slow broad sheen across it and a few glints
        float sheen=smoothstep(.55,.9,n2(vec2(vS.x*1.3-vS.y*1.8,vS.x*.35+vS.y*.4),23.));
        c=mix(c,uCrest,sheen*.2);
        float glint=smoothstep(.86,.97,n2(b*vec2(11.,26.)+uTime*.3,29.))*smoothstep(.2,.8,far);
        c+=uLight*glint*.22;
        // light broken by the moving surface: a loose net of bright threads, calm near the drop
        float out_=smoothstep(.3,1.1,length(p));
        float n1=n2(b*vec2(3.2,5.5)+vec2(uTime*.12,-uTime*.07),31.),n3_=n2(b*vec2(5.5,3.4)-vec2(uTime*.09,uTime*.11),37.);
        float thread=pow(1.-abs(n1-n3_),14.);
        c+=uCrest*thread*(.10+.30*out_)*smoothstep(.25,.8,far+.25);
        // thin broken lines between the strong rings, and long streaks of light lying flat across the glass
        float fine=pow(.5+.5*sin(length(p*vec2(1.,1.08))*31.-uTime*3.4+n2(p*2.2,43.)*4.),10.)*smoothstep(.45,.75,n2(p*vec2(2.,4.)+uTime*.07,47.));
        c+=uCrest*fine*.2*smoothstep(.15,.5,length(p))*(1.-.5*smoothstep(1.2,1.9,length(p)));
        float bright=smoothstep(.62,.86,n2(vec2(b.x*1.7+uTime*.08,b.y*9.+b.x*1.5),53.));
        c+=uCrest*bright*.16;
        float small=sin(length(p)*48.-uTime*3.+n2(p*4.,41.)*5.);
        c+=uCrest*max(small,0.)*.07*(1.-out_);
        c*=1.-.6*shadow*(1.-.4*crest);
        gl_FragColor=vec4(c,1.);
      }`,
  })
  const mesh = new T.Mesh(g, m)
  mesh.name = 'ceiling ripple window'
  return mesh
}
