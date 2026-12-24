// The front menu's picture: a morning over water, and pods of thick glass with a small world in each.
// One canvas, one renderer. Worlds are drawn into textures; the glass bends them at its edge.
import * as T from 'three'
import {buildScenes, studioLight} from './scenes.mjs'
import {skyAt} from './sky.mjs'

const REST = 3 // a pod nobody looks at is drawn anew every third frame
const FULL = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'
const PRINT = `vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 page(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}`
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+1.),f.x),f.y);}
float thread(float v){v=1.-abs(v*2.-1.);v*=v;v*=v;v*=v;return v*v;} // noise folded into thin bright lines, as light lies on water
float net(vec2 p,float t){ // light thrown by moving water
 float c=0.;for(int i=0;i<3;i++){float a=t*(.6+.17*float(i));p+=vec2(sin(p.y*1.7+a),cos(p.x*1.5-a*.9))*.62;c+=1./(.35+abs(sin(p.x+a)*cos(p.y-a*.6))*5.);p=p*1.32+1.7;}return c/7.;}`
const SKY = `precision highp float;varying vec2 vUv;uniform float uT,uBoot,uAspect,uLeave,uFoot;uniform vec3 uTop,uMid,uLow,uSea,uSun,uDeep;uniform vec4 uVeil;uniform vec2 uSunAt;
uniform vec4 uPool[8];uniform vec3 uPoolC[8]; // the light each pod throws on the water: where, how wide, how strong
${NOISE}
// An island of the park, far out: a hill, a round arch on it, a tower with a ball. x: glass, y: its lit edge.
vec2 isle(vec2 q){
 float hill=q.y-.034*exp(-q.x*q.x*60.)-.02*exp(-pow((q.x+.15)*11.,2.))-.004*vn(q*90.);
 float r=length((q-vec2(-.015,.022))*vec2(1.,1.12)),arch=max(min(abs(r-.092)-.0062,abs(r-.066)-.0032),.022-q.y);
 float posts=max(max(abs(fract(q.x*38.+.5)-.5)/38.-.0018,abs(r-.08)-.012),.03-q.y);
 float tower=max(abs(q.x-.03)-.0042-.02*smoothstep(.09,.0,q.y),abs(q.y-.075)-.075),cap=length((q-vec2(.03,.150))*vec2(1.,1.9))-.024,top=length(q-vec2(.03,.176))-.011;
 float d=min(min(hill,min(arch,posts)),min(tower,min(cap,top)));
 return vec2(smoothstep(.0018,-.0008,d),smoothstep(-.0055,0.,d)*step(d,.001));}
