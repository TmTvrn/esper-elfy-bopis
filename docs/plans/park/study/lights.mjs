import {T,V,PI,sin,cos,fade} from './facets.mjs'

// The stage lighting is baked into the model's materials. The scene has no
// shadow pass or full-screen bloom. Each transparent pool uses a soft falloff.
export function lights(scene,shop,spring){
  const lanterns=[]
  const add=(x,y,z,r,c,gain,phase=0)=>lanterns.push([x,y,z,r,c,gain,phase])
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)for(let k=0;k<2;k++)add(s*13.36,3.95+5.4*k,4.9+i*4.48,2.9,0xff7f43,.42)
    for(let level=0;level<3;level++)for(let j=1;j<=2;j++){
      const x=s*(2.6+4.46*j)
      add(x,4.12+level*5.4,29.4,2.5,0xff9e46,.39)
      add(x,4.12+level*5.4,1.34,2.2,0xff8c38,.36)
    }
    add(2*s,.7,20,5,0x13afff,.31)
    add(s*5.4,.477,20-s*.575,.205,0xffbc36,.49,1)
    for(const j of [-1,1])add(s*5.2,.96,20+1.04*j,.75,0xff9233,.6)
    add(-1.9,6.19,19.82+s*.55,2.3,0x62ecff,.51)
    for(const x of [-2.3,.34])add(x,9.05,19.8+s*1.97,2.82,0xff873b,.24)
    add(-1.02,7.52,19.8+s*1.02,4.9,0x0089ff,.24)
    add(s*2.37,2.08,4.33,1.11,0xff823e,.47)
    add(0,6.05,21.58+.403*s,1.64,0xff237f,.153,1)
  }
  add(0,6.23,22.016,.79,0xff8a49,.057,1)
  add(-3.37,13.06,20.47,1.93,0xff9043,.39)
  for(const [x,y,z] of [[0,12.2,21.84],[.837,12.39,20.6],[-.64,12.24,20.1],[3.6,12.93,20.29]])
    add(x,y,z,1.6,0xf99447,.54,2)
  const geo=new T.InstancedBufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
  geo.setIndex([0,1,2,0,2,3])
  geo.setAttribute('halo',new T.InstancedBufferAttribute(new Float32Array(lanterns.flatMap(l=>l.slice(0,4))),4))
  geo.setAttribute('emission',new T.InstancedBufferAttribute(new Float32Array(lanterns.flatMap(([, , , ,c,g,p])=>{
    const tint=new T.Color(c).convertLinearToSRGB().multiplyScalar(g)
    return [tint.r,tint.g,tint.b,p]
  })),4))
  geo.instanceCount=lanterns.length
  const mat=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{wake:{value:0},street:{value:0}},
    vertexShader:`
      attribute vec4 halo;
      attribute vec4 emission;
      varying vec2 disc;
      varying vec4 radiance;
      void main(){
        vec4 p=modelViewMatrix*vec4(halo.xyz,1.);
        disc=position.xy;
        p.xy+=position.xy*halo.w*.5;
        radiance=emission;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 disc;
      varying vec4 radiance;
      uniform float wake;
      uniform float street;
      void main(){
        float bright=radiance.w==0.?1.:(radiance.w==1.?wake:street);
        float r=length(disc);
        float a=pow(max(0.,1.-r),2.5)+.14*exp(-20.*r);
        gl_FragColor=vec4(radiance.rgb,bright*a);
      }`
  })
  const haze=new T.Mesh(geo,mat)
  const flow={value:0}
  haze.frustumCulled=false
  haze.renderOrder=4
  scene.add(haze)
  const attach=(m,stage)=>{
    if(!m.material||m.material.transparent)return
    m.material.customProgramCacheKey=()=>stage?'keeper':'hall'
    m.material.onBeforeCompile=shader=>{
      shader.uniforms.flow=flow
      shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',`
        #include <worldpos_vertex>
        site=(modelMatrix*vec4(position,1.)).xyz;
      `)
      shader.fragmentShader='varying vec3 site;\nuniform float flow;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 surf=normalize(cross(dFdx(site),dFdy(site)));
        vec3 viewDir=normalize(cameraPosition-site);
        float rim=pow(1.-min(1.,abs(dot(viewDir,surf))),2.);
        vec3 paint=diffuseColor.rgb;
        float pale=smoothstep(.2,.9,max(paint.r,paint.g));
        vec3 lightDir=normalize(vec3(-.34,.83,.46*sign(viewDir.z)));
        float shine=pow(max(0.,dot(reflect(-viewDir,surf),lightDir)),27.);
        float sheen=pow(max(0.,dot(reflect(-viewDir,surf),vec3(.6,.8,0.))),16.);
        `+(stage?`
          float cool=clamp(paint.b-paint.r,0.,1.);
          float height=smoothstep(0.,.6,abs(surf.y));
          float pop=pow(abs(dot(surf,lightDir)),4.);
          vec3 sky=vec3(.44,.79,1.)*cool+vec3(1.,.52,.26)*pale;
          paint*=.71+.45*height+.25*pop+.22*pale;
          paint+=sky*(.35*rim+.69*shine+.28*sheen);
          paint+=vec3(1.,.62,.34)*pale*pale*(.21*pop+.16*rim);
          paint+=vec3(.025,.24,.44)*cool*pow(1.-abs(surf.y),3.)*pow(rim,.5);
          float lower=length(site-vec3(0.,5.93,21.52));
          paint+=vec3(.085,.008,.013)*exp(-lower*1.61);
        `:`
          float r=length((site-vec3(0.,.1,20.))*vec3(.79,.9,1.));
          float floorMask=1.-smoothstep(0.,.2,abs(site.y));
          float dWall=min(abs(abs(site.x)-13.85),min(abs(30.-site.z),abs(.8-site.z)));
          float islands=pow(.5+.5*cos((abs(site.x)>12.?site.z-4.9:site.x-2.6)*1.4025),.85);
          float lamp=exp(-.83*dWall)*(.08+.92*islands);
          float shelves=1.-smoothstep(1.,4.,dWall);
          float strip=pow(.5+.5*cos(1.16355*(site.y-3.69)),2.);
          paint*=.28+lamp*(.08+.71*strip)+.23*pale;
          paint+=vec3(.26,.068,.023)*lamp*strip*shelves*(.2+.8*islands);
          paint+=vec3(.23,.082,.025)*pale*(rim+shine);
          paint+=vec3(.018,.094,.145)*exp(-.041*r*r);
          vec3 seat=abs(site-vec3(0.,.45,20.));
          float inset=1.-smoothstep(0.,.028,max(abs(seat.x-5.4)-.25,max(seat.y-.04,seat.z-.75)));
          paint+=inset*(.72*diffuseColor.rgb+vec3(.048,.009,.002));
          vec2 pool=vec2(site.x,2.05*(site.z-20.));
          float radial=length(pool);
          if(radial<4.7&&abs(site.y-.529)<.012){
            float wave=.014*sin(5.*pool.x+flow)+.025*cos(3.*pool.y-2.*flow);
            float band=sin(radial*15.+wave*12.-4.*flow);
            float rich=pow(.5+.5*band,7.);
            vec2 ref=pool+viewDir.xz*vec2(2.,4.)+wave;
            float plume=exp(-.13*dot(ref,ref));
            paint=vec3(.006,.062,.19)+vec3(.012,.20,.27)*(1.-radial/4.7);
            paint+=vec3(.019,.58,.62)*rich*(.23+.66*plume);
            paint+=vec3(.024,.35,.38)*plume;
            paint+=vec3(.47,.15,.04)*pow(radial/4.7,11.)*(.37+rich);
          }
          if(site.y<.018){
            float wash=exp(-.65*abs(radial-5.));
            paint+=vec3(.03,.29,.39)*wash*(.48+.24*cos(5.*site.z-flow)+.16*cos(7.*site.x+flow));
          }
          paint+=vec3(.082,.035,.085)*exp(-abs(r-9.)*.34)*floorMask;
          float river=abs(site.x-.72*sin(site.z*.5212)-.11);
          paint+=vec3(.022,.14,.22)*exp(-river*1.4)*floorMask;
          paint+=vec3(.033,.012,.069)*smoothstep(13.,18.,site.y);
        `)+`
        diffuseColor.rgb=paint;`)
    }
  }
  shop.traverse(o=>attach(o,false))
  spring.traverse(o=>attach(o,true))
  return time=>{
    flow.value=time*PI/4.5
    mat.uniforms.wake.value=.2+.8*(fade(44,49,time)-fade(72,80,time))
    mat.uniforms.street.value=.07+.93*(fade(58,65,time)-fade(76,85,time))
  }
}
