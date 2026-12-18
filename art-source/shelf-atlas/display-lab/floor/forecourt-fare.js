// An enamel fare card on the yellow cab at 03. Clamps attach to the
// rear chassis below the beacon, opposite the order verification plate.
import {Group} from 'three'
import {box,disc,merge,panel,rivet,rounded} from './gearbench-parts.js'

const ink=0x291635,ruby=0xc72c49,bronze=0xbb5a2c,gold=0xffbb34,milk=0xfff1ce,teal=0x04656b
export function regatta(picture){
  const root=new Group(),card=new Group()
  for(const s of [-1,1]){
    box(card,ink,s*286,51,-183,59,106,355)
    box(card,bronze,s*286,73,-183,63,16,349)
  }
  rounded(card,ink,0,0,-15,1036,461,48,16)
  rounded(card,bronze,0,0,6,1016,449,21,8)
  rounded(card,gold,0,0,14,998,437,13,5)
  rounded(card,teal,0,0,21,982,424,9,4)
  rounded(card,milk,0,0,26,814,410,7,3)
  for(const s of [-1,1]){
    box(card,milk,s*392,0,29,5,392,5)
    // Twin perforated stubs, the raised curb diamond and brass pins.
    for(let j=-5;j<=5;j++)disc(card,ink,s*419,j*34,27,7,5)
    panel(card,bronze,[[s*431,0],[s*458,74],[s*485,0],[s*458,-74]],30,9)
    panel(card,milk,[[s*437,0],[s*458,56],[s*479,0],[s*458,-56]],36,7)
    panel(card,ruby,[[s*448,0],[s*458,28],[s*468,0],[s*458,-28]],42,6)
    for(const k of [-1,1])rivet(card,s*457,k*152,27,22,gold)
  }
  const art=picture('parcel-regatta',780)
  art.position.z=31
  root.add(merge('03 fare stubs',card,62),art)
  root.name='Parcel regatta'
  root.position.set(-6.7,.489,-9.024)
  root.rotation.set(-.072,Math.PI,0,'YXZ')
  root.scale.setScalar(.001)
  return root
}
