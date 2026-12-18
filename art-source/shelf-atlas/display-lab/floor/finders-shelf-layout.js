// The dark drawer holds nine square clues in page order. Eight edge
// texels surround the picture and each printed button for mip bleed.
export const slugs=['night-sweep','bell-wisp','coil-stalk','veyr-spoke','fork-flask',
  'ruby-inlay','tiny-clasp','parade-prize','red-girder','phase-timer']
export const plates=[[8,8,1008,504],...slugs.slice(1).map((_,i)=>[8+i%5*204,528+204*Math.floor(i/5),188,188])]
export const sheetWidth=1024,sheetHeight=928
