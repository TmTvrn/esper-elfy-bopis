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
float net(vec2 p,float t){ // light thrown by moving water
 float c=0.;for(int i=0;i<3;i++){float a=t*(.6+.17*float(i));p+=vec2(sin(p.y*1.7+a),cos(p.x*1.5-a*.9))*.62;c+=1./(.35+abs(sin(p.x+a)*cos(p.y-a*.6))*5.);p=p*1.32+1.7;}return c/7.;}`
const SKY = `precision highp float;varying vec2 vUv;uniform float uT,uBoot,uAspect,uLeave,uFoot;uniform vec3 uTop,uMid,uLow,uSea,uSun,uDeep;uniform vec4 uVeil;uniform vec2 uSunAt;
${NOISE}
void main(){
 vec2 p=vec2((vUv.x-.5)*uAspect,vUv.y);
 float line=max(.27,uFoot+.1)+.006*sin(p.x*2.+1.);
 vec3 sky=mix(uLow,uMid,smoothstep(line,.62,p.y));sky=mix(sky,uTop,smoothstep(.5,1.05,p.y));
 vec2 s=p-uSunAt;float d=length(s);
 sky+=uSun*(.55*exp(-d*3.6)+.5*smoothstep(.105,.085,d));
 // ribbons of light: slow sheets, each with one bright edge
 for(int i=0;i<4;i++){float f=float(i);
  float y=.52+.1*f+.09*sin(p.x*(1.1+.25*f)+uT*(.07+.02*f)+f*1.9)+.03*sin(p.x*3.1-uT*.1+f);
  float e=p.y-y;float sheet=smoothstep(-.17-.03*f,0.,e)*step(e,0.);
  sky+=vec3(1.)*sheet*sheet*.13+vec3(1.)*exp(-abs(e)*(260.-30.*f))*.32;}
 // where clock and date hang, the sky keeps still enough to be read
 sky=mix(sky,uVeil.rgb,uVeil.a*smoothstep(.66,.8,p.y));
 // far hills, and the park on the highest
 float hill=line+.045*exp(-pow((p.x+.52)*3.2,2.))+.028*exp(-pow((p.x-.55)*2.3,2.))+.012*sin(p.x*5.);
 float steps=line+.03*smoothstep(.27,.2,abs(p.x+.52))+.034*floor(clamp((.27-abs(p.x+.52))*14.,0.,3.));
 steps=abs(p.x+.52)<.27?steps:0.;
 vec3 far=mix(uMid,uSea,.42);
 vec3 c=sky;c=mix(c,far,smoothstep(.0015,-.0015,p.y-hill));c=mix(c,far*.93,smoothstep(.0015,-.0015,p.y-steps)*step(line,p.y));
 // the sea takes the sky, and plays with it
 if(p.y<line){float k=(line-p.y)/line;vec2 q=vec2(p.x/(k*.9+.12),1./(k*.55+.07));
  float rip=sin(q.y*5.+uT*.8+sin(q.x*2.))*.012*k;
  vec3 up=mix(uLow,uMid,smoothstep(0.,.8,k+rip*4.));
  c=mix(up,uSea,smoothstep(-.05,1.,k)*.86);
  float n=net(vec2(q.x*1.6,q.y*1.1),uT*.5);c+=(vec3(.75,.95,1.)*n*n*.5)*smoothstep(0.,.3,k)*(.45+.55*uSun.g);
  float path=exp(-abs(p.x-uSunAt.x+rip*3.)*(9.-5.*k));c+=uSun*path*(.2+.5*pow(.5+.5*sin(q.y*21.+sin(q.x*6.+uT)*2.-uT*2.),6.))*(1.-k*.7);
  c+=vec3(1.)*smoothstep(.012,0.,k)*.35;}
 // under the lowest lines the water is deep, dark and calm
 // It sinks away from the light without an edge: first the color of the sea closes over the bright water, then the dark.
 float sink=clamp((line-.02-p.y+.008*sin(p.x*5.+uT*.25))/(line-.02-uFoot),0.,1.),deep=smoothstep(.12,1.,sink);
 c=mix(c,mix(uSea,uDeep,.35),smoothstep(0.,.8,sink)*.7);c=mix(c,uDeep,deep*.94);
 // bubbles, thin as breath
 for(int i=0;i<12;i++){float f=float(i);float r=.012+.05*h21(vec2(f,3.));
  float life=fract(uT*(.012+.012*h21(vec2(f,1.)))+h21(vec2(f,7.)));
  vec2 b=vec2((h21(vec2(f,2.))-.5)*uAspect*1.1+.03*sin(uT*.5+f),life*1.3-.15);
  float l=length(p-b)/r;if(l<1.){vec2 n=(p-b)/r;float rim=pow(l,5.);
   c+=(vec3(.9,.97,1.)*rim*.34+vec3(1.)*smoothstep(.2,.0,length(n-vec2(-.42,.46)))*.75+vec3(1.)*smoothstep(.12,0.,length(n-vec2(.45,-.5)))*.35)*(1.-deep*.85);}}
 // putting on the cuff: a drop falls into the dark and the morning opens from it
 if(uBoot<1.){vec2 o=vec2(0.,.52);float r=length(p-o);float k=uBoot*uBoot*(3.-2.*uBoot);float edge=k*1.9;
  float wave=sin((r-edge)*46.)*exp(-abs(r-edge)*9.);float open=smoothstep(edge+.02,edge-.05,r+.02*sin(atan(p.y-o.y,p.x-o.x)*5.+uT));
  vec3 dark=vec3(.015,.045,.09)+vec3(.0,.12,.16)*exp(-r*5.);c=mix(dark,c,open);c+=vec3(.6,.95,1.)*max(0.,wave)*.5*(1.-k);}
 c=mix(c,vec3(.94,.99,1.),uLeave);
 c+=(h21(gl_FragCoord.xy+fract(uT))-.5)/160.;
 gl_FragColor=vec4(c,1.);}`
const POD = `precision highp float;varying vec2 vUv;uniform sampler2D tIn;uniform vec2 uSize,uBox;uniform vec4 uR;uniform float uT,uLit,uGo,uOpen;uniform vec2 uLook;uniform vec3 uTint,uTouch;
${PRINT}
${NOISE}
float sd(vec2 p,vec2 b,vec4 r){float k=p.x>0.?(p.y>0.?r.y:r.z):(p.y>0.?r.x:r.w);vec2 q=abs(p)-b+k;return min(max(q.x,q.y),0.)+length(max(q,0.))-k;}
float field(vec2 p){ // the sides swell and breathe a little
 float s=sin(uT*.9+uSize.x)*1.2;vec2 b=uBox;float bow=3.5;
 b.y-=bow*(p.x*p.x)/(b.x*b.x)-s*.4;b.x-=bow*(p.y*p.y)/(b.y*b.y)+s*.4;return sd(p,b,uR);}
