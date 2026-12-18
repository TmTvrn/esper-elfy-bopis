// Coordinates are in pixels from the top-left corner of a single print.
// The white spot at (.98,.024) in GL coordinates colors the bare molds.
export const width=2048,height=1536
export const panels={
  header:[12,12,1008,322],poster:[1038,12,460,460],
  rootTag:[12,365,490,78],peelTag:[526,365,490,78],
  jam:[14,494,320,178],sugar:[352,494,320,174],dip:[690,494,320,190],
  fire:[1028,494,320,205],peel:[1366,494,320,175],tea:[1704,494,320,229],
  violet:[14,746,275,275],yellow:[306,746,275,275],
  chip:[598,746,275,275],dipped:[890,746,275,275],sun:[1182,746,275,275],
  coaster:[1474,746,275,275],wood:[1766,746,265,265],
  heat:[13,1042,1250,255],flame:[1278,1042,247,264],clasp:[1540,1042,256,264],
  spoon:[1520,12,445,287],root:[1520,344,500,99]
}
export const panel=Object.fromEntries(Object.keys(panels).map((k,i)=>[k,i]))
export const faces=['jam','sugar','dip','fire','peel','tea']
