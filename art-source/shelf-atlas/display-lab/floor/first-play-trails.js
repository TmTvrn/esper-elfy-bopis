import {CylinderGeometry} from 'three'
import {box,disc,rounded} from './gearbench-parts.js'
import {wire} from './sproutlab-parts.js'
import {plate,sheet} from './first-play-art.js'

// Two squares sit above the ribbing and below the reversible 57 mm trail.
export function swatches(board,g){
  for(const [i,name] of ['lemon','indigo'].entries()){
    const x=i?82:-82
    box(g,0xffd27e,x,55.89,10,163,.78,163)
    const field=sheet('flock-seasons','Flock Roller • '+name+' swatch',160,160,[i/2,0,.5,1])
    field.rotation.x=-Math.PI/2
    field.position.set(x,56.45,10)
    board.add(field)
  }
}

// A single finish rail on two rear brackets. Neither lane, flower nor
// winner's flag has to pass through the print on its way to the top.
export function finishRail(g){
  for(const s of [-1,1]){
    wire(g,0x73238f,10,[[118*s,36,-100],[170*s,64,-173],[171*s,139,-182],[171*s,638,-182]],16)
    disc(g,0xffbd55,s*174,641,-165,8,7)
  }
  rounded(g,0xb9398d,0,641,-183,368,188,18,8)
  rounded(g,0xffbd55,0,641,-173,344,176,6,3)
  const rail=sheet('bloom-finish','Bloom Turbo • finish rail',336,168)
  rail.position.set(0,641,-169)
  return rail
}

// The trail crosses the rim at the same meridian in both prints.
// Register the two halves to the image at (872,442) in the 1344 × 756
// master. The collar and the steel lip sit between the printed sections.
const azimuth=x=>2*Math.PI*(x-872)/1344
export function mapWrap(parent,r,cup){
  const top=cup?442:42,bottom=cup?714:442,low=cup?57:252,high=cup?228:504
  const shape=new CylinderGeometry(r,r,high-low,64,1,true,azimuth(0))
  const name='Campoodle • '+(cup?'mug map':'flask map')
  const print=plate('nesting-sky',name,shape,[0,(top-42)/672,1,(bottom-top)/672])
  print.position.y=(low+high)/2
  parent.add(print)
}

// An orange relief traces the printed stream from the arch to the tent.
// The last points on each side of the split are the tactile twist guides.
export function ridge(g,cup){
  const r=cup?157:131.5
  const route=cup?[[872,249],[872,228],[868,222],[844,211],[773,204],[696,193],
    [665,185],[655,176],[668,169],[715,164],[746,163]]:
    [[870,341],[805,340],[768,332],[789,323],[825,313],[803,307],
      [760,299],[741,293],[756,287],[820,276],[860,266],[872,252],[872,249]]
  const path=route.map(([x,y])=>[r*Math.sin(azimuth(x)),y,r*Math.cos(azimuth(x))])
  wire(g,0xff6518,3.4,path,30)
}