void main(){
 vec2 p=(vUv-.5)*uSize;float d=field(p);
 vec2 e=vec2(1.,0.);vec2 n=normalize(vec2(field(p+e.xy)-field(p-e.xy),field(p+e.yx)-field(p-e.yx))+1e-5);
 float shade=(1.-smoothstep(-6.,26.,field(p+vec2(0.,9.))))*.34*(1.-uGo);
 if(d>1.){float halo=uLit*exp(-d*.12)*.55;gl_FragColor=vec4(mix(vec3(.02,.12,.22),uTint*1.15,halo/(halo+shade+1e-4)),clamp(max(shade,halo),0.,1.)*(1.-uGo));return;}
 float thick=min(26.,min(uBox.x,uBox.y)*.24);
 float k=clamp(-d/thick,0.,1.);float lens=pow(1.-k,2.6); // 1 at the edge, 0 inside
 vec2 q=p-n*lens*thick*1.25; // the edge looks inward, as a thick lens does
 // a finger sends a ring through the glass. uTouch: where, and how long ago
 vec2 away=p-uTouch.xy;float far=length(away),age=uTouch.z,run=age*(uBox.x+uBox.y)*1.5;
 float wave=age<1.?sin((far-run)*.13)*exp(-abs(far-run)*.05)*(1.-age):0.;q-=away/max(far,1.)*wave*15.;
 vec2 uv=q/(uBox*2.)*.95+.5+uLook*.022*(1.-lens); // the small world lies behind the glass, so it moves against the pointer
 vec3 c;float ca=.006*lens;c.r=texture2D(tIn,uv+n*ca).r;c.g=texture2D(tIn,uv).g;c.b=texture2D(tIn,uv-n*ca).b;
 c=page(film(c*.6));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);
 float up=n.y*.6-n.x*.5; // light from the upper left
 // still wrapped: milk in the glass, which clears from the middle
 if(uOpen<.999){float turn=net(p*.022+uTint.xy*4.,uT*.55);vec3 milk=mix(uTint,vec3(1.),.34+.3*p.y/uBox.y)+turn*turn*.3;
  float clear=smoothstep(0.,.3,uOpen*1.5-length(p/uBox)*.8-.18*sin(atan(p.y,p.x)*3.+uTint.z*9.)*(1.-uOpen));
  c=mix(mix(c,milk,.8),c,clear);c+=uTint*clear*(1.-clear)*1.1*step(.01,uOpen);}
 c=mix(c,uTint,.25*lens);c+=vec3(1.)*max(0.,wave)*.22;
 c+=vec3(1.)*lens*max(0.,up)*.55;c-=vec3(.25,.16,.08)*lens*max(0.,-up)*.5;
 float floorLight=smoothstep(.25,-1.,p.y/uBox.y)*(1.-k*.55);c+=uTint*floorLight*.2;
 float ny=net(p*.03+vec2(0.,uT*.1),uT*.7);c+=vec3(1.)*ny*ny*.35*smoothstep(-.45,-1.,p.y/uBox.y);
 // the window in the glass
 vec2 g=p/uBox;float top=smoothstep(.0,.05,-d/uBox.y-.02);float cut=g.y-(.62-.18*sin((g.x+1.)*1.35));
 c=mix(c,vec3(1.),top*smoothstep(0.,.02,cut)*(.1+.3*smoothstep(.45,1.,g.y))*smoothstep(1.02,.7,g.x));
 float rim=smoothstep(3.2,.4,abs(d+2.));c=mix(c,vec3(1.),rim*(.38+.5*max(0.,up)+.2*uLit));
 c=mix(c,uTint*.42+vec3(0.,.04,.1),smoothstep(1.6,0.,abs(d))*.55*(1.-uLit*.6));
 float a=smoothstep(1.,-.5,d);
 gl_FragColor=vec4(c,a*(1.-smoothstep(.75,1.,uGo)));}`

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
     * open: 0 still wrapped, 1 clear. look: where the pointer is, -1 to 1 each way. touch: [x, y, seconds] of the last press, from the middle.
     */
    place(id, {x, y, w, h, rest, radii, lit = 0, go = 0, open = 1, look = [0, 0], touch = [0, 0, 9], tint}) {
      let p = pods.get(id)
      if (!p) {
        const mat = new T.ShaderMaterial({
          uniforms: {
            tIn: {value: null},
            uSize: {value: new T.Vector2()},
            uBox: {value: new T.Vector2()},
            uR: {value: new T.Vector4()},
            uT: u.uT,
            uLit: {value: 0},
            uOpen: {value: 1},
            uLook: {value: new T.Vector2()},
            uTouch: {value: new T.Vector3(0, 0, 9)},
            uGo: {value: 0},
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
      const pad = 44,
        U = p.u
      U.uAt.value.set((x / W) * 2 - 1, 1 - (y / H) * 2, (w + pad * 2) / W, (h + pad * 2) / H)
      U.uSize.value.set(w + pad * 2, h + pad * 2)
      U.uBox.value.set(w / 2, h / 2)
      U.uR.value.set(...radii)
      U.uLit.value = lit
      U.uOpen.value = open
      U.uLook.value.set(...look)
      U.uTouch.value.set(...touch)
      U.uGo.value = go
      U.uTint.value.copy(raw(tint))
      p.mesh.visible = w > 4
      p.mesh.renderOrder = go > 0 ? 99 : p.order
      p.lit = lit
      if (!go) {
        // The texture keeps the size of the pod at rest while the pod swells and shrinks.
        p.want = [Math.max(8, Math.round(rest[0] * ratio)), Math.max(8, Math.round(rest[1] * ratio))]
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
          p.target = new T.WebGLRenderTarget(...p.want, {type: T.HalfFloatType, samples: 4})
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
