// The travel case opens onto a lightbox. The three stones at its lip
// and the pitched tent on the far bank sit in relief above the print.
import {Group} from 'three'
import {box,disc,merge,panel,rounded} from './gearbench-parts.js'
import {wire} from './sproutlab-parts.js'
import {strut} from './wonder.js'
import {panorama} from './three-trails-art.js'

const petrol=0x06465c,ink=0x101d36,lagoon=0x018d9f,ice=0xabfafd
const rock=0x674139,peach=0xff9946,terra=0xb94929,gold=0xffbf56
const clay=0xa72517,flame=0xff4822

function tent(g){
  // The two offset peaks follow the small, high campsite in the art.
  // Different depths on each flap leave the dark entry open.
  panel(g,rock,[[303,298],[351,278],[452,271],[493,290],[479,316],[431,321],[339,319]],18,34,4)
  panel(g,peach,[[305,300],[351,294],[446,287],[495,296],[469,317],[328,319]],37,13,3)
  panel(g,clay,[[334,296],[373,365],[445,384],[477,313],[405,294]],16,27,3)
  panel(g,flame,[[334,289],[373,365],[411,280]],41,41,2)
  panel(g,ink,[[354,286],[371,353],[381,284]],62,7,1)
  wire(g,ink,3,[[373,365,60],[404,366,37],[445,384,22]],5)
  strut(g,[373,365,61],[312,293,62],2,ink)
  strut(g,[373,365,61],[430,288,61],2,ink)
}
function steppingStones(g){
  for(const [x,y,r] of [[-138,-373,37],[-32,-415,69],[87,-461,43]]){
    const stone=new Group()
    stone.position.set(x,y-9,0)
    stone.scale.setScalar(r/50)
    g.add(stone)
    panel(stone,ink,[[-49,5],[-4,20],[47,6],[40,-17],[8,-27],[-35,-18]],20,37,4)
    panel(stone,rock,[[-47,8],[-4,20],[47,6],[12,-6],[-29,-3]],38,9,3)
    panel(stone,peach,[[-30,11],[-4,19],[15,13]],45,5,1)
  }
}
function suitcase(g){
  rounded(g,ink,0,0,-69,2176,1180,124,58)
  rounded(g,lagoon,0,0,-44,2142,1140,73,32)
  rounded(g,petrol,0,0,-23,2076,1076,38,16)
  for(const s of [-1,1]){
    box(g,ice,0,s*507,0,2026,17,15)
    box(g,ice,s*1007,0,0,17,1020,15)
    // Cut the fittings like notched cliffs. The side straps protect
    // the case while leaving the full width of its map visible.
    const contour=[[1023,-421],[1090,-419],[1121,-118],[1115,169],
      [1099,145],[1084,365],[1058,437],[1046,371],[1023,406]]
    panel(g,terra,contour.map(([x,y])=>[s*x,y]),3,98,8)
    panel(g,peach,[[1028,-375],[1086,-145],[1061,-61],[1092,13],
      [1063,342],[1029,320]].map(([x,y])=>[s*x,y]),54,15,5)
    for(const q of [-1,1]){
      rounded(g,rock,986*s,q*545,2,206,74,66,27)
      disc(g,ink,1021*s,q*545,38,21,15)
      disc(g,gold,1021*s,q*545,48,15,10)
    }
    // A brass zipper runs up to the grip, like the zipper river below.
    for(let i=-16;i<=16;i++)box(g,gold,i*52,s*(543+7*(i%2)),1,22,22,19)
    rounded(g,terra,s*291,589,-68,132,74,167,19)
    rounded(g,gold,s*291,596,-68,96,25,176,10)
  }
  wire(g,ink,32,[[-296,587,-69],[-239,661,-69],[0,679,-69],[239,661,-69],[296,587,-69]],16)
  rounded(g,peach,0,673,-69,356,77,86,34)
}

export function saddleOfGlass(){
  const root=new Group(),fittings=new Group(),cover=new Group()
  const print=panorama('saddle-of-glass',2000)
  cover.position.set(0,2985,800)
  cover.rotation.x=.09
  print.position.copy(cover.position)
  print.rotation.copy(cover.rotation)
  fittings.add(cover)
  suitcase(cover)
  steppingStones(cover)
  tent(cover)
  for(const s of [-1,1]){
    const x=825*s
    rounded(fittings,ink,x,2043,554,253,56,588,24)
    strut(fittings,[x,2048,677],[x,2482,677],44,petrol)
    strut(fittings,[x,2048,353],[x,2400,680],24,lagoon)
    rounded(fittings,terra,x,2377,677,136,91,142,14)
    disc(fittings,gold,x,2377,751,28,21)
  }
  root.add(merge('Ravine Club • glass saddle travel case',fittings,36),print)
  root.scale.setScalar(.001)
  return root
}
