import {Group} from 'three'
import {bead,merge,rounded,step} from './gearbench-parts.js'
import {amber,jade,lime,pale,ribbon,spring,wire} from './sproutlab-parts.js'
import {chime,clay,platter} from './gardenbench-parts.js'

// Roll one continuous strand of speckled clay per letter. The tallest M
// is paired with the lowest folded sprout, as on the Mudberry plate.
const letters=[
  [[-18,0],[-11,75],[0,28],[15,77],[18,1]],
  [[-16,41],[-15,11],[-4,2],[11,9],[15,46],[15,0]],
  [[16,1],[15,65],[11,15],[-2,0],[-15,14],[-13,34],[1,41],[13,35]],
  [[-15,3],[-16,67],[-12,30],[2,40],[15,31],[12,8],[-3,0],[-13,14]],
  [[-14,15],[13,25],[12,38],[-4,40],[-15,19],[-5,1],[14,5]],
  [[-14,42],[-14,1],[-10,27],[0,42],[15,36]],
  [[-14,38],[-13,1],[-8,30],[2,41],[16,37]],
  [[-14,39],[2,3],[16,42],[7,0],[-6,-18],[-16,-15]]
]
const shades=[0x87b932,0xf23446,0x1d79eb,0xf89814,0xa641ce,0x03ab9d,0x91c635,0xff451e]
function letter(i){
  const g=new Group()
  wire(g,shades[i],8,letters[i],23)
  for(const j of [0,letters[i].length-1])bead(g,shades[i],...letters[i][j],0,8)
  for(const [k,p] of letters[i].entries())
    bead(g,k===1?amber:0x782f3f,p[0],p[1],8,k===1?4:2)
  return merge('Mudberry • letter '+(i+1),g)
}
export function clayLetters(){
  const root=new Group(),g=new Group(),stamps=[]
  platter(g,528,371,83)
  for(let i=0;i<8;i++){
    const x=(i-3.5)*61,h=191+8*Math.cos(i*2.11),l=[42,132,104,87,151,147,87,121][i]
    const z=22+27*Math.cos(i*.85)
    const tilt=i===0?.21:-.33
    wire(g,clay,10,[[x,65,z],[x,h+37,z]],4)
    rounded(g,0xf6c282,x,h+29,z,59,126,29,8)
    rounded(g,pale,x,h+29,z+16,53,116,9,4)
    wire(g,jade,6,[[x,h+77,z],[x-8,h+108+l*.32,z-12],[x,h+84+l,z-11]])
    ribbon(g,i%2?lime:jade,spring,x,h+83+l*.42,z-9,42,l*.68,tilt)
    bead(g,amber,x,h+96+l*.904,z-5,8)
    const glyph=letter(i)
    glyph.position.set(x,h,z+23)
    root.add(glyph)
    stamps.push([glyph,z+23])
  }
  rounded(g,spring,0,99,109,202,71,114,13).rotation.x=.476
  const mold=letter(0)
  mold.position.set(0,86,171)
  mold.rotation.x=-.476
  root.add(merge('Mudberry • eight planting signs',g),mold)
  function pose(stage,t){
    for(const [i,[glyph,z]] of stamps.entries()){
      const delay=(stage?i:7-i)*.093
      const f=stage?step(delay,delay+.303,t):1-step(delay,delay+.223,t)
      glyph.position.z=z+91*(1-f)
      glyph.scale.z=1.35-.857*f
      glyph.rotation.z=.127*(1-f)*(i%2?-1:1)
    }
    mold.rotation.y=.47*(stage?step(.71,1.02,t):1-step(0,.28,t))
  }
  return {root,pose,preview:[1,1.1,0],duration:()=>1.04,
    notes:stage=>chime(stage?[8,4,12,9,16,12,19,17]:[17,15,14,10,8,5,3,0],.093,1940)}
}