void main(){
 vec2 p=vec2((vUv.x-.5)*uAspect,vUv.y);
 float line=max(.385,uFoot+.14),side=uAspect*.5-.075;
 vec3 sky=mix(uLow,uMid,smoothstep(line-.03,line+.26,p.y));sky=mix(sky,uTop,smoothstep(line+.12,.94,p.y));
 vec2 s=p-uSunAt;float d=length(s);
 // the horizon is warmest at both ends, where nothing stands in front of it
 sky+=(uLow-sky)*.5*exp(-abs(p.y-line-.06)*8.)*smoothstep(.2,side,abs(p.x));
 sky+=uSun*(.34*exp(-d*4.2)+.42*smoothstep(.075,.066,d));
 // threads of light cross the sky; a veil hangs from each
 for(int i=0;i<4;i++){float f=float(i);
  float y=line+.13+.135*f+(mod(f,2.)*2.-1.)*p.x*(.07+.02*f)+.035*sin(p.x*(1.3+.3*f)+uT*(.05+.015*f)+f*1.9);
  float e=p.y-y;float sheet=smoothstep(-.2,0.,e)*step(e,0.),run=.45+.55*sin(p.x*1.7+f*2.4+uT*.11);
  sky+=vec3(.8,.9,1.)*sheet*sheet*.055+vec3(.86,.93,1.)*(exp(-abs(e)*480.)*.42+exp(-abs(e)*70.)*.09)*run;}
 // where clock and date hang, the sky keeps still enough to be read
 sky=mix(sky,uVeil.rgb,uVeil.a*smoothstep(.72,.86,p.y));
 vec3 c=sky,haze=mix(uLow,uMid,.55);
 // hills in the haze, and the park's islands at both ends
 float far=line+.012+.017*vn(vec2(p.x*5.+3.,1.))+.008*vn(vec2(p.x*17.,4.));
 c=mix(c,mix(haze,uSea,.22),smoothstep(.003,-.003,p.y-far)*.75);
 if(p.y>line-.002&&abs(p.x)>side-.26){vec2 q=vec2(p.x<0.?-p.x-side:p.x-side,p.y-line)*1.16;vec2 k=isle(q);
  c=mix(c,mix(uMid*vec3(.86,.56,.7),uSea,.16),k.x*.9);c=mix(c,mix(uLow,uSun,.5),k.y*smoothstep(-.03,.1,q.y)*.55);
  c+=uSun*.7*exp(-length((q-vec2(0.,.045))*vec2(1.,1.6))*26.);}
 // the sea takes the sky near the horizon and its own color further down
 if(p.y<line){float y=line-p.y,k=y/line,z=1./(y+.035);
  vec2 w=vec2(p.x*(5.+z*.55),z*5.2-uT*.35);float n1=vn(w+vec2(uT*.12,0.)),n2=vn(w*vec2(1.9,1.8)+vec2(-uT*.17,uT*.2));
  float swell=(n1+n2*.6-.8);
  vec3 up=mix(uLow,uMid,smoothstep(0.,.3,k+swell*.1));
  c=mix(up,uSea,smoothstep(-.12,.42,k+swell*.12)*.93);c=mix(c,uDeep,smoothstep(.3,.8,k));
  c+=swell*.055*(1.-k*.8)*mix(uMid,vec3(1.),.3);
  float glint=smoothstep(.62,.95,n1*.55+n2*.5);
  float flake=smoothstep(.45,.8,vn(vec2(p.x*(25.+z*.8),z*16.-uT*.6))*.65+n1*.35);
  float path=exp(-abs(p.x-uSunAt.x)*(7.-3.*k))*(1.-k);c+=uSun*path*(.12+.8*glint);
  // both ends of the horizon burn on the water
  c+=uLow*(glint+flake*.5)*.7*smoothstep(.35,side,abs(p.x))*exp(-k*4.);
  float words=smoothstep(uFoot+.03,uFoot-.02,p.y)*smoothstep(.2*uFoot,.42*uFoot,p.y); // quiet behind the lowest lines
  // what the pods throw on it: a sheen, broken into flakes by the ripples
  for(int i=0;i<8;i++){vec4 b=uPool[i];float dx=(p.x-b.x)/b.z,dy=(b.y-p.y);if(abs(dx)>2.4||dy<-.03)continue;
   float g=exp(-dx*dx*1.15)*smoothstep(-.03,.025,dy)*exp(-max(0.,dy)*11.)*b.w*(1.-words*.65);
   float core=exp(-dx*dx*5.);
   c=mix(c,uPoolC[i]*1.05+.04,min(.9,g*(.62+1.2*flake)));c+=mix(uPoolC[i],vec3(1.,.8,.72),.45)*g*core*(.14+flake*flake*1.5);}
  // the lines that light draws on shallow waves
  float zz=1./(y+.12);vec2 v=vec2(p.x*(3.+zz*.7),zz*6.-uT*.06);v+=.35*vec2(vn(v*1.7+uT*.1),vn(v*1.5-uT*.08));
  float lines=thread(vn(v*1.3))+.7*thread(vn(v*2.3+7.));
  c+=mix(uMid,vec3(.55,.9,1.),.55)*lines*.16*smoothstep(.1,.4,k)*(1.-words*.72);
  c+=uLow*smoothstep(.02,0.,y)*.12;}
 float under=smoothstep(uFoot+.02,uFoot-.03,p.y);
 // bubbles, thin as breath
 for(int i=0;i<12;i++){float f=float(i);float r=.008+.034*pow(h21(vec2(f,3.)),2.);
  float life=fract(uT*(.012+.012*h21(vec2(f,1.)))+h21(vec2(f,7.)));
  vec2 b=vec2((h21(vec2(f,2.))-.5)*uAspect*1.04+.03*sin(uT*.5+f),life*1.3-.15);b.x+=sign(b.x)*.12;
  vec2 n=(p-b)/r;float l=dot(n,n);if(l<1.){float rim=l*l*l;
   c+=((.5+.4*cos(atan(n.y,n.x)*2.+vec3(0.,2.,4.)+f))*rim*.42+vec3(.9,.97,1.)*rim*rim*.4+.04+vec3(1.)*smoothstep(.26,.1,length((n-vec2(-.42,.46))*mat2(.8,.6,-1.2,1.6)))*.8+vec3(1.)*smoothstep(.14,.04,length(n-vec2(.45,-.5)))*.45)*(1.-under*.35);}}
 // putting on the cuff: a drop falls into the dark and the morning opens from it
 if(uBoot<1.){vec2 o=vec2(0.,.52);float r=length(p-o);float k=uBoot*uBoot*(3.-2.*uBoot);float edge=k*1.9;
  float wave=sin((r-edge)*46.)*exp(-abs(r-edge)*9.);float open=smoothstep(edge+.02,edge-.05,r+.02*sin(atan(p.y-o.y,p.x-o.x)*5.+uT));
  vec3 dark=vec3(.015,.045,.09)+vec3(.0,.12,.16)*exp(-r*5.);c=mix(dark,c,open);c+=vec3(.6,.95,1.)*max(0.,wave)*.5*(1.-k);}
 c=mix(c,vec3(.94,.99,1.),uLeave);
 c+=(h21(gl_FragCoord.xy+fract(uT))-.5)/160.;
 gl_FragColor=vec4(c,1.);}`
const POD = `precision highp float;varying vec2 vUv;uniform sampler2D tIn;uniform vec2 uSize,uBox;uniform vec4 uR;uniform float uT,uU,uLit,uGo,uOpen,uDay,uRound;uniform vec2 uLook;uniform vec3 uTint,uTouch;
${PRINT}
${NOISE}
float sd(vec2 p,vec2 b,vec4 r){float k=p.x>0.?(p.y>0.?r.y:r.z):(p.y>0.?r.x:r.w);vec2 q=abs(p)-b+k;return min(max(q.x,q.y),0.)+length(max(q,0.))-k;}
float field(vec2 p){ // the sides swell and breathe a little
 float s=sin(uT*.9+uSize.x)*1.2*uU;vec2 b=uBox;float bow=.045*min(b.x,b.y);
 b.y-=bow*(p.x*p.x)/(b.x*b.x)-s*.4;b.x-=bow*(p.y*p.y)/(b.y*b.y)+s*.4;
 float box=sd(p,b,uR);if(uRound<.01)return box;
 // the small ones are blown rounder: a full oval without a flat side
 vec2 e=uBox+vec2(-s,s)*.4,q=abs(p)/e+1e-4,z=pow(q,vec2(2.1));float f=pow(z.x+z.y,1./2.1);
 vec2 gr=pow(q,vec2(1.1))/e*pow(f,-1.1);return mix(box,(f-1.)/length(gr),uRound);}
