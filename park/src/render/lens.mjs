// What the eye adds. The scene is drawn once into a wide-range picture, then:
//  contact   soft dark where things meet, from the depth picture (half size)
//  gloss     polished floors mirror the room above them, sharper up close, softer far away (half size)
//  air       a little haze that takes the colour of the lamps it passes (half size)
//  glow      lit parts bleed into their surroundings
//  wear      outer corners catch a thin line of light, inner corners a thin dark one, and flat paint varies a little
//  print     shoulder on the highlights, a slight grade and a soft edge
// quality 2 does all of it, 1 leaves out contact, gloss and air, 0 draws straight to the screen.
import * as T from 'three'
import {light, FIELD} from './light.mjs'
import {power} from './power.mjs'
import {tide, TIDE} from './tide-light.mjs'

const VERT = 'out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}'
const HEAD = 'precision highp float;precision highp sampler3D;in vec2 uv;\n'
const pass = (frag, uniforms) =>
  new T.RawShaderMaterial({
    glslVersion: T.GLSL3,
    vertexShader: 'precision highp float;' + VERT,
    fragmentShader: HEAD + frag,
    uniforms,
    depthTest: false,
    depthWrite: false,
    blending: T.NoBlending,
  })
const U = v => ({value: v})
const DEPTH = `
uniform sampler2D tDepth;uniform mat4 uInv;
float raw(vec2 p){return textureLod(tDepth,p,0.).r;}
vec3 view(vec2 p){vec4 q=uInv*vec4(vec3(p,raw(p))*2.-1.,1.);return q.xyz/q.w;}
`

// How much light a spot has when its land's switch is off: the emergency circuit, daylight and the crew's torch.
const POWER = `
uniform sampler2D uPower;uniform float uPowerOn,uTorch,uLamp;uniform vec3 uMin,uSize;uniform sampler3D uField;
float lamps(vec3 w){vec2 q=(vec2(w.x,-w.z)-uMin.xz)/uSize.xz;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;vec4 v=texture(uPower,q);return w.y<-.15?v.a:w.y<5.85?v.r:w.y<11.85?v.g:v.b;}
float sky(vec3 w){return texture(uField,(vec3(w.x,-w.z,w.y)-uMin.xzy)/uSize.xzy).a;}
vec3 dim(vec3 w,float z,float keep,vec2 uv,float wide){
 float p=max(max(lamps(w),clamp(keep,0.,1.)*.85),clamp(sky(w+vec3(0.,.8,0.))*1.1-.05,0.,1.));
 float t=uTorch*smoothstep(.46,.08,length((uv-vec2(.5,.47))*vec2(wide,1.)))*smoothstep(24.,3.,z);
 return mix(vec3(.1,.11,.16),vec3(1.),p)+(1.-p)*t*vec3(1.15,1.07,.92);
}
// The cart's lamp fills what stands within arm's reach and dies away by five metres; the scanner lays a small cone on what you
// point at. Both add a fixed amount of light, so they show at dawn and vanish in a bright room.
uniform vec2 uWork;
vec3 work(vec3 w,float d,vec2 uv,float wide){
 vec4 f=texture(uField,(vec3(w.x,-w.z,w.y)-uMin.xzy)/uSize.xzy);
 float have=.22+(dot(f.rgb,vec3(.3,.55,.15))*uLamp+f.a*.6)*(uPowerOn>.5?mix(.15,1.,lamps(w)):1.),r=length((uv-vec2(.5,.5))*vec2(wide,1.));
 return (uWork.x*smoothstep(5.,2.3,d)*smoothstep(1.05,.3,r)*vec3(1.1,1.,.84)+uWork.y*smoothstep(3.4,2.2,d)*smoothstep(.2,.07,r)*vec3(.92,1.05,1.))/have;
}
`

