// Sulkstone • Gallery 173. A sliding scree of slate with an underbite,
// eyes looking out from under a low brow and lichen on the windward side.
import {v} from './cast-loft.js'
import {mineral} from './mineral-cast.js'

const charcoal=0x292439,slate=0x605774,ash=0x918d9f
const ore=0xc47825,pyrite=0xffc252,leaf=0x91aa26,fern=0x597321,lime=0xbbd839
const ink=0x1e102d

export function sulkstoneCast(){
  const {stone,facet,inset,finish}=mineral()

  // Broad, uneven bedding planes, tapering into a ridge of green on top.
  facet(8,[
    [0,176,-52,0,0,charcoal],[0,238,-59,199,266,slate,.065,-38],
    [0,386,-102,288,347,slate,.25],[5,531,-85,313,393,ash,-.057,38],
    [-10,707,-87,296,319,slate,.135,-25],[-19,802,-114,212,223,ash,.04,-28],
    [-58,851,-130,109,134,leaf,.29,-15],[-46,875,-140,0,0,lime]
  ],(p,c,i,j)=>{
    if(i===5&&j>=5||i===4&&j===5)return leaf
    if(i===5&&j===3||i===6&&j===1)return ore
    if(i===2&&j===6||i===3&&j===4)return charcoal
    return c
  })

  for(const s of [-1,1]){
    // One foot ahead of the other. The leading toe is a long gold flake.
    const z=s===-1?113:-155
    stone(5,[
      [s*170,0,z,0,0,charcoal],[s*170,0,z,115,142,charcoal,.19],
      [s*170,35,z,118,140,slate,.19],[s*169,66,z-12,90,94,ash,.25],
      [s*191,151,z-59,89,99,slate,.02,23*s],[s*153,228,z-27,105,103,ash,.2],
      [s*123,337,z*.58,0,0,slate]
    ],(p,c,i,j)=>i===2&&j===0?pyrite:i===3&&j===4?ore:c)

    // Big short knuckles on each shoulder. The stepped seam runs across
    // the outside face of the knuckle instead of following every edge.
    const h=s*13
    stone(5,[
      [s*294,275+h,90,0,0,charcoal],[s*299,296+h,115,70,73,slate,.28],
      [s*316,392+h,110,95,118,ash,.05,-10*s],
      [s*309,468+h,58,84,108,slate,.21,-15*s],
      [s*275,521+h,52,72,70,ore,.25,-14*s],[s*254,553+h,70,0,0,pyrite]
    ],(p,c,i)=>i===2&&p.x*s>356?ore:c)
  }

  // Chin and upper ledge pinch the dark gap above the ochre seam.
  facet(7,[
    [0,219,196,0,0,charcoal],[0,292,230,124,117,slate,-.13],
    [0,391,264,237,225,slate,.13,-22],[0,479,274,253,197,ash,.05,-11],
    [-12,517,267,226,165,ore,-.145,6],[0,514,220,0,0,charcoal]
  ],(p,c,i,j)=>i===4&&j===0?pyrite:i===3&&j===1?ore:i===4&&p.z<305?slate:c)
  stone(6,[
    [0,420,145,0,0,charcoal],[0,554,173,256,159,charcoal,.17],[0,674,168,0,0,slate]
  ])
  for(const s of [-1,1]){
    const eye=(x,y,z)=>v(s*113+x,y+s*5,z-.32*s*x)
    // Each faceted iris glances to the same side of the specimen tray.
    const opening=[[-1,.63],[-.81,-.44],[-.35,-1],[.53,-.95],[.88,-.46],[1,.69]]
      .map(([u,t])=>[u,t+.36*s*u])
    inset(opening,[
      [0,570,227,0,0,charcoal],[0,570,376,103,54,ink],
      [0,569,380,88,45,ink],
      [0,571,390,77,37,0xffed91],[0,568,398,0,0,0xfffcce]
    ],eye)
    inset([[-1,1],[-1,-.9],[.83,-1],[.85,1]],[
      [-20,576,369,0,0,ink],
      [-20,577,401,23,31,ink],[-20,577,403,0,0,0x462133]
    ],eye)
  }
  facet(7,[
    [0,580,173,0,0,ink],[0,584,242,250,189,ink,.06,10],
    [0,610,251,265,192,slate,.06,10],[0,691,224,239,163,ash,.21,-22],
    [-13,748,162,202,152,ash,.09,-28],
    [0,810,5,0,0,fern]
  ],(p,c,i,j)=>i===4&&(j===6||j===0)?leaf:i===3&&j===1?ore:c)

  // Three lobes of saxifrage break the silhouette at the summit.
  for(const [x,y,z,w] of [[-151,829,-49,91],[-215,794,37,66],[-183,760,113,60]]){
    stone(4,[[x+23,y-78,z,0,0,fern],[x,y,z,w,w*.88,fern,.12,17],
      [x-8,y+32,z,0,0,lime]])
  }
  for(const [x,y,z,w,h] of [[-277,657,-97,72,66],[-298,579,-136,34,55]]){
    stone(5,[[x+6,y-h,z,0,0,fern],[x,y,z,w*.48,w,leaf,.17,-12],
      [x+27,y+h,z+9,0,0,lime]])
  }
  return finish(.79928,.87707,1)
}
