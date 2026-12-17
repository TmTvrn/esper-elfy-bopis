import {CatmullRomCurve3,Group,Mesh,MeshBasicMaterial,MeshPhongMaterial,SphereGeometry,TorusGeometry,TubeGeometry,Vector3} from 'three'
import {bake,part} from './wonder.js'
import {sipzipBottles,sipzipWordmark} from './sipzip-bottles.js'
import {sipzipPortrait} from './sipzip-portrait.js'
import {rainSite,drinkware,well,rail,bottleBank,catcher} from './sipzip-feature.js'

// A molded hose follows the left-hand wave from the package. Behind the
// water creature it unwinds around the curl, ending in two falling drips.
function halo(){
  const g=new Group(),orb=new SphereGeometry(1,10,6)
  const ice=0x90fff8,blue=0x0b80fc,hot=0xfb1f8f
  const path=[[-.49,.38],[-.362,.529],[-.456,.654],[-.481,.864],
    [-.424,1.014],[-.511,1.207],[-.402,1.439],[-.227,1.532],[.034,1.579],
    [.292,1.523],[.433,1.357],[.43,1.225]]
  const line=new CatmullRomCurve3(path.map(([u,y])=>new Vector3(u,y,0)))
  part(g,new TubeGeometry(line,42,.042,10),blue,0,0,0)
  part(g,new TubeGeometry(line,42,.01,6),ice,-.012,.014,.036)
  for(const [u,y,r,c] of [[.429,1.186,.033,hot],[.43,1.054,.025,ice],
      [.401,.992,.012,ice],[-.281,1.371,.034,ice],[-.333,1.45,.013,hot],[-.456,1.096,.019,ice]])
    part(g,orb,c,u,y,.004,r,r*1.22,r)
  for(const [u,h] of [[.419,.63],[-.383,1.19],[.26,1.459]]){
    part(g,orb,0xc2fdff,u,h,.014,.009,.053,.011)
    part(g,orb,0xc2fdff,u,h,.014,.033,.009,.011)
  }
  for(const [r,c] of [[.43,ice],[.34,0xffffff],[.288,blue]]){
    const rim=new TorusGeometry(r,.008,5,34).rotateX(Math.PI/2)
    part(g,rim,c,0,.411,.234,1,1,.633)
  }
  return bake(g,new MeshPhongMaterial({vertexColors:true,shininess:58}))
}

// Five notes and five drops. A drop springs from one of the stock wells,
// clears the neighboring spouts, then follows gravity down into the crest.
// The glass under the singer answers with a ring at each impact.
const melody=[0,1,2,1,0]
function rainSong(shelf,bus,reduced){
  const seed=new SphereGeometry(1,12,8),wave=new TorusGeometry(1,.027,6,36).rotateX(Math.PI/2)
  const paint=drinkware.map(p=>new MeshBasicMaterial({color:p.edge}))
  const notes=melody.map((i,n)=>{
    const bead=new Mesh(seed,paint[i]),ring=new Mesh(wave,paint[i])
    ring.position.set(well,.417,1.114)
    bead.position.set(drinkware[i].u,1.3,1.407)
    bead.scale.setScalar(.001)
    ring.scale.setScalar(.001)
    bead.visible=ring.visible=false
    shelf.add(bead,ring)
    return {bead,ring,start:.235*n,item:drinkware[i]}
  })
  let clock=0,start=-10
  function sing(){
    if(clock-start<1.88)return
    start=clock
    bus.emit('sound',[[9,0,.21,.24,2000],[13,.235,.21,.26,2400],[16,.47,.29,.22,2900],
      [21,.705,.37,.18,3300],[16,.94,.34,.21,2500],[13,1.402,.56,.17,2100],[9,1.402,.45,.15,1600]])
  }
  function show(t){
    clock=t
    const age=clock-start
    for(const {bead,ring,start:delay,item} of notes){
      const u=(age-delay)/.462,f=(age-delay-.462)/.432
      bead.visible=!reduced&&u>=0&&u<1
      if(bead.visible){
        const x=item.u+(well-.076-item.u)*u
        const y0=.942+item.height
        const h=y0+(1.267-y0)*u+.97*u*(1-u)
        const r=.034*Math.min(1,6*u)
        bead.position.set(x,h,1.5+(1.115-1.5)*u*u)
        bead.scale.set(r,r*(1+.51*Math.abs(2*u-1)),r)
        bead.rotation.z=-.42+.88*u
      }
      ring.visible=!reduced&&f>=0&&f<1
      if(ring.visible){
        const radius=.16+.33*f
        ring.scale.set(radius,.72,radius*.68)
      }
    }
    return age>=0&&age<1.88
  }
  return {sing,show}
}

export default function rainCatcher({scene,track,shop,reduced,bus}){
  const shelf=new Group()
  shelf.name='Splashworks • SipZip'
  shelf.position.set(rainSite.x,0,rainSite.z)
  shelf.rotation.y=rainSite.yaw
  const cove=halo()
  cove.position.set(well,0,.872)
  const {root,pose}=sipzipPortrait()
  root.scale.setScalar(1.056)
  root.position.set(well,.408,1.163)
  root.rotation.y=.098
  const logo=sipzipWordmark()
  logo.scale.set(1.083,.836,1)
  logo.position.set(rail,1.521,1.278)
  shelf.add(cove,root,logo)
  const designs=sipzipBottles()
  const stock=new Map()
  for(const [i,{id,u,capacity}] of drinkware.entries()){
    const copies=[]
    for(let n=0;n<capacity;n++){
      const body=designs[i].clone()
      body.position.set(u,.908,1.407-n*.224)
      body.name=id+' / '+(n+1)
      shelf.add(body)
      copies.unshift(body)
    }
    stock.set(id,copies)
  }
  const song=rainSong(shelf,bus,reduced)
  const slots=[...bottleBank.slots,{...catcher,demo:song.sing}]
  shop?.register({...bottleBank,slots},drinkware,(id,count)=>{
    stock.get(id).forEach((b,i)=>b.visible=i<count)
  })
  scene.add(shelf)
  track(shelf,14,.02)
  return time=>{
    if(!shelf.visible)return
    // The lab freezes its own clock for reduced motion. Play the same
    // chord on demand while keeping the character and props at rest.
    const singing=song.show(reduced?performance.now()/1000:time)
    if(reduced)return
    pose(time)
    if(singing)root.rotation.y=.098+.17*Math.sin(time*5)
    else root.rotation.y=.098
  }
}
