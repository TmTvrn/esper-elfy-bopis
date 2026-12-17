// Gazestone • Gallery 383. The jade in the mineral tray blinks back.
// A sedimentary brow shelters the eye. Short lichens hang from its lower lip.
import {v} from './cast-loft.js'
import {mineral} from './mineral-cast.js'

const shale=0x554243,umber=0x775d4a,ochre=0xac792d,loam=0x856441
const sand=0xc6af86,bone=0xe9ddae,lichen=0xccc985,peat=0x523229
const pine=0x13352d,ink=0x181127,jade=0x23b979,glow=0xabff9b

export function gazestoneCast(){
  const {stone,facet,inset,finish}=mineral()
  facet(7,[
    [0,153,-92,0,0,peat],[0,207,-133,233,234,shale,.19],
    [4,339,-115,387,349,umber,-.13,-29],[-12,490,-142,402,374,loam,.09,47],
    [29,666,-101,313,309,umber,.15,-21],[60,713,-124,227,245,ochre,.25,36],
    [42,764,-147,144,105,loam,-.02,-13],[30,782,-133,0,0,sand]
  ],(p,c,i,j)=>{
    if(i===5&&j===3||i===6&&j===4)return lichen
    if(i===3&&j%3===2||i===4&&j===6)return ochre
    if(i===3&&j===6||i===2&&j%3===1)return shale
    return c
  })

  // Feet splay in four different directions around the circular stand.
  for(const s of [-1,1])for(const end of [-1,1]){
    const z=end*224+17*s,x=s*(end===1?333:302)
    const h=end>0?1:.88
    stone(5,[
      [x,0,z,0,0,peat],[x,0,z,99,97,shale,.22],
      [x+19*s,76,z-3,88,82,loam,.25],[x+19*s,162*h,z-27,99,93,umber,-.06,24*s],
      [x+23*s,240*h,z-27,139,120,loam,.07,9*s],
      [x+s*4,307*h,z-47,125,96,sand,-.03,-24*s],[x*.65,417,z-54,0,0,umber]
    ],(p,c,i,j)=>i===5&&j===0?lichen:i===2&&j===4?ochre:c)
  }

  // Profile in the face plane. Lower lip swings away at the corners.
  const eye=(x,y,z)=>v(x,y+.204*x,z-.0011*x*x)
  const opening=[[-1,.49],[-.91,.07],[-.72,-.36],[-.46,-.76],[-.20,-.94],
    [.05,-1],[.38,-.84],[.75,-.38],[.93,.11],[1,.53],
    [.58,.48],[.06,.421],[-.56,.4]]
  inset(opening,[
    [0,420,4,0,0,peat],[0,430,243,365,235,loam],[0,434,382,340,218,umber],
    [0,429,437,289,166,sand],[0,436,430,258,132,peat],
    [0,435,419,240,126,ink],
    [1,438,446,205,112,jade],[7,449,466,164,109,glow],
    [15,461,479,67,63,pine],[16,468,482,55,49,ink],[19,474,484,0,0,0x283131]
  ],eye)
  const irisGlint=[[.12,1],[-.97,.02],[-.06,-.63],[.91,0]]
  inset(irisGlint,[[-27,441,448,0,0,jade],[-27,441,484,13,14,0xf3ffba],
    [-27,441,488,0,0,0xffffff]],eye)

  // An overhanging wedge casts a long shadow. Tilt the whole band so
  // the narrow corner stays visible in the hand as the figure is turned.
  const crown=[[-1,-.57],[-.56,-.82],[-.24,-.97],[.23,-.97],[.65,-.78],
    [1,-.5],[.87,.12],[.42,.75],[-.25,.88],[-.67,.43]]
  inset(crown,[
    [0,512,-73,0,0,peat],[0,572,171,345,172,umber],
    [0,574,310,351,143,loam],[0,579,395,314,120,umber],
    [0,580,452,302,119,loam],
    [-4,542,486,258,77,shale],[-4,554,493,253,74,sand],[0,528,504,0,0,loam]
  ],eye)

  // Cluster the yellow beard into pointed three-pronged tufts. A few
  // calcite flecks on the shell and wrist have a much cooler ivory tint.
  for(let i=-5;i<=5;i++){
    if(Math.abs(i)===1)continue
    const x=i*58,h=196+Math.abs(i)*17+33*Math.sin(i*8.42)+x*.14
    const z=339-Math.abs(i)*10
    stone(4,[[x*1.22-15,h-52,z+15,0,0,ochre],[x*1.04,h+8,z,20,19,0xb97711,.38],
      [x,h+55,z,46,40,loam,.54],[x*.94,398+.16*x,z-116,0,0,peat]])
  }
  for(const [x,y,z,w] of [[-95,757,-109,69],[-156,728,-24,42],[114,754,-98,61],
    [-185,534,465,44],[-148,550,474,24],[-220,538,410,15],[-384,251,273,34],
    [246,633,380,20],[219,616,434,34]]){
    stone(4,[[x*.82,y-52,z-91,0,0,shale],[x,y,z,w,w*.78,lichen,.12,-6],
      [x+9,y+25,z+12,0,0,bone]])
  }
  return finish(1,.78198,.9924)
}