export function makeLens(renderer) {
  const half = {type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false}
  const depth = new T.DepthTexture(4, 4, T.UnsignedIntType)
  const main = new T.WebGLRenderTarget(4, 4, {...half, depthBuffer: true, samples: 4, depthTexture: depth})
  const copy = new T.WebGLRenderTarget(4, 4, {...half, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter})
  const make = () => new T.WebGLRenderTarget(4, 4, {...half, count: 2})
  const gather = make(),
    soft = make()
  const chain = [0, 1, 2, 3, 4].map(() => new T.WebGLRenderTarget(4, 4, half)),
    up = [0, 1, 2, 3].map(() => new T.WebGLRenderTarget(4, 4, half))
  const tri = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9), 3)), null),
    scene = new T.Scene(),
    cam = new T.OrthographicCamera()
  tri.frustumCulled = false
  scene.add(tri)
  const view = {
    tDepth: U(depth),
    uInv: U(new T.Matrix4()),
    uProj: U(new T.Matrix4()),
    uTurn: U(new T.Matrix3()),
    uEye: U(new T.Vector3()),
    uPx: U(new T.Vector2()),
    uField: light.uPkField,
    uLamp: light.uPkLamp,
    uMin: U(FIELD.min),
    uSize: U(FIELD.size),
    uAir: U(new T.Vector4()),
    ...power,
    ...tide,
  }

  const pCopy = pass(
    `${DEPTH}${POWER}${TIDE}uniform sampler2D tMap;uniform mat3 uTurn;uniform vec3 uEye;uniform vec2 uPx;out vec4 o;void main(){o=texture(tMap,uv);if(!(o.r+o.g+o.b<1e4))o=vec4(0.,0.,0.,1.);o.rgb=clamp(o.rgb,0.,12.);
  if(uPowerOn>.5&&raw(uv)<1.){vec3 p=view(uv);o.rgb*=dim(uEye+uTurn*p,-p.z,o.a-1.,uv,uPx.y/uPx.x);}
  if(uTide.y>.001&&raw(uv)<1.)o.rgb=turnOfTide(o.rgb,uEye+uTurn*view(uv));}`,
    {...view, tMap: U(main.texture)},
  )
  const pGather = pass(
    `${DEPTH}
 ${POWER}uniform sampler2D tCopy;uniform mat4 uProj;uniform mat3 uTurn;uniform vec3 uEye;uniform vec2 uPx;uniform vec4 uAir;
 layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;
 vec4 field(vec3 w){return texture(uField,(vec3(w.x,-w.z,w.y)-uMin.xzy)/uSize.xzy);}
 float noise(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){
  float z=raw(uv);vec3 p=view(uv);float n0=noise(gl_FragCoord.xy);
  oA=vec4(0.,0.,0.,1.);oB=vec4(0.,0.,0.,-p.z);
  vec3 ray=uTurn*normalize(p);                                  // world direction
  float far=min(length(p),70.);
  // air: a few steps through the light field
  if(uAir.x>0.){vec3 sum=vec3(0.);float ds=far/7.;for(int i=0;i<7;i++){float s=(float(i)+n0)*ds;vec3 w=uEye+ray*s;vec4 f=field(w);if(uPowerOn>.5)f.rgb*=lamps(w);sum+=(min(f.rgb,vec3(2.5))*vec3(.95,.8,1.2)*uLamp*uAir.x+vec3(.62,.72,.9)*f.a*uAir.y)*ds*exp(-s*uAir.z);}oB.rgb=sum;}
  if(z>=1.)return;
  // surface direction from the nearer neighbour on each side
  vec3 l=p-view(uv-vec2(uPx.x,0.)),r=view(uv+vec2(uPx.x,0.))-p,d=p-view(uv-vec2(0.,uPx.y)),u=view(uv+vec2(0.,uPx.y))-p;
  vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(u.z)?d:u));
  // contact
  float R=.85,k=R*uProj[1][1]*.5/-p.z,sum=0.;k=clamp(k,uPx.y*3.,.16);
  for(int i=0;i<10;i++){
   float a=(float(i)+n0)*2.39996,s=(float(i)+.5+.5*n0)/10.;vec2 q=uv+vec2(cos(a)*uProj[0][0]/uProj[1][1],sin(a))*k*s;
   vec3 v=view(q)-p;float vv=dot(v,v);sum+=max(0.,dot(v,n)-.012*-p.z*.12-.01)/sqrt(vv+1e-4)*max(0.,1.-vv/(R*R));
  }
  oA.a=clamp(1.-sum*.24,0.,1.);
  // gloss: only on level floors
  float mask=1.-textureLod(tCopy,uv,0.).a;vec3 nw=uTurn*n;vec3 pw=uEye+uTurn*p;
  if(nw.y<.96)return;
  float floors=min(min(min(abs(pw.y),abs(pw.y-6.)),abs(pw.y-12.)),min(abs(pw.y+4.5),abs(pw.y-1.5)));
  float gloss=max(mask,floors<.16?.2:0.);if(gloss<.04)return;
  vec3 up=vec3(0.,1.,0.)*uTurn,vd=normalize(p),rv=reflect(vd,up);float cosv=max(0.,dot(-vd,up));
  float F=.09+.91*pow(1.-cosv,4.);
  vec3 hit=vec3(0.);float got=0.,t=.12+.1*n0,step_=.16;vec2 huv=uv;float ht=0.;
  for(int i=0;i<22;i++){
   vec3 q=p+rv*t;if(q.z>-.05)break;vec4 c=uProj*vec4(q,1.);vec2 s=c.xy/c.w*.5+.5;if(s.x<0.||s.x>1.||s.y>1.||s.y<0.)break;
   float zs=view(s).z,gap=zs-q.z;
   if(gap>0.&&gap<step_*1.3+.25){float a=t-step_,b=t;for(int j=0;j<4;j++){float m=(a+b)*.5;vec3 qm=p+rv*m;vec4 cm=uProj*vec4(qm,1.);vec2 sm=cm.xy/cm.w*.5+.5;if(view(sm).z>qm.z){b=m;huv=sm;}else a=m;}ht=b;got=1.;break;}
   t+=step_;step_*=1.24;
  }
  vec3 bw=pw+uTurn*rv*2.6,base=field(bw).rgb*uLamp*.16*(uPowerOn>.5?lamps(bw):1.)+.03;
  if(got>0.){vec2 e=smoothstep(vec2(0.),vec2(.1),huv)*smoothstep(vec2(0.),vec2(.1),1.-huv);got=e.x*e.y*smoothstep(30.,14.,ht);
   float rough=1.-gloss;hit=textureLod(tCopy,huv,clamp(log2(1.+ht*(1.2+6.*rough)),0.,5.)).rgb;}
  oA.rgb=mix(base,min(hit,vec3(4.)),got)*min(.75,F*2.6)*gloss;
 }`,
    {...view, tCopy: U(copy.texture)},
  )
  // Two crossed blurs that stop at an edge in depth.
  const pSoft = pass(
    `uniform sampler2D tA,tB;uniform vec2 uStep;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;
 void main(){vec4 a=texture(tA,uv),b=texture(tB,uv);float w=1.,z=b.a;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=uv+uStep*float(i);vec4 b2=texture(tB,q);float k=exp(-float(i*i)*.16)*max(0.,1.-abs(b2.a-z)/(.06*z+.05));a+=texture(tA,q)*k;b+=vec4(b2.rgb,0.)*k;w+=k;}
  oA=a/w;oB=vec4(b.rgb/w,z);}`,
    {tA: U(null), tB: U(null), uStep: U(new T.Vector2())},
  )
  const pBright = pass(
    `uniform sampler2D tMap;uniform vec2 uPx;uniform float uFloor;out vec4 o;
 vec3 tap(vec2 d){vec3 c=min(textureLod(tMap,uv+d*uPx,0.).rgb,vec3(8.));float m=max(c.r,max(c.g,c.b));return c*max(0.,m-uFloor)/max(m,1e-4)/(1.+m*.25);}
 void main(){o=vec4((tap(vec2(0.))*4.+tap(vec2(1.,1.))+tap(vec2(-1.,1.))+tap(vec2(1.,-1.))+tap(vec2(-1.,-1.)))/8.,1.);}`,
    {tMap: U(copy.texture), uPx: U(new T.Vector2()), uFloor: U(0.95)},
  )
  const pDown = pass(
    `uniform sampler2D tMap;uniform vec2 uPx;out vec4 o;void main(){vec2 h=uPx;o=(texture(tMap,uv)*4.+texture(tMap,uv+h)+texture(tMap,uv-h)+texture(tMap,uv+vec2(h.x,-h.y))+texture(tMap,uv+vec2(-h.x,h.y)))/8.;}`,
    {tMap: U(null), uPx: U(new T.Vector2())},
  )
  const pUp = pass(
    `uniform sampler2D tMap,tBase;uniform vec2 uPx;uniform float uMix;out vec4 o;void main(){vec2 h=uPx;vec4 s=texture(tMap,uv+vec2(-2.*h.x,0.))+texture(tMap,uv+vec2(2.*h.x,0.))+texture(tMap,uv+vec2(0.,2.*h.y))+texture(tMap,uv+vec2(0.,-2.*h.y));
  s+=(texture(tMap,uv+vec2(-h.x,h.y))+texture(tMap,uv+h)+texture(tMap,uv+vec2(h.x,-h.y))+texture(tMap,uv-h))*2.;o=texture(tBase,uv)+s/12.*uMix;}`,
    {tMap: U(null), tBase: U(null), uPx: U(new T.Vector2()), uMix: U(1)},
  )
  const pPrint = pass(
    `${DEPTH}
 ${POWER}${TIDE}uniform sampler2D tMain,tA,tB,tGlow;uniform mat4 uProj;uniform vec2 uHalf;uniform float uFull,uGlow,uExpose,uTime,uSat,uDusk,uSnap;uniform vec4 uAir;uniform vec3 uShade,uLight;uniform float uEdge;out vec4 o;
 uniform mat3 uTurn;uniform vec3 uEye;uniform vec2 uWear;
 // How sharply the surface bends at p, from depth alone. A flat plane is exactly 0 because this depth is linear in 1/distance.
 float bend(vec2 e,float d,float a,float tan_){float l=raw(uv-e),r=raw(uv+e),k=d-a;float jl=abs(l-d)/abs(k),jr=abs(r-d)/abs(k),lim=tan_*7.;return jl>lim||jr>lim?0.:(l+r-2.*d)/(k*tan_);}
 float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float grain(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
 vec3 neutral(vec3 c){float x=min(c.r,min(c.g,c.b)),off=x<.08?x-6.25*x*x:.04;c-=off;float p=max(c.r,max(c.g,c.b));const float s=.76;if(p<s)return c;float d=1.-s,np=1.-d*d/(p+d-s);c*=np/p;float g=1.-1./(.15*(p-np)+1.);return mix(c,vec3(np),g);}
 // Shade turns toward the night and keeps its strength instead of going to mud: core/ten-steps.mjs for every pixel. Its brightness stays.
 vec3 dusk(vec3 c,float k){
  vec3 q=pow(max(mat3(.4122214708,.2119034982,.0883024619,.5363325363,.6806995451,.2817188376,.0514459929,.1073969566,.6299787005)*c,0.),vec3(1./3.));
  vec3 lab=mat3(.2104542553,1.9779984951,.0259040371,.793617785,-2.428592205,.7827717662,-.0040720468,.4505937099,-.808675766)*q;
  float a=k*.42*dot(normalize(lab.yz+1e-6),vec2(-.985,-.174)),n=cos(a),e=sin(a);   // most for a color at right angles to blue, nothing for blue itself and for yellow
  lab.yz=vec2(n*lab.y-e*lab.z,e*lab.y+n*lab.z)*(1.+.22*k);
  q=vec3(lab.x+.3963377774*lab.y+.2158037573*lab.z,lab.x-.1055613458*lab.y-.0638541728*lab.z,lab.x-.0894841775*lab.y-1.291485548*lab.z);q*=q*q;
  return max(mat3(4.0767416621,-1.2684380046,-.0041960863,-3.3077115913,2.6097574011,-.7034186147,.2309699292,-.3413193965,1.707614701)*q,0.);}
 void main(){
  vec4 m=texture(tMain,uv);vec3 c=m.rgb;if(!(c.r+c.g+c.b<1e4))c=vec3(0.);
  if(uPowerOn>.5&&raw(uv)<1.){vec3 p=view(uv);c*=dim(uEye+uTurn*p,-p.z,m.a-1.,uv,float(textureSize(tMain,0).x)/float(textureSize(tMain,0).y));}
  if(uWork.x>0.&&raw(uv)<1.){vec3 p=view(uv);float d=length(p);if(d<5.)c+=clamp(m.rgb,0.,1.)*(1.-smoothstep(.16,.6,max(c.r,max(c.g,c.b))))*work(uEye+uTurn*p,d,uv,float(textureSize(tMain,0).x)/float(textureSize(tMain,0).y));}
  if(uTide.y>.001&&raw(uv)<1.)c=turnOfTide(c,uEye+uTurn*view(uv));
  if(uFull>.5){
   float z=-view(uv).z;vec2 b=uv/uHalf-.5,f=fract(b);vec2 q0=(floor(b)+.5)*uHalf;vec4 A=vec4(0.),B=vec4(0.);float w=0.;
   for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1);vec2 q=q0+d*uHalf;vec4 bb=textureLod(tB,q,0.);float k=mix(1.-f.x,f.x,d.x)*mix(1.-f.y,f.y,d.y)*(1./(1e-3+abs(bb.a-z)/(z*.02+.02)))+1e-5;A+=textureLod(tA,q,0.)*k;B+=bb*k;w+=k;}
   A/=w;B/=w;float top=max(c.r,max(c.g,c.b)),lit=smoothstep(.8,1.3,top);
   vec3 ao=mix(vec3(1.),pow(vec3(A.a),vec3(1.,1.12,.94)*1.25),1.-lit);
   // wear
   float d0=raw(uv);if(d0<1.&&uWear.x>0.){
    float px=max(1.,float(textureSize(tMain,0).y)/760.),t2=2./(uProj[1][1]*float(textureSize(tMain,0).y))*px,far_=.5-.5*uProj[2][2];vec2 e=px/vec2(textureSize(tMain,0));
    float k=(bend(vec2(e.x,0.),d0,far_,t2)+bend(vec2(0.,e.y),d0,far_,t2))*smoothstep(26.,7.,z);
    float hi=clamp(-k*.42-.05,0.,1.),lo=clamp(k*.42-.05,0.,1.);
    vec3 w=uEye+uTurn*view(uv);float g=(grain(w*.55)-.5)*.6+(grain(w*2.3+7.)-.5)*.4+(grain(w*vec3(15.,19.,15.))-.5)*.55*smoothstep(7.,1.5,z);
    c*=(1.+uWear.x*(hi*.75-lo*.5)*(1.-lit))*(1.+uWear.y*g*(1.-lit));c+=hi*uWear.x*.02*(1.-lit)*vec3(1.,.9,.8);
   }
   c=c*ao+A.rgb;
   float s=min(z,120.);c=c*mix(1.,exp(-s*uAir.w),step(raw(uv),.99999))+B.rgb;
  }
  c+=texture(tGlow,uv).rgb*uGlow;
  c=neutral(max(c,0.)*uExpose);
  float y=dot(c,vec3(.2126,.7152,.0722));
  c=dusk(c,uDusk*(1.-smoothstep(.015,.2,y)));c=mix(vec3(y),c,uSat);c*=mix(uShade,uLight,smoothstep(.0,.55,y));c=mix(c,c*c*(3.-2.*c),uSnap);
  vec2 e=(uv-.5)*vec2(1.05,1.);c*=1.-uEdge*smoothstep(.16,.62,dot(e,e)*1.9);
  c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
  o=vec4(c+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.,1.);
 }`,
    {
      ...view,
      tMain: U(main.texture),
      tA: U(gather.textures[0]),
      tB: U(gather.textures[1]),
      tGlow: U(up[0].texture),
      uHalf: U(new T.Vector2()),
      uFull: U(1),
      uGlow: U(0.46),
      uExpose: U(1),
      uTime: U(0),
      uSat: U(1.05),
      uDusk: U(1),
      uSnap: U(0.1), // how far light and dark are pulled apart at the end
      uShade: U(new T.Vector3(0.97, 0.96, 1.06)),
      uLight: U(new T.Vector3(1.02, 1, 0.97)),
      uEdge: U(0.24),
      uWear: U(new T.Vector2(1, 0.2)),
    },
  )

  const lens = {
    quality: 2,
    look: {
      air: pPrint.uniforms.uAir,
      glow: pPrint.uniforms.uGlow,
      expose: pPrint.uniforms.uExpose,
      sat: pPrint.uniforms.uSat,
      edge: pPrint.uniforms.uEdge,
      wear: pPrint.uniforms.uWear,
      dusk: pPrint.uniforms.uDusk,
      snap: pPrint.uniforms.uSnap,
      shade: pPrint.uniforms.uShade,
      light: pPrint.uniforms.uLight,
      bright: pBright.uniforms.uFloor,
      dress: light.uPkDress, // finer cloth for guests, people/dress.mjs
    },
    targets: {main, copy, gather},
  }
  lens.look.air.value.set(0.008, 0.0028, 0.03, 0.0022)
  let W = 0,
    H = 0
  const size = new T.Vector2()
  function fit() {
    renderer.getDrawingBufferSize(size)
    if (size.x === W && size.y === H) return
    W = size.x
    H = size.y
    const w = Math.ceil(W / 2),
      h = Math.ceil(H / 2)
    main.setSize(W, H)
    copy.setSize(w, h)
    gather.setSize(w, h)
    soft.setSize(w, h)
    chain.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))))
    up.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))))
    view.uPx.value.set(1 / w, 1 / h)
    pPrint.uniforms.uHalf.value.set(1 / w, 1 / h)
  }
  const run = (m, target) => {
    tri.material = m
    renderer.setRenderTarget(target)
    renderer.render(scene, cam)
  }
  /** Let the graphics card prepare every material in the background. Resolves when the first frame can be drawn at once. */
  lens.warm = (world, camera) => {
    const was = renderer.getRenderTarget()
    if (lens.quality) {
      fit()
      renderer.setRenderTarget(main)
    } else renderer.setRenderTarget(null)
    light.uPkLens.value = lens.quality ? 1 : 0
    try {
      return renderer.compileAsync(world, camera)
    } finally {
      renderer.setRenderTarget(was)
    }
  }
  /** Draw a frame. paint() must call renderer.render(world,camera) once. */
  lens.draw = (paint, camera) => {
    light.uPkLens.value = lens.quality ? 1 : 0
    if (!lens.quality) {
      renderer.setRenderTarget(null)
      paint()
      return
    }
    fit()
    const reset = renderer.info.autoReset
    renderer.setRenderTarget(main)
    paint()
    renderer.info.autoReset = false
    view.uInv.value.copy(camera.projectionMatrixInverse)
    view.uProj.value.copy(camera.projectionMatrix)
    view.uTurn.value.setFromMatrix4(camera.matrixWorld)
    view.uEye.value.setFromMatrixPosition(camera.matrixWorld)
    run(pCopy, copy)
    const full = lens.quality > 1
    pPrint.uniforms.uFull.value = full ? 1 : 0
    if (full) {
      run(pGather, gather)
      const s = pSoft.uniforms
      s.tA.value = gather.textures[0]
      s.tB.value = gather.textures[1]
      s.uStep.value.set(view.uPx.value.x, 0)
      run(pSoft, soft)
      s.tA.value = soft.textures[0]
      s.tB.value = soft.textures[1]
      s.uStep.value.set(0, view.uPx.value.y)
      run(pSoft, gather)
    }
    pBright.uniforms.uPx.value.set(1 / copy.width, 1 / copy.height)
    run(pBright, chain[0])
    for (let i = 1; i < chain.length; i++) {
      pDown.uniforms.tMap.value = chain[i - 1].texture
      pDown.uniforms.uPx.value.set(1 / chain[i - 1].width, 1 / chain[i - 1].height)
      run(pDown, chain[i])
    }
    let last = chain.at(-1)
    for (let i = up.length - 1; i >= 0; i--) {
      pUp.uniforms.tMap.value = last.texture
      pUp.uniforms.tBase.value = chain[i].texture
      pUp.uniforms.uPx.value.set(0.5 / last.width, 0.5 / last.height)
      run(pUp, up[i])
      last = up[i]
    }
    run(pPrint, null)
    renderer.info.autoReset = reset
  }
  return lens
}
