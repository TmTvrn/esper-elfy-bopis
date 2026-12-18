// Bubblepox, Gallery 249. Two sleepy slits, a raspberry tongue and twelve
// smaller blisters surround one big bubble. Dimensions reference station.glb.
import {v,up,ring,sculpt} from './cast-loft.js'

const {cos,sin,PI,abs,max,sqrt}=Math
const ink=0x39112a,berry=0x741a38,rose=0xb64457,coral=0xeb776c,pink=0xff9a86
const umber=0x773534,olive=0x95631f,gold=0xc8991c,lemon=0xefcb26
const teal=0x04777a,aqua=0x08d4b3,mint=0x4dffd4,cream=0xf7fdc6

export function bubblepoxCast(){
  const {vertex,loft,finish}=sculpt()
  const gloss=(x,y,z)=>max(0,(-.515*x+.52*y+.685*z)/Math.hypot(x,y,z))**34
  const light=(x,y,z)=>.73+.32*y+.24*z-.21*x
  const lace=a=>sin(9*a+.24)+.6*sin(14*a+.8)
  // The belly swells at the back. The pads across the cheeks and feet
  // pick up the same freckled pink as the soft ring around each bubble.
  const belly=[[64,0,0,umber],[95,158,166,umber],[149,286,269,olive],
    [229,378,355,gold],[348,418,391,gold],[456,431,407,lemon],
    [545,413,385,lemon],[621,366,343,gold],[668,286,260,gold],
    [700,181,168,olive],[732,0,0,umber]]
  loft(belly.map(([y,w,d,c],i)=>w?ring(24,(a,j)=>{
    const s=sin(a),z=cos(a),t=sin(i*27+j*4.68)+cos(j*21.6-i*1.5)
    const shade=light(s,(y-474)/390,z)*(y>330&&y<580&&z>.8?.7:1)
    return vertex(v(w*s,y+6*t,z*d-20),t< -1.5?umber:t< -1.07?olive:c,shade,.044*gloss(s,(y-474)/435,z))
  }):[vertex(v(0,y,-20),c)]))

  // The throat of the big bubble is crimped in little radial channels.
  // Continue those channels into the teal dome like cracks in a bonbon.
  const crest=[[435,0,0,olive],[531,254,210,gold],[580,304,259,gold],
    [620,281,259,coral],[659,260,252,rose],[691,248,240,teal],
    [753,230,221,aqua],[831,197,193,mint],[880,131,133,mint],[907,70,69,aqua],[924,0,0,aqua]]
  loft(crest.map(([y,w,d,c],i)=>w?ring(32,(a,j)=>{
    const u=a+.05*sin(i*1.88+j*.5)
    const s=sin(u),z=cos(u),chip=lace(a),t=(y-724)/170
    const fold=i<6?chip*7:3*sin(a*4),edge=y<830&&chip<-.47
    const p=v(13+(w+fold)*s,y+chip*(i<6?16:5),119+(d+fold)*z)
    const normal=v(s,t,z).normalize()
    const seam=j===(i>6?4:3)||j===20-i||j===29-i||j===30
    const q=i<6?(edge?rose:chip>.88&&i<5?pink:c):(seam?teal:c)
    return vertex(p,q,light(normal.x,normal.y,normal.z),.35*gloss(normal.x,normal.y,normal.z))
  }):[vertex(v(13,y,119),c)]))

  // Each blister has a folded, warm collar and a cool glass bead. Tilt
  // the small upper ones outwards so the color still reads from the side.
  for(const [a,b,r] of [
    [-.62,.18,71],[-1.13,.42,85],[-1.36,-.065,132],[-1.83,.26,68],
    [-2.02,-.24,75],[-2.64,.64,94],[.7,.24,61],[1.3,.29,83],
    [1.53,-.12,112],[2.22,-.31,82],[2.92,.48,96],[3.31,-.14,88]
  ]){
    const n=v(sin(a)*cos(b),sin(b),cos(a)*cos(b))
    const p=v(n.x*428,456+n.y*343,n.z*412-20)
    const u=up.clone().cross(n).normalize(),w=n.clone().cross(u)
    const at=t=>p.clone().addScaledVector(n,t)
    const whorl=[[-74,0,umber],[-14,1.11,rose],[3,1,coral],[18,.8,berry],[17,.64,teal],
      [36,.48,aqua],[51,0,mint]]
    loft(whorl.map(([d,k,c],j)=>k?ring(r>100?10:7,(t,h)=>{
      const s=cos(t),y=sin(t)
      const off=u.clone().multiplyScalar(s).addScaledVector(w,y*1.08)
      const q=at(d+3*sin(t*3+a)).addScaledVector(off,r*k)
      const N=n.clone().addScaledVector(off,k).normalize()
      return vertex(q,j===5&&h===4?teal:c,light(N.x,N.y,N.z),
        (h===3&&j===5?.43:0)+.22*gloss(N.x,N.y,N.z))
    }):[vertex(at(d),c)]))
  }

  // Four flat-soled hooves. Rotate the lobes of each hoof away
  // from the belly, leaving a narrow notch between adjacent toes.
  for(const sign of [-1,1])for(const rear of [false,true]){
    const base=rear?295:269,z=rear?-212:233
    const leg=[[0,0,37,berry],[0,79,37,berry],[33,76,27,rose],[69,60,14,coral],
      [89,69,2,gold],[153,108,-6,lemon],[240,91,-20,olive],[309,0,-26,olive]]
    loft(leg.map(([y,r,o,c],j)=>{
      const p=v(sign*(base+o),y,z+(rear?-o:o))
      return r?ring(12,(t,i)=>{
        const foot=j<4,lobes=foot?cos(t*4):0,s=sin(t+sign*.27),h=cos(t+sign*.27)
        const d=r*(1+lobes*.109)
        return vertex(p.clone().add(v(d*s,foot||j>5?0:8*s,d*h)),
          j<=2&&i%3===2?ink:j===5&&!(i%3)?coral:c,
          light(s,.21,h),j>1?.066*gloss(s,.55,h):0)
      }):[vertex(p,c)]
    }))
  }

  // The cheeks wrap around the front corners of the head.
  function pad(x,y,z,w,h,d,c,n){
    const center=v(x,y,z),angle=x*.0014
    loft([[-1,0,berry],[-.74,.65,rose],[-.414,.91,c],[0,1,c],[.42,.906,coral],
      [.77,.688,pink],[.93,.427,c],[1,0,rose]].map(([b,k,color],j)=>k?ring(n,(a,i)=>{
      const s=sin(a),t=cos(a)
      const q=v(w*s*k,b*h,d*t*k).applyAxisAngle(up,angle)
      const N=q.clone().normalize()
      return vertex(q.add(center),j===4&&i===n-1?rose:j===2&&i===2?0xe88660:color,light(N.x,N.y,N.z),
        .2*gloss(N.x,N.y,N.z))
    }):[vertex(v(x,y+b*h,z),color)]))
  }
  pad(0,236,316,129,78,78,0xd7814b,10)
  for(const side of [-1,1]){
    pad(218*side,316-4*side,304,155,122,116,coral,14)

    // A little triangle of soft freckles on each cheek.
    for(const [u,h,r] of [[55,48,13],[91,28,10],[68,11,7]]){
      const d=116*sqrt(1-(u/155)**2-(h/122)**2)
      const p=v(218*side,316-4*side,304)
      const spot=(x,y,z)=>v(side*u+x,h+y,d+z).applyAxisAngle(up,.305*side).add(p)
      loft([[vertex(spot(0,0,-26),rose)],
        ring(6,a=>vertex(spot(r*cos(a),r*sin(a),-4),rose)),
        [vertex(spot(0,0,3),0xd9524f)]])
    }

    // One section through both lids and the eye. The liner and the
    // turquoise iris are part of the surface, even at a grazing angle.
    loft(Array.from({length:13},(_,i)=>{
      const u=(i-6)/6,w=sqrt(1-u*u),x=side*93+82*u
      const y=454+side*u*13-3*side,z=373-15*u*side
      if(!w)return [vertex(v(x,y,z+6),umber)]
      const iris=abs(u)<.28?0x14202b:abs(u)<.51?0x15bc94:cream
      return [[-48,-21,berry],[-56,10,rose],[-44,39,coral],[-25,52,berry],
        [-17,55,iris],[-2,56,iris],[2,61,ink],[9,61,ink],[26,56,coral],
        [54,35,0xf8a160],[74,8,olive],[57,-21,olive],[0,-41,umber]].map(([dy,dz,c],j)=>
        vertex(v(x,y+dy*w,z+dz*w),c,.86+.21*w+.003*dy,
          j===5&&i===5?.22:j===9&&i===4?.16:0)).reverse()
    }))
  }

  // Tip of the nose and the rolled lips. Both corners of the mouth
  // curl up higher than the middle, giving the smile its crooked finish.
  loft([[381,0,0,berry],[386,23,27,berry],[400,39,39,olive],[416,29,26,lemon],
    [446,0,0,gold]].map(([y,w,d,c])=>!w?[vertex(v(0,y,389),c)]:
    ring(9,a=>vertex(v(w*sin(a),y-10*cos(a),389+d*cos(a)),c,light(sin(a),.35,cos(a))))))
  loft(Array.from({length:15},(_,i)=>{
    const u=(i-7)/7,y=326+54*u*u+6*sin(PI*2*u),w=sqrt(1-u*u)
    const x=u*183,z=399-21*u*u
    if(!w)return [vertex(v(x,y,z),berry)]
    return [[-44,-18,rose],[-38,8,coral],[-28,26,pink],[-14,23,berry],
      [-5,19,ink],[6,19,ink],[18,29,rose],[30,27,coral],[38,18,pink],[32,-12,umber]]
      .map(([dy,dz,c])=>vertex(v(x,y+dy*w,z+dz*w),c)).reverse()
  }))
  loft([[226,0,0,444,berry],[238,26,15,447,rose],[260,45,22,445,0xe24653],
    [311,45,30,438,0xfa4956],[334,41,27,428,0xbf2f41],[351,24,14,414,berry],
    [355,0,0,403,ink]].map(([y,w,d,z,c])=>w?ring(12,(a,i)=>{
      const s=sin(a),t=cos(a)
      return vertex(v(18+s*w+(316-y)*.1,y,z+d*t-(i===0?6:0)),
        i===0?0xa12436:c,.97+.13*t,i===11&&y===260?.22:0)
    }):[vertex(v(18,y,z),c)]))
  return finish(.95,1,.931)
}
