// Dusk is a lighting comparison, applied only to the offline landscape.
// No screen-space bloom, shadow maps or extra render passes.
import {T,V} from './facets.mjs'
import {position} from './flight.mjs'

function finish(material,key,uniforms,source){
  material.customProgramCacheKey=()=>key
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec4 global=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        global=instanceMatrix*global;
      #endif
      site=(modelMatrix*global).xyz;
    `)
    shader.fragmentShader=`
      varying vec3 site;
      uniform float night,lit;
      uniform float now;
      uniform vec3 boats[5];
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 faceN=normalize(cross(dFdx(site),dFdy(site)));
      vec3 viewDir=normalize(cameraPosition-site);
      float rim=pow(1.-min(1.,abs(dot(faceN,viewDir))),2.);
      `+source+'\n#include <opaque_fragment>')
  }
}

const enamel=`
  vec3 light=normalize(vec3(-.51,.69,.52));
  float gloss=pow(max(0.,dot(reflect(-viewDir,faceN),light)),21.);
  float high=pow(abs(dot(faceN,light)),3.);
  float cyan=max(0.,outgoingLight.b-outgoingLight.r);
  float pink=smoothstep(.02,.34,outgoingLight.r-outgoingLight.g);
  vec3 glow=mix(vec3(1.,.66,.29),vec3(.19,.75,1.),cyan);
  glow=mix(glow,vec3(1.,.17,.38),pink);
  float ink=smoothstep(.01,.14,max(outgoingLight.r,outgoingLight.b));
  outgoingLight*=.76+high*.38+.29*abs(faceN.y);
  outgoingLight+=glow*ink*(.12*high+.44*rim+.89*gloss);
  outgoingLight+=vec3(.062,.21,.32)*cyan*rim;
`
const glass=`
  vec3 reflected=reflect(-viewDir,faceN);
  float glint=pow(max(0.,dot(reflected,normalize(vec3(-.4,.75,.16)))),24.);
  outgoingLight=mix(vec3(.57,.73,1.),vec3(1.,.64,.39),smoothstep(.31,.7,reflected.y));
  float sunline=pow(max(0.,1.-abs(.62-reflected.y)*2.),7.);
  outgoingLight+=vec3(.78,.81,.98)*(glint+.32*sunline);
  diffuseColor.a=clamp(.033+.74*rim+glint*.56+.16*sunline,.03,.84);
`
const frontage=`
  float local=1.-smoothstep(2.,8.,abs(site.z+1.2));
  float high=smoothstep(15.8,16.9,site.y)*(1.-smoothstep(20.,24.,site.y));
  vec2 pane=vec2(abs(mod(site.x+2.2,4.4)-2.2),mod(site.y,5.4));
  float show=exp(-.32*pane.x*pane.x-.19*pow(abs(pane.y-2.27),2.));
  float stage=smoothstep(.44,3.6,site.z)*smoothstep(.6,1.21,pane.y);
  float face=smoothstep(.25,.76,abs(faceN.z));
  float hot=.17+.94*smoothstep(.06,.85,max(diffuseColor.r,diffuseColor.g));
  float trim=smoothstep(.12,.58,diffuseColor.r)*smoothstep(.01,.25,diffuseColor.g);
  float rhythm=pow(.5+.5*cos(6.283185*site.x),2.)*
    exp(-3.6*abs(mod(site.y+.99,5.4)-.86));
  float letter=smoothstep(15.97,16.65,site.y)*(1.-smoothstep(21.88,22.54,site.y))*
    (1.-smoothstep(11.,12.8,abs(site.x)))*smoothstep(1.5,2.29,-site.z);
  vec3 wash=vec3(.4,.108,.045)*rhythm*.68+vec3(.172,.035,.013)*rim;
  vec3 litPaint=diffuseColor.rgb*(.37+high*hot*.46+.37*trim+.25*rim);
  litPaint+=wash*hot+vec3(.03,.006,.025)*face;
  litPaint+=vec3(.14,.029,.012)*show*hot;
  litPaint+=vec3(.12,.078,.043)*trim;
  vec3 candy=pow(max(vec3(.001),diffuseColor.rgb),vec3(1.32));
  litPaint=mix(litPaint,candy*(.68+.41*face)+vec3(.015,.008,.014)+
    vec3(.21,.14,.06)*rim+vec3(.105,.041,.011)*smoothstep(20.,22.,site.y),letter);
  litPaint+=vec3(.065,.024,.037)*show;
  vec3 shop=vec3(.042,.01,.046)+vec3(1.21,.35,.114)*show+vec3(.066,.013,.119)*(1.-show);
  shop+=vec3(.135,.02,.051)*smoothstep(1.5,2.95,pane.y);
  float door=(1.-smoothstep(1.9,2.21,abs(site.x)))*(1.-smoothstep(2.64,3.71,site.y));
  shop+=door*(vec3(.22,.151,.073)+vec3(.67,.42,.129)*exp(-.4*site.x*site.x));
  vec3 result=mix(litPaint,shop,stage*.96);
  float f=local*smoothstep(.12,.71,site.y)*(1.-smoothstep(24.,28.,site.y));
  outgoingLight=mix(outgoingLight,result,lit*f*(.63+.37*night));
  float floorMask=(1.-smoothstep(.055,.105,abs(site.y)))*smoothstep(-31.,-23.,site.z);
  float rose=exp(-.093*site.x*site.x-.0023*site.z*site.z);
  float pool=exp(-.082*pow(abs(abs(site.x)-2.85),2.)-.012*pow(abs(site.z+4.),2.));
  float wet=pow(.5+.5*cos(2.4*site.x+.17*sin(21.*site.z)),2.);
  outgoingLight+=floorMask*lit*(.36+night*.64)*(vec3(.252,.102,.035)*pool+
    vec3(.233,.057,.093)*rose+vec3(.192,.103,.092)*trim+wet*rose*vec3(.26,.105,.027));
`
const rock=`
  vec3 paint=outgoingLight;
  float purple=1.-smoothstep(.024,.086,paint.g);
  vec3 dark=vec3(.014,.006,.042)+paint*vec3(.401,.482,.586);
  float glow=pow(abs(dot(faceN,normalize(vec3(.12,.66,.41)))),5.);
  paint+=vec3(.186,.052,.066)*rim+vec3(.16,.089,.027)*glow;
  outgoingLight=mix(paint,dark,purple);
`
const valley=`
  vec3 hue=mix(outgoingLight*.86,outgoingLight.brg*.13+vec3(.012,.006,.047),.18);
  hue.b+=.041+.36*hue.g;
  hue.g*=.88;
  float dist=length(cameraPosition-site);
  float mist=smoothstep(32.,138.,dist);
  vec3 haze=mix(vec3(.074,.067,.214),vec3(.35,.14,.32),smoothstep(42.,102.,site.y));
  hue=mix(hue,haze,.62*mist);
  float r=length((site-vec3(34.,-1.,-57.))*vec3(1.,1.4,.82));
  float shoal=exp(-.0038*r*r);
  hue+=vec3(.012,.089,.136)*shoal;
  hue+=vec3(.18,.065,.095)*rim*abs(faceN.y)*(.72+mist*.4);
  outgoingLight=mix(outgoingLight,hue,night);
`
const water=`
  vec2 flow=site.xz;
  float ripple=sin(flow.y*3.7+sin(flow.x*2.+now*1.3)+now*2.1);
  float band=sin(flow.y*8.43+flow.x*1.43+1.3*ripple+now*1.8);
  vec3 flash=vec3(0.);
  for(int i=0;i<5;i++){
    vec3 d=site-boats[i];
    float len=length(d.xz);
    float echo=pow(.5+.5*sin(len*5.-now*3.1+ripple*.41),5.);
    flash+=vec3(1.,.32,.24)*exp(-.092*len*len-.21*abs(d.y))*(.43+echo+band*.28);
  }
  outgoingLight=mix(outgoingLight,vec3(.013,.15,.32)+.49*outgoingLight,night);
  outgoingLight+=flash+vec3(.056,.29,.37)*pow(.5+.5*band,9.)*(.5+.5*ripple);
`
// One additive batch of warm windows and pink light below the keel.
function windows(fleet,uniforms){
  const geometry=new T.InstancedBufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
  geometry.setIndex([0,1,2,0,2,3])
  const glows=new T.InstancedBufferAttribute(new Float32Array(25*4),4)
  geometry.setAttribute('lamp',glows)
  geometry.instanceCount=25
  const mat=new T.ShaderMaterial({
    blending:T.AdditiveBlending,depthWrite:false,transparent:true,uniforms,
    vertexShader:`
      attribute vec4 lamp;
      varying vec2 uvLamp;
      varying float kind;
      void main(){
        vec4 p=modelViewMatrix*vec4(lamp.xyz,1.);
        p.xy+=position.xy*lamp.w;
        p.z+=.05;
        gl_Position=projectionMatrix*p;
        uvLamp=position.xy;
        kind=step(1.,lamp.w);
      }`,
    fragmentShader:`
      varying vec2 uvLamp;
      varying float kind;
      uniform float night;
      void main(){
        float d=length(uvLamp);
        float glow=pow(max(0.,1.-d),2.4);
        vec3 tint=mix(vec3(1.,.59,.19),vec3(.97,.2,.572),kind);
        gl_FragColor=vec4(tint,glow*(.65-.225*kind)*(.63+.37*night));
      }`
  })
  const mesh=new T.Mesh(geometry,mat)
  mesh.frustumCulled=false
  mesh.name='Petal glow'
  mesh.renderOrder=5
  fleet.add(mesh)
  const up=V(0,1,0),p=V()
  return t=>{
    let j=0
    for(let i=0;i<5;i++){
      const {point,yaw}=position(t,i)
      uniforms.boats.value[i].copy(point)
      for(const s of [-1,1])for(const z of [-.363,.363]){
        p.set(s*1.13,-1.104,z).applyAxisAngle(up,yaw).add(point)
        glows.setXYZW(j++,p.x,p.y,p.z,.9)
      }
      glows.setXYZW(j++,point.x,point.y-1.83,point.z,2.6)
    }
    glows.needsUpdate=true
  }
}

function marquee(garden,uniforms){
  const bulbs=[]
  for(const y of [5.24,10.64,15.99,18.36])for(let x=-27;x<=27;x++)
    bulbs.push(x,y,-1.28,.58)
  for(const y of [16.33,22.35])for(let i=-19;i<=19;i++)bulbs.push(i*.59,y,-1.71,.84)
  for(const x of [-3.6,3.4])bulbs.push(x,4.16,-8.16,2)
  for(const x of [-28.65,28.65])bulbs.push(x,19.86,-2.04,4.3)
  for(const h of [0,1,2])for(let i=h===2?-4:-3;i<=[1,0,4][h];i++){
    const x=i*4.4
    bulbs.push(x,5.4*h+2.08,-.32,3.96)
    if(i||h)bulbs.push(x,5.4*h+3.99,-.55,.86)
  }
  for(let j=-9;j<=9;j++)bulbs.push(j*.376,3.68,-3.89,.83)
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
  g.setIndex([0,1,2,0,2,3])
  g.setAttribute('point',new T.InstancedBufferAttribute(new Float32Array(bulbs),4))
  g.instanceCount=bulbs.length/4
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,
    vertexShader:`
      attribute vec4 point;
      varying vec2 delta;
      varying float intensity;
      void main(){
        vec4 p=modelViewMatrix*vec4(point.xyz,1.);
        delta=position.xy;
        intensity=point.w>3.?.42:1.;
        p.xy+=point.w*position.xy;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform float night;
      varying float intensity;
      varying vec2 delta;
      void main(){
        float r=length(delta);
        gl_FragColor=vec4(1.,.494,.158,intensity*(.281+.44*night)*pow(max(0.,1.-r),3.));
      }`
  })
  const m=new T.Mesh(g,mat)
  m.name='Window glow'
  m.frustumCulled=false
  m.renderOrder=4
  garden.add(m)
}

export function weather(scene,flight){
  const uniforms={now:{value:0},night:{value:1},lit:{value:1},boats:{value:Array.from({length:5},()=>V())}}
  const garden=scene.getObjectByName('Garden front')
  garden.traverse(m=>{
    if(m.isMesh)finish(m.material,m.name,uniforms,m.name==='Hanging gardens'?rock:enamel)
  })
  marquee(garden,uniforms)
  scene.getObjectByName('Luna forecourt').traverse(m=>{
    if(!m.isMesh||m.material.map||m.material.isShaderMaterial)return
    finish(m.material,'frontage',uniforms,frontage)
  })
  flight.traverse(m=>{
    if(m.name==='Glass bubbles')finish(m.material,'bubble',uniforms,glass)
    if(m.name==='Petal hulls'||m.name==='Three broken crescents')finish(m.material,'enamel',uniforms,enamel)
  })
  const landscape=scene.getObjectByName('Surroundings')
  landscape.traverse(o=>{
    if(!o.isMesh||o.material.isShaderMaterial)return
    const wet=o.name==='Stream'
    finish(o.material,wet?'stream':'terrain',uniforms,wet?water:valley)
  })
  const glow=windows(flight,uniforms)
  return (t,dusk)=>{
    // All animated ripples loop with the show clock.
    uniforms.now.value=t*Math.PI*2*10/90
    uniforms.night.value=dusk?1:0
    uniforms.lit.value=garden.visible?1:0
    glow(t)
  }
}
