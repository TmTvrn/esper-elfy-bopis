// Between Noise Parade and Little Inventors, facing the cross aisle. Local
// +X runs to the visitor's right and +Z points towards the visitor.
export const listeningSite={x:-10.85,z:31.76}
const {x,z}=listeningSite
export const listeningStop={name:'Aster Duet • Listening table',x,z:z-2.26,yaw:Math.PI,pitch:-.151}
export const listeningView={from:[x-.14,1.62,z-2.14],to:[x,1.13,z]}
const oxblood='#491634',ink='#21112f',velvet='#57216f',copper='#df784a',gold='#ffbd84'
const moon='#a1e6f3',ivory='#fff2d1',amethyst='#9749f6'
const wands=['trio','tempo','duet','lens','baton','spindle']
const gifts=['cuff','rings','pin','mobile','flower','mobile']
const wandX=i=>-1.136+i*.233
const giftX=i=>.385+.342*(i%3)
const giftY=i=>.286+Math.floor(i/3)*.269

// The reverse aisle sees a second set of covers, with the same handedness.
// Keep the landscape cloak and case together at their native proportions.
export const listeningPrints=[1,-1].flatMap(s=>{
  const cover=(vendor,u,y,v,w,h=w)=>({vendor,x:x-u,y,z:z-v*s,yaw:s>0?Math.PI:0,w,h})
  return [
    ...wands.map((id,i)=>cover('core-pulse-'+id,wandX(i),.302,.55,.181)),
    ...gifts.map((id,i)=>cover('calyx-orbit-'+id,giftX(i),giftY(i),.562,id==='pin'?.246:.164,.164))
  ]
})

export function listeningTable({solid,box,put,label}){
  const body=(shape,u,h,v,w,H,d,c,tilt=0,lean=0)=>
    put(shape,x-u,h,z-v,w,H,d,c,tilt,Math.PI,lean)
  const slab=(u,h,v,w,H,d,c)=>box(x-u,h,z-v,w,H,d,c)
  const cabochon=(u,h,v,w,H,c)=>body('bead',u,h,v,w,H,.026,c)
  solid(listeningStop.name,x-1.37,x+1.37,z-.665,z+.665,0,2.22)

  // Either aisle can shop the same kits. Dark recessed shelves leave
  // distinct shadows behind the copper wands and enamel pins.
  slab(0,.072,0,2.58,.144,1.16,ink)
  slab(0,.135,0,2.68,.056,1.22,copper)
  slab(0,.442,0,2.64,.56,.454,ink)
  for(const u of [-1.29,.178,1.29])slab(u,.438,0,.07,.562,1.185,oxblood)
  slab(0,.752,0,2.706,.107,1.247,velvet)
  slab(0,.809,0,2.724,.03,1.263,gold)
  slab(0,.836,0,2.69,.036,1.232,ink)
  for(const s of [-1,1]){
    const face=s===1?Math.PI:0
    for(const [name,u,w] of [['ASTER DUET',-.55,1.39],['CALYX ORBIT',.729,1.057]]){
      label(name,x-u,.735,z-s*.637,face,w,.13,oxblood,ivory)
    }
    for(const i of wands.keys()){
      const u=wandX(i)
      slab(u,.421,.391*s,.215,.514,.292,i%2?oxblood:velvet)
      for(const end of [-1,1]){
        slab(u,.421+.227*end,.541*s,.204,.018,.012,copper)
        cabochon(u+.061*end,.517,.555*s,.063,.063,end<0?ivory:amethyst)
      }
      slab(u,.517,.554*s,.092,.037,.028,gold)
      slab(u,.302,.542*s,.194,.194,.011,copper)
    }
    slab(.725,.43,0,1.056,.026,1.143,copper)
    for(const i of gifts.keys()){
      const u=giftX(i),h=giftY(i)
      slab(u,h,.383*s,.326,.243,.304,[velvet,oxblood,ink][i%3])
      slab(u,h,.543*s,.289,.193,.012,[copper,gold,moon][i%3])
      slab(u,h,.553*s,.271,.178,.011,ink)
      if(gifts[i]!=='pin')for(const end of [-1,1])
        body('gem',u+end*.11,h,.566*s,.028,.072,.017,ivory)
    }
  }
}
