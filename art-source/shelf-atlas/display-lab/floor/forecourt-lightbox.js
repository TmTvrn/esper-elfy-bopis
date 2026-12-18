// One slim mast clips to the outer edge of the west rail. Turn the
// lantern toward the incoming path above the two-sided wayfinder.
import {Group} from 'three'
import {strut} from './wonder.js'
import {bead,box,disc,merge,panel,post,rounded} from './gearbench-parts.js'

const petrol=0x03525f,ink=0x241831,bronze=0xbd5b39,coral=0xee454e
const jade=0x1db4a4,gold=0xffb535,milk=0xfff4c3,mint=0x69ffe4
export function descent(picture){
  const root=new Group(),parts=new Group(),housing=new Group()
  // The oversized collars are above the walking and cart clearances.
  post(parts,petrol,0,3078,0,76,4146)
  post(parts,bronze,0,1190,0,119,195)
  post(parts,gold,0,1307,0,108,53)
  for(const k of [4180,4294,4570])post(parts,k===4570?bronze:gold,0,k,0,131,57)
  const x=-320,y=5940,a=.513
  for(const s of [-1,1]){
    const u=s*1125
    strut(parts,[s*42,4414,0],[x+Math.cos(a)*u,5142,-Math.sin(a)*u],45,gold)
  }
  housing.position.set(x,y,0)
  housing.rotation.y=a
  parts.add(housing)
  rounded(housing,bronze,0,0,-37,3206,1744,205,84)
  rounded(housing,gold,0,0,58,3175,1717,61,28)
  rounded(housing,petrol,0,0,85,3120,1674,48,22)
  rounded(housing,milk,0,0,108,2944,1484,21,10)
  rounded(housing,ink,0,0,119,2924,1463,12,5)
  for(const s of [-1,1]){
    box(housing,ink,0,s*723,126,2895,7,7)
    for(let i=-6;i<=6;i++){
      const x=i*223
      disc(housing,ink,x,s*784,113,31,18)
      bead(housing,i%3?milk:mint,x,s*784,126,21)
    }
    for(let i=-2;i<=2;i++)box(housing,jade,s*1511,i*261,112,44,156,12)
    for(const k of [-1,1])disc(housing,gold,s*1506,k*771,119,32,33)
    for(let i=0;i<3;i++){
      const l=678-145*i
      box(housing,i===1?gold:coral,s*(l*.5+126),907+i*66,0,l,55,128)
    }
  }
  disc(housing,ink,0,949,0,189,191)
  disc(housing,gold,0,949,96,165,41)
  disc(housing,petrol,0,949,118,137,21)
  panel(housing,mint,[[0,841],[71,949],[0,1057],[-71,949]],135,19)
  const art=picture('luna-descent',2880)
  art.position.set(x+128*Math.sin(a),y,128*Math.cos(a))
  art.rotation.y=a
  root.name='Luna rail lantern'
  root.position.set(-6,0,-36.53)
  root.scale.setScalar(.001)
  root.add(merge('Luna lightbox',parts,29),art)
  return root
}
