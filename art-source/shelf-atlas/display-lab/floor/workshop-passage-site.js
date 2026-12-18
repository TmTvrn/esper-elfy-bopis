// The shorter west wall leaves Deep Glow's far end in view. The skewed
// back of the roof opens on the same diagonal. Coordinates in metres.
export const portal={x:-24.89,z:35.54,half:1.11,headroom:2.28}
export const recesses={
  peek:{side:1,x:-26.185,y:.835,z:34.74,w:1.12,h:.69,d:.32},
  latch:{side:-1,x:-23.54,y:.742,z:33.26,w:1.24,h:.95,d:.42}
}
export const flanks=[
  {west:-26.4,east:-26,end:33.98,cove:recesses.peek},
  {west:-23.78,east:-23.3,end:32.44,cove:recesses.latch}
]

// In gate coordinates the last 980 mm of the east wall turn inward.
// A cart approaching Sky & Water can follow the bevel around the door.
export function cutCorner(x,z){
  return x>1200&&z>-980 ? x-.86*(x-1200)*(1+z/980) : x
}

export function passageSolids(solid){
  const {x,z,headroom,half}=portal
  for(const {west,east,end,cove} of flanks){
    const length=cove===recesses.latch ? .98 : 0
    solid('Workshop • slate wall',west,east,end,z-length,0,3.78)
    if(!length)continue
    for(let n=1;n<=8;n++){
      const d=length*n/8
      const edge=x+cutCorner(1000*(east-x),-1000*d)/1000
      solid('Workshop • bevel',west,edge,z-d,z-d+length/8,0,3.78)
    }
  }
  solid('Workshop • shutter',x-half,x+half,flanks[1].end,z,headroom,4.23)
}
