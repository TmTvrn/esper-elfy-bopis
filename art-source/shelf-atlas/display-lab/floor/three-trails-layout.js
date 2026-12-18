// Three two-to-one scenes share an atlas. The edge bleed keeps the
// neighbouring horizon out of the cloth when it is seen from the aisle.
export const trails=[
  ['lantern-delta','retail/stem-soil-canopy'],
  ['saddle-of-glass','gear/ravine-club-trail-pack'],
  ['quilt-fault','gear/pogoform-play-furniture']
]
export const width=1024,height=trails.length*512
export function cut(slug){
  const i=trails.findIndex(([key])=>slug===key)
  if(i<0)throw Error('Unknown landscape '+slug)
  return [8,i*512+4,width-16,width/2-8]
}
