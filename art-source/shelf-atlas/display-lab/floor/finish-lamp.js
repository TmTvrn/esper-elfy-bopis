// The clear edition uses the same rolled section and the same open bore
// as the blue lamp. Trace each drop inside that section, so there is
// clear glass around it even when seen obliquely from the aisle.
import {
  BufferGeometry,Float32BufferAttribute,Group,MeshBasicMaterial,
  PlaneGeometry,ShaderMaterial,TorusGeometry
} from 'three'
import {part} from './wonder.js'
import {ball,mold,put,tau} from './toy-workshop.js'
import {coating} from './finish-gel.js'

const {sin,cos}=Math
export function section(blue,a){
  const rx=blue?116:191,ry=blue?137:183,c=cos(a),s=sin(a)
  const width=1-.19*s+.05*cos(3*a+.5)
  const x=rx*(width*c+.074*s)
  const y=ry*(s+1)*(.98+.093*c)
  const u=rx*(c*.397+.057),v=ry*((blue?.387:.367)*s+1.041)
  const thick=(blue?59:95)*(1-.18*s+.05*cos(4*a))
  return (t,z)=>[u+(x-u)*t,v+(y-v)*t,thick*z]
}

const vertexShader=`
  varying vec3 view,face;
  varying vec2 detail;
  #ifdef SUSPENDED
    attribute float ink;
    varying float dye;
  #endif
  void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    view=-p.xyz;
    face=normalMatrix*normal;
    detail=uv;
    #ifdef SUSPENDED
      dye=ink;
    #endif
    gl_Position=projectionMatrix*p;
  }`

// Reflected strips travel across both surfaces in the same direction.
// The narrow source along the bore comes on with the lamp switch.
const strips=`
  varying vec3 view,face;
  varying vec2 detail;
  uniform float level;
  float stripLight(vec3 r){
    float left=exp(-23.*abs(r.x+.79-.21*r.y))*smoothstep(-.3,.5,r.y);
    float right=exp(-26.*abs(r.x-.88+.12*r.y))*smoothstep(-.5,.45,r.y);
    float top=exp(-23.*abs(r.y-.87))*smoothstep(.6,.9,1.-abs(r.x));
    return (left+.68*right+top)*smoothstep(-.2,.26,r.z);
  }`

export function clearGlass(geo){
  const level={value:1}
  const paint=new ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{level},vertexShader,
    fragmentShader:strips+`
      void main(){
        vec3 n=normalize(face),v=normalize(view),r=reflect(-v,n);
        float f=1.-clamp(dot(n,v),0.,1.);
        float glint=stripLight(r);
        float rim=smoothstep(.48,.98,f);
        float fine=exp(-25.*abs(f-.61));
        float amber=level*pow(max(0.,1.-detail.x),40.);
        vec3 c=mix(vec3(.22,.15,.39),vec3(.89,.68,.57),rim);
        c+=vec3(1.,.91,.83)*glint+vec3(.56,.65,1.)*.52*fine;
        c+=vec3(1.7,.86,.21)*amber;
        float alpha=.045+.22*f*f+.34*rim+.23*fine+.71*glint+.86*amber;
        gl_FragColor=vec4(c,min(.98,alpha));
        #include <colorspace_fragment>
      }`
  })
  return {geo,paint,light:f=>{level.value=f}}
}

const drops=[
  [3.32,5.01,.52,.42],
  [5.22,6.08,.55,.355],
  [.25,1.01,.54,.327]
]
function suspended(){
  const pos=[],uv=[],tint=[],index=[],n=24,k=14
  for(const [i,[a,b,center,r]] of drops.entries()){
    let previous
    for(let j=0;j<=n;j++){
      const angle=Math.PI*j/n,h=.5-.5*cos(angle)
      const shape=sin(angle)*(i===0?.96+.08*cos(tau*h):1)
      const place=section(false,a+(b-a)*h)
      const row=[],count=j===0||j===n?1:k
      for(let v=0;v<count;v++){
        const q=tau*v/k,t=center+r*shape*cos(q)
        row.push(pos.length/3)
        pos.push(...place(t,.61*shape*sin(q)))
        tint.push(i)
        uv.push(.056+.42*h,.07+.39*(.5+.5*shape*cos(q)))
      }
      if(previous)for(let v=0;v<k;v++){
        const u=(v+1)%k
        if(previous.length>1)index.push(previous[v],row[v%count],previous[u])
        if(count>1)index.push(row[v],row[u],previous[u%previous.length])
      }
      previous=row
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setAttribute('ink',new Float32BufferAttribute(tint,1))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}
function pigment(level){
  return new ShaderMaterial({
    uniforms:{level,amber:{value:coating('amber')}},
    defines:{SUSPENDED:1},vertexShader,
    fragmentShader:strips+`
      uniform sampler2D amber;
      varying float dye;
      void main(){
        vec3 n=normalize(face),v=normalize(view),r=reflect(-v,n);
        float f=1.-clamp(dot(n,v),0.,1.);
        vec3 core=texture2D(amber,detail).rgb*.83+vec3(.23,.019,0.);
        vec3 edge=vec3(1.6,.68,.02);
        if(dye>.5){
          core=dye<1.5?vec3(.023,.005,.26):vec3(.005,.079,.37);
          edge=dye<1.5?vec3(.055,.19,1.26):vec3(.025,.74,1.32);
        }
        float lens=smoothstep(.19,.87,f)+.4*max(0.,-n.y);
        vec3 c=mix(core,edge,clamp(lens,0.,1.));
        c*=.42+.58*level;
        vec2 delta=n.xy-vec2(-.22,.60);
        float window=exp(-7.*delta.x*delta.x-150.*delta.y*delta.y);
        c+=vec3(.99,.88,.96)*(.37*stripLight(r)+.85*window)+.24*pow(max(r.y,0.),62.);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })
}

export function fillGlass(node,root,x,y,z){
  put(node,suspended(),pigment(node.material.uniforms.level),'BlobLight • suspended drops')
  const bubbles=new Group(),air=new TorusGeometry(1,.17,4,9)
  for(const [a,t,r] of [[1.23,.53,1.4],[1.9,.48,1.8],[2.24,.61,2.3],[2.83,.37,1.7],[.13,.52,1.4]]){
    const [u,v,d]=section(false,a)(t,.39)
    part(bubbles,air,0xffbc80,u,v,d,r)
    part(bubbles,ball,0xffffff,u-.4*r,v+.57*r,d+.5,.4*r)
  }
  mold(node,bubbles,new MeshBasicMaterial({vertexColors:true}),'BlobLight • air bubbles')
  const mark=new MeshBasicMaterial({map:coating('inlay'),alphaTest:.42})
  put(root,new PlaneGeometry(56,28),mark,'BlobLight • bronze inlay',x,y,z+105)
}
