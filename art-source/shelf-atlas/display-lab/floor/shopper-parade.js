// A single fixed-step queue supplies both checkout lanes. All motion is
// local to Explore, so neither of the two order simulations consumes it.
import {BoxGeometry,Group,MeshBasicMaterial,OctahedronGeometry} from 'three'
import {postFold} from './post-folds.js'
import {lanes,till} from './checkout.js'
import {shopperFlow,avoidShoppers} from './shopper-route.js'
import {makeShopper} from './star-shoppers.js'
import {browsing} from './browsing.js'
import {cartShadows} from './cart-shadows.js'
import {part,bake} from './wonder.js'

const {atan2,hypot,min,max,abs}=Math
const paint=new MeshBasicMaterial({vertexColors:true})
const gem=new OctahedronGeometry(),block=new BoxGeometry()
const mix=(a,b,t)=>a+(b-a)*t
function rise(t,a,b){
  const k=max(0,min(1,(t-a)/(b-a)))
  return k*k*(3-2*k)
}

// A pair of bright chevrons follows the parcel. A stamped star jumps
// up as it passes the reader, then folds away into the belt.
function register(root,lane){
  const center=till.x+lane.side*.783
  const stamp=new Group(),guides=new Group()
  for(const side of [-1,1]){
    for(let i=0;i<3;i++)
      part(guides,block,i===2?0xfff9ca:0x63f5e0,side*.185,.018,.062*i,.10,.024,.033).rotation.y=side*.45
    for(let i=0;i<3;i++){
      const s=.046-i*.007
      part(stamp,gem,i===1?lane.light:0xffc846,side*(.129+i*.061),-.048*i,0,s,s*1.38,s*.71)
    }
  }
  for(const [w,h] of [[.122,.037],[.045,.148]])part(stamp,gem,0xfff7c0,0,0,0,w,h,.049)
  part(stamp,gem,0xffac32,0,0,.046,.038,.051,.026)
  const star=bake(stamp,paint),marks=bake(guides,paint)
  star.name='Star Post stamp '+lane.number
  root.add(star,marks)
  return (c,paused)=>{
    const f=c?1-c.service/c.total:0
    const pulse=paused?0:rise(f,.47,.59)*(1-rise(f,.67,.82))
    star.visible=pulse>0
    if(star.visible){
      star.scale.setScalar(pulse)
      star.position.set(center,1.29+.239*pulse,till.z+.273)
      star.rotation.y=lane.side*.47
    }
    marks.visible=!!c
    if(c)marks.position.set(center,.942,till.z+mix(.40,-.012,rise(f,.34,.56)))
  }
}

function roadHeight(x,z){
  // Gold queue inlays, the tiled central walk and the raised brass medallion.
  if(z<0)return .019+.039*rise(2.26-hypot(x,z+14.05),-.3,.3)
  if(abs(x-till.x)<2.4)return .022*rise(z,7.7,8.3)*(1-rise(z,10.43,11.04))
  return .012
}

// Keep the parcel ahead of the driver's goggles until it clears the
// basket. The smaller Luma rides in the basket and needs headroom too.
export function transfer(gift,rest,base,y,s,f){
  const pass=rise(f,.145,.31)*(1-rise(f,.68,.83))
  const loft=rise(f,.015,.145)*(1-rise(f,.24,.36))+rise(f,.555,.68)*(1-rise(f,.83,.985))
  gift.position.x=mix(rest.x,s*.825,pass)
  gift.position.z=mix(rest.z,mix(-.59,-.295,rise(f,.34,.55)),rise(pass,.42,1))
  gift.position.y=mix(rest.y,.945-y+base,pass)+loft*(.81-.31*pass)
}

export function starPostTraffic(scene,reduced,track){
  const root=new Group()
  root.name='Luna Line shoppers'
  root.visible=false
  scene.add(root)
  const aisles=browsing(root,reduced,track)
  const flow=shopperFlow()
  const clerks=lanes.map(lane=>postFold(scene,lane))
  const registers=lanes.map(lane=>register(root,lane))
  const carts=[...aisles.groups]
  const visitors=flow.carts.map(c=>{
    const group=makeShopper(c.kind)
    root.add(group)
    carts.push(group)
    const gift=group.userData.gift,rest=gift.position.clone()
    const base=-gift.geometry.boundingBox.min.y
    return alpha=>{
      const {pose:p,prev:q}=c
      const x=mix(q.x,p.x,alpha),z=mix(q.z,p.z,alpha)
      const y=roadHeight(x,z)
      group.position.set(x,y,z)
      group.rotation.y=atan2(mix(q.fx,p.fx,alpha),mix(q.fz,p.fz,alpha))
      group.userData.pose(c.distance,flow.time,reduced)
      gift.position.copy(rest)
      if(!c.service||reduced)return
      transfer(gift,rest,base,y,c.path.lane.side,1-c.service/c.total)
    }
  })
  const shadows=cartShadows(root,carts)
  let enabled=false
  return {
    enable(value){
      enabled=!!value
      root.visible=enabled
      if(!enabled)clerks.forEach(pose=>pose())
    },
    get enabled(){return enabled},
    step(dt,player){
      if(!enabled)return
      if(player){
        avoidShoppers(player,flow.carts)
        aisles.step(player)
      }
      if(!reduced)flow.step(dt,player)
    },
    draw(alpha){
      if(!enabled)return
      aisles.draw(flow.time)
      visitors.forEach(pose=>pose(alpha))
      shadows()
      registers.forEach((pose,i)=>{
        const c=flow.carts.find(c=>c.service>0 && c.path.lane===lanes[i])
        pose(c,reduced)
        if(!reduced)clerks[i](c?1-c.service/c.total:0,flow.time)
      })
    }
  }
}
