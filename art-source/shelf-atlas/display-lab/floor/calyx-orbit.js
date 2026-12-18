// One face of the ring holds still while the six hinges turn together.
// The shank slides out of the slotted cushion when the petals fold up.
import {SphereGeometry,TorusGeometry} from 'three'
import {group,bead,make,gather,hoop,wire,hub,turn,brilliant,palette,sin,cos,PI,sixth} from './calyx-metal.js'
import {axle,enamel,surface} from './calyx-leaves.js'
import {jewelBox} from './calyx-box.js'
import {families,target} from './calyx-score.js'
import {finish} from './calyx-studio.js'

function shoulders(m){
  const g=group(null,'Ring shank')
  make(g,m.copper,new TorusGeometry(9.62,.92,16,84),0,-11.4,0).scale.z=1.13
  for(const s of [-1,1]){
    make(g,m.rose,new TorusGeometry(9.68,.21,8,84),0,-11.4,s*.88)
    for(const d of [-1,1]){
      wire(g,m.gold,[[s*9.35,-9.25,d*.21],[s*7.6,-5.4,d*.66],
        [s*5.55,-3.42,d*1.32],[s*3.27,-2.37,d*2.94]],.44,28)
    }
  }
  turn(g,m.rose,[[0,-3.32],[4.12,-3.32],[5.44,-2.75],[6.6,-1.74],[6.9,-1.23],[0,-1.23]],56)
  hoop(g,m.gold,6.48,.23,-1.69)
  return gather(g)
}
function bezel(m){
  const g=group(null,'Six sockets')
  const seat=group(null,'Rose gold setting')
  hub(g,m.copper,0,-.93,0,6.84,.54)
  hoop(g,m.gold,6.11,.39,-.4)
  hoop(seat,m.rose,5.85,.33,.21)
  turn(seat,m.gold,[[0,-.61],[3.15,-.61],[4.61,-.31],[4.94,.031],[0,.22]],48)
  for(let k=0;k<6;k++){
    const fork=group(g,'Hinge')
    fork.rotation.y=k*sixth
    for(const s of [-1,1]){
      hub(fork,m.gold,s*2.07,0,axle,.94,.62,'x')
      hub(fork,m.shadow,2.43*s,0,axle,.43,.19,'x')
      wire(fork,m.copper,[[2*s,0,axle],[s*2.04,-.47,6.26],[s*1.79,-.41,4.93]],.4)
    }
    const prong=group(seat,'Clasp')
    prong.rotation.y=k*sixth
    if(k%2===0)for(const s of [-1,1]){
      const tip=[s*2.1,6.98,5.51]
      wire(prong,m.copper,[[0,-.21,5.61],[s*1.12,1.59,6.04],[s*1.86,4.69,6.27],tip],.324,26)
      bead(prong,m.gold,...tip,.39)
    }
  }
  return {base:gather(g),seat:gather(seat)}
}
function crest(id,m,f,cut){
  const g=group(null,f.name)
  const glass=finish('jewel',f.tint)
  if(id===0){
    // Three tapering rays between each pair of leaves.
    for(let j=-1;j<=1;j++){
      const arm=group(g,'Ray')
      arm.rotation.y=j*.156
      const t=j%2?11.4:14.7
      make(arm,glass,cut,0,0,t*.57).scale.set(.52,.77,t*.42)
      bead(arm,m.gold,0,0,t,.387)
      wire(arm,m.gold,[[0,0,0],[0,.6,t*.52],[0,0,t]],.123)
    }
  }else if(id===1){
    // A curl of seed pearls around the moonstone.
    wire(g,m.gold,[[0,0,0],[.2,.33,3],[1.3,.61,8.6],[.3,.84,10.8],[-1,.98,11.43]],.15)
    for(const [x,y,z,r] of [[.45,.5,5.2,.49],[1,.6,6.52,.66],[1.31,.68,8.2,.85],[.83,.87,10,1],[-.67,1.1,11.5,.7]]){
      bead(g,m.pearl,x,y,z,r)
      hoop(g,m.copper,r,.11,y,x,z)
    }
    make(g,glass,cut,0,0,3).scale.set(1.1,.83,3.15)
  }else{
    for(const s of [-1,1]){
      const curl=[[0,0,0],[s*.8,1,5.42],[s*1.93,1.33,8.13],[s*.51,1,10.83]]
      wire(g,m.gold,curl,.19)
      make(g,glass,cut,s*.7,1.02,7.67).scale.set(.76,.85,3.11)
      bead(g,m.gold,...curl.at(-1),.31)
    }
  }
  return gather(g)
}
function family(m,id,cut){
  const f=families[id],body=group(null,f.label+' crown')
  const petals=[],moons=group(null,'Captive moons')
  const blank=enamel(id,m),sepal=crest(id,m,f,cut)
  for(let k=0;k<6;k++){
    const a=PI+k*sixth
    const mount=group(body,'Pivot '+(k+1))
    mount.rotation.y=a
    const leaf=blank.clone()
    mount.add(leaf)
    leaf.position.z=axle
    leaf.userData.note=k
    const [x,y,z]=surface(id,.843,0)
    const socket=group(leaf,'Collet',x,y+.21,z)
    socket.rotation.x=-.084
    const tipped=f.tips.includes(k)
    const ring=tipped?1.36:.53
    const [aX,aY,aZ]=surface(id,.833,0,-.49)
    const back=group(leaf,'Stud',aX,aY,aZ)
    hoop(back,m.copper,.68,.14)
    bead(back,tipped?finish('pearl',f.tint):m.gold,0,-.083,0,.58,.44,.58)
    hub(socket,m.shadow,0,0,0,ring,.23)
    hoop(socket,m.gold,ring,.17,.1)
    gather(socket)
    const material=finish(tipped?'jewel':'pearl',tipped?f.tint:0xffe1a0)
    const gem=make(socket,material,cut,0,.42,0)
    gem.name='Gem '+(k+1)
    gem.scale.set(ring,ring*1.23,ring)
    const inner=sepal.clone()
    body.add(inner)
    inner.position.set(7.3*sin(a+sixth/2),-.65,7.3*cos(a+sixth/2))
    inner.rotation.order='YXZ'
    inner.rotation.y=a+sixth/2
    petals.push({leaf,material,inner,gem})
    const seat=group(moons,'Socket')
    seat.rotation.y=a
    const r=target(f,k)?1.64:.66
    bead(seat,target(f,k)?finish('pearl',f.glow):m.shadow,0,.28,29.3,r)
    hoop(seat,m.gold,r+.28,.24,.32,0,29.3,PI*1.61)
    if(target(f,k)){
      for(const s of [-1,1])bead(seat,m.gold,s*2.1,.03,29.3,.48)
      bead(seat,m.pearl,-.57,1.59,29.89,.34)
    }
  }
  return {body,moons:gather(moons),petals}
}
export function orbit(){
  const m=palette(),cut=brilliant(),root=group(null,'Calyx Orbit')
  const box=jewelBox(m)
  root.add(box.root)
  const ring=group(root,'Wearable')
  const carrier=group(ring,'Carrier')
  const opal=finish('stone',0xb1daff)
  const {base,seat}=bezel(m)
  const stem=hub(carrier,m.copper,0,.1,0,3.32,1)
  const globe=make(seat,opal,new SphereGeometry(1,56,36),0,4.08,0)
  globe.name='Moonstone'
  globe.scale.set(6.45,6.12,6.45)
  ring.add(shoulders(m))
  carrier.add(base,seat)
  const made=new Map()
  function dress(id){
    if(!made.has(id)){
      const p=family(m,id,cut)
      carrier.add(p.body)
      box.track.add(p.moons)
      made.set(id,p)
    }
    for(const [key,p] of made)p.body.visible=p.moons.visible=key===id
    return made.get(id)
  }
  function pose({id,rotation=0,fold=0,rise=0,open=0,pulse=()=>0,shade=0,hand=2.45}){
    const f=dress(id)
    box.root.position.y=-rise*67
    box.root.visible=rise<.999
    ring.position.y=rise*6
    carrier.rotation.y=rotation*sixth
    box.rider.rotation.y=PI+hand*sixth
    box.moon.uniforms.light.value=shade
    seat.position.y=fold*8.43
    stem.position.y=.5*seat.position.y-.52
    stem.scale.y=seat.position.y+.6
    opal.uniforms.light.value=.16*open+.24*shade
    for(const [k,{leaf,material,inner,gem}] of f.petals.entries()){
      const strike=pulse(k)
      // The three sets lift in a fan, a ripple or alternating pairs.
      const angle=[.07+k*.041,.152+.12*sin(k*sixth),k%2?.366:.115][id]
      const tilt=.068+angle*open+.11*strike
      leaf.rotation.x=-tilt-(.71+.086*(k%2)-tilt)*fold
      material.uniforms.light.value=.9*strike+.44*open
      gem.rotation.y=(k+rotation)*sixth+open*.42
      const spread=open*(1-fold)
      inner.visible=spread>.005
      inner.scale.set(.395+.215*spread,.28+.72*spread,.1+spread*(id===0?.94:1.2))
      inner.rotation.x=-.08-spread*[.46,.39,.33][id]
    }
  }
  return {root,box,ring,globe,carrier,dress,pose}
}