float arc(float a,float at,float w){return smoothstep(w,0.,abs(mod(a-at+3.1416,6.2832)-3.1416));}
float band(float v,float at,float w){v=(v-at)/w;return exp(-v*v);}
void main(){
 vec2 p=(vUv-.5)*uSize;float d=field(p),px=d/uU;
 vec2 e=vec2(1.,0.);vec2 n=normalize(vec2(field(p+e.xy)-field(p-e.xy),field(p+e.yx)-field(p-e.yx))+1e-5);
 vec2 g=p/uBox;float R=min(uBox.x,uBox.y),ang=atan(g.y,g.x);
 vec3 aqua=vec3(.16,.9,1.),mark=mix(aqua,vec3(0.,.5,.62),uDay);
 // around it: a breath of its color; around the chosen one, light
 float glow=exp(-px*.17)*.3*(1.-uDay*.5)+exp(-px*.05)*.05,shine=uLit*(exp(-px*.2)*.95+exp(-px*.055)*.42);
 vec4 halo=vec4(mix(mix(uTint,vec3(.8,.9,1.),.45),mark+.5*exp(-px*.5)*(1.-uDay),clamp(shine/(glow+shine+1e-4),0.,1.)),(1.-(1.-glow)*(1.-min(1.,shine)))*(1.-uGo)*smoothstep(58.,34.,px));
 if(px>1.){gl_FragColor=halo;return;}
 float thick=R*.3;
 float k=clamp(-d/thick,0.,1.),s=1.-k,lens=s*s*s*s*.75+s*s*s*s*s*s*s*s*.6,in1=-d/R; // lens: 1 at the edge, 0 inside; in1: how deep, in radii
 vec2 q=p-n*lens*thick*.62; // the edge looks inward, as a thick lens does
 // a finger sends a ring through the glass. uTouch: where, and how long ago
 vec2 away=p-uTouch.xy;float far=length(away),age=uTouch.z,run=age*(uBox.x+uBox.y)*1.5;
 float wave=age<1.?sin((far-run)*.13)*exp(-abs(far-run)*.05)*(1.-age):0.;q-=away/max(far,1.)*wave*15.;
 vec2 uv=q/(uBox*2.)*.95+.5+uLook*.022*(1.-lens); // the small world lies behind the glass, so it moves against the pointer
 vec3 c;float ca=.009*lens,soft=lens*2.4-.2;c.r=texture2D(tIn,uv+n*ca,soft).r;c.g=texture2D(tIn,uv,soft).g;c.b=texture2D(tIn,uv-n*ca,soft).b;
 vec3 far1=texture2D(tIn,uv,4.).rgb;c+=max(vec3(0.),far1-.8)*.3; // lamps bloom
 c=page(film(c*.67));c=mix(c,c*c*(3.-2.*c),.34);c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.1));
 // still wrapped: milk in the glass, which clears from the middle
 if(uOpen<.999){float turn=net(p/uU*.022+uTint.xy*4.,uT*.55);vec3 milk=mix(uTint,vec3(1.),.34+.3*p.y/uBox.y)+turn*turn*.3;
  float clear=smoothstep(0.,.3,uOpen*1.5-length(g)*.8-.18*sin(ang*3.+uTint.z*9.)*(1.-uOpen));
  c=mix(mix(c,milk,.8),c,clear);c+=uTint*clear*(1.-clear)*1.1*step(.01,uOpen);}
 vec3 iris=.5+.5*cos(ang*2.+vec3(.4,2.5,4.4)+g.x*1.5),pale=mix(mix(uTint,vec3(1.),.42),iris,.3); // a soap skin: its color turns with the edge
 // the wall of the bubble: a milky band, darker just inside it, so that the world looks deep
 c*=1.-.18*band(in1,.2,.12)*(.4+.6*smoothstep(-.6,.6,g.y));
 c=mix(c,pale,clamp(lens*.3,0.,.5));
 c+=vec3(1.)*max(0.,wave)*.22;
 // light pools at the bottom, and water plays in it
 float low=smoothstep(-.35,-1.,g.y);c+=mix(uTint,vec3(1.),.35)*low*(.05+.26*band(in1,.05,.09));
 if(g.y<-.4){float ny=net(p/uU*.03+vec2(0.,uT*.1),uT*.7);c+=vec3(1.)*ny*ny*.3*smoothstep(-.4,-1.,g.y);}
 // reflections: a long window at the upper left, a short one at the right, a warm one below
 // a broad sheen over the upper left, as on a blown ball
 c+=vec3(.75,.88,1.)*.13*smoothstep(.95,.35,length(g-vec2(-.34,.42)))*smoothstep(.12,.3,in1)*smoothstep(.2,.55,length(g-vec2(-.06,.1)));
 float h1=arc(ang,2.35,.95),h2=arc(ang,.72,.5),h3=arc(ang,-.72,.75),h4=arc(ang,-2.3,.6);
 c+=vec3(1.)*(h1*h1*.62*band(in1,.115,.036)+arc(ang,2.2,.3)*.5*band(in1,.2,.02)+h1*.13*smoothstep(.42,.1,in1)*smoothstep(.0,.1,in1)+arc(ang,.8,.16)*.6*band(in1,.15,.028));
 c+=mix(vec3(1.),pale,.3)*(h2*.7*band(in1,.085,.026)+h3*.55*band(in1,.075,.03)+h4*.42*band(in1,.08,.022));
 // and thin bright threads that follow the wall, broken where the skin folds
 float fold=vn(vec2(ang*3.2+uTint.x*20.,in1*7.));
 c+=mix(vec3(1.),iris,.35)*(band(in1,.165+.03*sin(ang*2.+uTint.y*9.),.011)*smoothstep(.35,.95,fold)*.3+band(in1,.05,.012)*(.25+.5*smoothstep(.35,.75,vn(vec2(ang*2.3+4.,1.)))));
 vec2 dot1=vec2(.06*sin(uTint.x*31.),.07*sin(uTint.z*47.));
 c+=vec3(1.)*(smoothstep(.055,.015,length((g-vec2(-.6,.5)-dot1)*mat2(.75,.66,-1.5,1.7)))*.7+smoothstep(.028,.006,length(g-vec2(.68,.38)-dot1.yx*1.6))*.55);
 // two edges, as every bubble has
 float rim=smoothstep(2.4,.8,abs(px+1.7)),rim2=smoothstep(1.5,.2,abs(px+R/uU*.055+3.5));
 vec3 edge=mix(mix(pale,vec3(1.),.72),iris*1.15,.2);
 c=mix(c,edge,rim*.62);c=mix(c,vec3(1.),smoothstep(1.35,.35,abs(px+1.5))*(.55+.45*max(h1,h3))*(1.-uDay*.4));c=mix(c,edge,rim2*(.1+.34*max(h1,max(h2,h3))));
 // chosen: the wall itself is lit
 c=mix(c,mark,clamp(uLit*exp(px*.1)*.72,0.,1.));c=mix(c,mix(vec3(.88,1.,1.),mark,uDay*.5),uLit*(smoothstep(2.9,.7,abs(px+2.4))+.55*rim2));
 c=mix(c,mix(mix(uTint*.5,vec3(.1,.16,.36),.4),mark*.7,uLit),smoothstep(1.3,0.,abs(px))*.4*uDay);
 float a=smoothstep(1.,-.5,px);
 a+=(1.-a)*halo.a*step(-.6,px);gl_FragColor=vec4(px>-.6?mix(halo.rgb,c,smoothstep(1.,-.5,px)):c,a*(1.-smoothstep(.75,1.,uGo)));}`

const AQUA = new T.Vector3(0.12, 0.85, 1)
const raw = h => new T.Vector3(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255))
export function createHomeGlass(canvas, {hour = 9} = {}) {
  const renderer = new T.WebGLRenderer({canvas, antialias: false, alpha: false, powerPreference: 'high-performance'})
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.toneMapping = T.NoToneMapping
  const env = studioLight(renderer),
    world = buildScenes(env.texture),
    flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    quad = new T.PlaneGeometry(2, 2),
    u = {uT: {value: 0}, uBoot: {value: 1}, uLeave: {value: 0}, uAspect: {value: 1.78}, uFoot: {value: 0.17}, uSunAt: {value: new T.Vector2()}}
  for (const k of ['uTop', 'uMid', 'uLow', 'uSea', 'uSun', 'uDeep']) u[k] = {value: new T.Vector3()}
  u.uVeil = {value: new T.Vector4()}
  u.uPool = {value: Array.from({length: 8}, () => new T.Vector4(0, 0, 1, 0))}
  u.uPoolC = {value: Array.from({length: 8}, () => new T.Vector3())}
  const uDay = {value: 0}
  const sky = new T.Mesh(
      quad,
      new T.ShaderMaterial({uniforms: u, vertexShader: FULL, fragmentShader: SKY, depthTest: false, depthWrite: false}),
    ),
    back = new T.Scene().add(sky),
    front = new T.Scene(),
    pods = new Map()
  sky.frustumCulled = false
  const paint = h => {
    const s = skyAt(h)
    for (const k of ['top', 'mid', 'low', 'sea', 'sun', 'deep']) u['u' + k[0].toUpperCase() + k.slice(1)].value.set(...s[k])
    u.uVeil.value.set(...s.veil)
    uDay.value = s.day
    const day = Math.min(1, Math.max(0, (h - 5.5) / 14.5)),
      out = h < 5.5 || h > 20
    u.uSunAt.value.set(out ? 0.62 : -0.75 + day * 1.5, out ? 0.8 : 0.3 + Math.sin(day * Math.PI) * 0.56)
  }
  paint(hour)
  let W = 1,
    H = 1,
    ratio = 1,
    n = 0
  const me = {
    hour: paint,
    /** How much of the height, from below, holds words: there the water is deep. */
    foot(part) {
      u.uFoot.value = part
    },
    size(w, h, r = Math.min(devicePixelRatio || 1, 1.5)) {
      W = w
      H = h
      ratio = r
      renderer.setPixelRatio(r)
      renderer.setSize(w, h, false)
      u.uAspect.value = w / h
      for (const p of pods.values()) p.key = ''
    },
    /**
     * Where a pod is now: its middle and size in pixels of the page. rest: its size when nothing happens. radii: from the top left, clockwise.
     * open: 0 still wrapped, 1 clear. look: where the pointer is, -1 to 1 each way. unit: a pixel of the drawing. pool: the height on the page where its light meets the water. touch: [x, y, seconds] of the last press, from the middle.
     */
    place(id, {x, y, w, h, rest, radii, lit = 0, go = 0, open = 1, look = [0, 0], unit = 1, pool, touch = [0, 0, 9], tint, lamp = tint, round = 0}) {
      let p = pods.get(id)
      if (!p) {
        const mat = new T.ShaderMaterial({
          uniforms: {
            tIn: {value: null},
            uSize: {value: new T.Vector2()},
            uBox: {value: new T.Vector2()},
            uR: {value: new T.Vector4()},
            uT: u.uT,
            uU: {value: 1},
            uDay,
            uLit: {value: 0},
            uOpen: {value: 1},
            uLook: {value: new T.Vector2()},
            uTouch: {value: new T.Vector3(0, 0, 9)},
            uGo: {value: 0},
            uRound: {value: 0},
            uTint: {value: new T.Vector3()},
          },
          vertexShader: 'varying vec2 vUv;uniform vec4 uAt;void main(){vUv=uv;gl_Position=vec4(uAt.xy+position.xy*uAt.zw,0.,1.);}',
          fragmentShader: POD,
          transparent: true,
          depthTest: false,
          depthWrite: false,
        })
        mat.uniforms.uAt = {value: new T.Vector4()}
        p = {mesh: new T.Mesh(quad, mat), u: mat.uniforms, target: null, key: '', new: true}
        p.mesh.frustumCulled = false
        p.mesh.renderOrder = pods.size
        p.order = pods.size
        front.add(p.mesh)
        pods.set(id, p)
      }
      const pad = 60 * unit,
        U = p.u
      U.uAt.value.set((x / W) * 2 - 1, 1 - (y / H) * 2, (w + pad * 2) / W, (h + pad * 2) / H)
      U.uSize.value.set(w + pad * 2, h + pad * 2)
      U.uU.value = unit
      U.uBox.value.set(w / 2, h / 2)
      U.uR.value.set(...radii)
      U.uLit.value = lit
      U.uOpen.value = open
      U.uLook.value.set(...look)
      U.uTouch.value.set(...touch)
      U.uGo.value = go
      U.uRound.value = round * (1 - Math.min(1, go * 3))
      U.uTint.value.copy(raw(tint))
      p.mesh.visible = w > 4
      p.mesh.renderOrder = go > 0 ? 99 : p.order
      p.lit = lit
      // Its light on the water, under its name.
      const light = u.uPool.value[p.order]
      if (light) {
        light.set((x - W / 2) / H, 1 - pool / H, (w * 0.36) / H, (go ? 0 : 0.85 + 0.3 * lit) * Math.min(1, w / rest[0]))
        const pure = u.uPoolC.value[p.order].copy(raw(lamp))
        pure.lerp(pure.clone().multiply(pure), 0.45).lerp(AQUA, lit * 0.8)
      }
      if (!go) {
        // The texture keeps the size of the pod at rest while the pod swells and shrinks.
        const fine = ratio > 1.2 ? 1.25 : 1.6 // on a coarse screen the edges need more
        p.want = [Math.max(8, Math.round(rest[0] * ratio * fine)), Math.max(8, Math.round(rest[1] * ratio * fine))]
      }
    },
    draw(t, boot, leave) {
      n++
      u.uT.value = t
      u.uBoot.value = boot
      u.uLeave.value = leave
      let i = 0
      for (const [id, p] of pods) {
        const s = world.scenes[id]
        i++
        if (!s || !p.mesh.visible) continue
        const key = p.want.join()
        if (key !== p.key && (!p.target || n % 6 === i % 6)) {
          p.key = key
          p.target?.dispose()
          p.target = new T.WebGLRenderTarget(...p.want, {
            type: T.HalfFloatType,
            samples: 4,
            generateMipmaps: true, // the blurred copies are the glow of lamps and the softness of thick glass
            minFilter: T.LinearMipmapLinearFilter,
          })
          p.u.tIn.value = p.target.texture
          p.new = true
        }
        if (!p.new && p.lit < 0.05 && n % REST !== i % REST) continue
        p.new = false
        s.step(t + i * 3.1, p.lit)
        s.cam.aspect = p.want[0] / p.want[1]
        s.cam.updateProjectionMatrix()
        renderer.setRenderTarget(p.target)
        renderer.render(s.scene, s.cam)
      }
      renderer.setRenderTarget(null)
      renderer.autoClear = false
      renderer.render(back, flat)
      renderer.render(front, flat)
      renderer.autoClear = true
    },
    free() {
      for (const p of pods.values()) {
        p.target?.dispose()
        p.mesh.material.dispose()
      }
      world.free()
      env.dispose()
      quad.dispose()
      sky.material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
  return me
}
