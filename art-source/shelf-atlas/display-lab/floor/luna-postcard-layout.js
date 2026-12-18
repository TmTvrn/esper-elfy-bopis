// All nine Luna Line postcards share a two-to-one cut with 8 pixels of
// extruded bleed on every edge. Each department packs just its own set.
export const cardWidth=1008,cardHeight=504,gutter=8
export const sheetWidth=cardWidth+2*gutter,rowHeight=cardHeight+2*gutter
export function postcardRect(slugs,key){
  const row=slugs.indexOf(key)
  if(row<0)throw Error('Unknown Luna Line postcard '+key)
  return [gutter,row*rowHeight+gutter,cardWidth,cardHeight]
}
