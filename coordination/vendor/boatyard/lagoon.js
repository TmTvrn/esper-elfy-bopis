// A splash table with a shallow painted floor, two marker buoys and a
// pear-shaped blower clipped to the bank. Y=0 is the water line.
import * as T from 'three'
import {part,bake} from '../../../art-source/shelf-atlas/display-lab/floor/wonder.js'
import {blueberryRacer} from '../../../art-source/shelf-atlas/display-lab/floor/blueberry.js'
import {pump,flag} from './product.js'
import {distance,start,span} from './current.mjs'
const {PI,sin,cos}=Math
const cream=0xffffed,melon=0xff4860,navy=0x132577,blue=0x0868df,teal=0x23e6d8,gold=0xffab15
const sphere=new T.SphereGeometry(1,12,10)
const cube=new T.BoxGeometry()
function contour(d,w,h,r){
  const x=w/2,y=h/2
  d.moveTo(-x+r,-y)
  d.lineTo(x-r,-y)
  d.absarc(x-r,-y+r,r,-PI/2,0)
  d.lineTo(x,y-r)
  d.absarc(x-r,y-r,r,0,PI/2)
  d.lineTo(-x+r,y)
  d.absarc(-x+r,y-r,r,PI/2,PI)
  d.lineTo(-x,-y+r)
  d.absarc(-x+r,-y+r,r,PI,PI*1.5)
  d.closePath()
  return d
}
function rim(parent,w,h,y,size,color,round=.14,open=true){
  const outer=contour(new T.Shape(),w,h,round)
  if(open)outer.holes.push(contour(new T.Path(),1.84,.718,.103))
  const geo=new T.ExtrudeGeometry(outer,{depth:size,curveSegments:12,bevelSegments:3,
    bevelThickness:.004,bevelSize:.004})
  geo.rotateX(-PI/2)
  part(parent,geo,color,0,y,0)
}
function tub(){
  const parts=new T.Group()
  rim(parts,1.974,.838,-.157,.12,navy,.147,false)
  rim(parts,1.99,.86,-.13,.081,blue)
  rim(parts,2.008,.872,-.052,.042,teal)
  rim(parts,2.03,.889,-.01,.053,0xffefce,.16)
  for(const s of [-1,1]){
    for(let i=-11;i<=11;i++){
      const x=.072*i
      const color=i%4===0?melon:i%2?0xfffbef:0x266cf8
      part(parts,cube,color,x,.048,s*.401,.069,.004,.073)
      part(parts,cube,color,x,.018,s*.449,.069,.049,.002)
    }
    for(let i=-3;i<=3;i++){
      const color=i%2?teal:0xfff8e3
      part(parts,cube,color,s*.968,.048,i*.069,.078,.004,.065)
    }
    for(let i=0;i<3;i++)part(parts,sphere,i===1?teal:cream,
      s*(.738+.04*i),-.095,.43,.01,.01,.008)
    for(const x of [-.77,.77]){
      part(parts,new T.CylinderGeometry(.082,.067,.044,32),navy,x,-.174,s*.264)
    }
  }
  for(let i=0;i<5;i++)
    part(parts,sphere,gold,(i-2)*.06,-.095,.431,.014,.014,.009)
  return bake(parts,new T.MeshPhongMaterial({vertexColors:true,shininess:48,specular:0x706b74}))
}
function water(){
  const geometry=new T.ShapeGeometry(contour(new T.Shape(),1.843,.722,.103),20).rotateX(-PI/2)
  return new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms:{time:{value:0},hull:{value:start},push:{value:0}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float time,hull,push;
      void main(){
        vec2 a=p*21.;
        float t=time*.8;
        vec2 q=a+vec2(sin(.61*a.y+t)+.35*cos(a.x*.63-t),sin(a.x*.52+t*.72)+.43*sin(.95*a.y+t));
        float ripple=sin(q.x+.51*q.y+t)+sin(1.67*q.y-t)+sin(q.x-.63*q.y-t*.62);
        float stroke=pow(max(0.,1.-abs(ripple)*.6),8.);
        float shine=pow(max(0.,.33*ripple),6.);
        vec3 color=mix(vec3(.035,.61,.88),vec3(.28,.96,.87),.5+p.y+.19*cos(.23*q.x)+.09*ripple);
        vec2 d=p-vec2(hull,0.);
        vec2 edge=abs(p)-vec2(.815,.255);
        float e=length(max(edge,0.))+min(max(edge.x,edge.y),0.);
        color*=1.-.42*smoothstep(.001,.117,e);
        color+=vec3(.21,.15,.12)*stroke+vec3(.72,.37,.23)*shine;
        float wake=abs(abs(d.y)-.075+.33*d.x);
        color+=.31*(1.-smoothstep(.003,.025,wake))*smoothstep(-.58,0.,d.x)*step(d.x,-.04)*min(1.,push);
        color=mix(color,vec3(.025,.19,.58),.63*(1.-smoothstep(.48,1.45,length((d-vec2(.018,.024))/vec2(.169,.088)))));
        gl_FragColor=vec4(color,1.);
      }`
  }))
}
export function lagoon(){
  const pool=new T.Group(),shell=tub(),surface=water(),boat=blueberryRacer()
  const blower=pump()
  blower.group.scale.setScalar(1.9)
  blower.group.rotation.z=-1.22
  blower.group.rotation.y=.52
  blower.group.position.set(-1.065,.067,.302)
  const gate=new T.Group()
  const yellow=flag(gold),violet=flag(0x752cf0,0xfa3862)
  yellow.scale.setScalar(1.18)
  violet.scale.setScalar(1.15)
  yellow.position.set(-.116,.002,-.235)
  violet.position.set(.116,.002,.241)
  violet.rotation.y=PI
  const ring=new T.Mesh(new T.TorusGeometry(1,.043,10,72),
    new T.MeshBasicMaterial({color:0xfffd91}))
  ring.rotation.x=-PI/2
  ring.position.y=.006
  const cross=new T.Group()
  part(cross,cube,cream,0,.008,0,.006,.002,.074)
  part(cross,cube,cream,0,.008,0,.047,.002,.006)
  gate.add(ring,yellow,violet,bake(cross,new T.MeshBasicMaterial({vertexColors:true})))
  const ripples=Array.from({length:6},()=>{
    const bead=new T.Mesh(sphere,new T.MeshBasicMaterial({color:0xe6fff8}))
    pool.add(bead)
    return bead
  })
  pool.add(shell,surface,boat,blower.group,gate)
  const uniforms=surface.material.uniforms
  function pose({time,x,v,p,target,still,hit}){
    const t=still?0:time
    gate.position.x=distance(target.center)
    ring.scale.set(target.band*.82*span,.158,.15)
    ring.material.color.set(hit?0xafff35:0xfffd70)
    ring.position.y=.0056+.0018*sin(t*3)
    yellow.rotation.z=.032*cos(t*3.2)
    violet.rotation.z=.042*cos(t*3.4)
    blower.press(p)
    // The mast, not the bow, is the scoring datum.
    const center=x+.063
    boat.position.set(center,.001+.0035*sin(3*t+x),0)
    boat.rotation.set(.031*sin(3*t)-v*.065,.033*sin(t*2.4)-.08,.015*sin(t*4)+.032*v)
    uniforms.time.value=t
    uniforms.hull.value=center
    uniforms.push.value=v
    ripples.forEach((b,i)=>{
      const age=(t*1.9+i*.41)%1
      const bx=center-.122-age*.34
      b.visible=v>.09&&bx>-.895
      b.position.set(bx,.002,(i%2?-1:1)*(.073+age*.15))
      b.scale.set(.023,.009,.013).multiplyScalar((1-age)*Math.min(1.4,v))
    })
  }
  return {pool,pose}
}
