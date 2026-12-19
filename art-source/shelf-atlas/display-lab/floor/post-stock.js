import {cooler} from './chill-feature.js'

// Top row faces left to right, then bottom row, then three cold drinks.
// The cell number also indexes the baked 4×3 Star Post texture.
export const assortment=[
  ['cookies','Quantum Cookies','Cookies',3,.141,.176,0x58206e],
  ['ribbons','Licoria','Ribbons',2,.108,.197,0x392837],
  ['rings','Void Snacks · Rings','Rings',2,.138,.204,0xa6c527],
  ['solar','Solarchew','Solarchew',2,.118,.185,0xffcb6c],
  ['crisps','Chromabyte','Crisps',3,.142,.185,0x3a0634],
  ['wedges','Void Snacks · Wedges','Wedges',2,.138,.204,0xc04ad2],
  ['mints','Mintkind','Mints',2,.133,.054,0x257670],
  ['moons','Void Snacks · Crescents','Crescents',2,.138,.204,0xe46828],
  ['petals','Sunpogo · Petals','Petals',2,.096,.189,0xfd72b4],
  ['coil','Sunpogo · Coil','Coil',2,.096,.189,0xffb039],
  ['stars','Sunpogo · Stars','Stars',2,.096,.189,0x4bc5ff],
].map(([id,name,label,price,width,height,tint],tile)=>({
  id,name,label,price,width,height,tint,tile,capacity:tile<8?3:4,
  keywords:tile<8?'checkout snacks '+(tile===1?'ribbon chews':tile===4?'chips':''):'checkout cold drinks cans soda'
}))

export const rows=[.8,1.053]
// Price tickets on the shelf lip, shared by the printed strip and picking.
export const ticket={front:.289,offset:-.016,w:.14,height:.024}
const slots=[],label=base=>({front:ticket.front,h:base+ticket.offset,w:ticket.w,height:ticket.height})
for(const item of assortment){
  const {id,tile}=item
  if(tile<8){
    const u=.342+((tile%4)-1.5)*.159,base=rows[tile<4?1:0]
    slots.push({id,u,base,w:.157,h:base+.103,height:.206,ticket:label(base)})
  }else{
    for(const base of rows)slots.push({id,u:-.342+(tile-9)*.208,base,w:.207,h:base+.102,height:.204,ticket:label(base)})
  }
}
// One brass rail spans each shelf lip and hides the stock behind it.
const rails=rows.map(base=>({front:ticket.front,u:0,w:1.38,h:base-.015,height:.032}))
export const starPost={...cooler,reach:2.12,front:.25,strict:true,rails,slots}
export const shelfStudy={from:[-9.694,1.132,cooler.z-.152],to:[-10.28,1.025,cooler.z-.295]}
