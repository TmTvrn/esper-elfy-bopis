// Usage from the repository root: node art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/shelf/check_footprints.mjs
// Tests each proposed footprint against the live floor solids (read-only).
const L=new URL('../../../../../floor/',import.meta.url).href
const {buildFloor}=await import(L+'plan.js')
const {world}=buildFloor()
const P=[
 ['NEW-MKT-K1..K6 (row)',1,-18.33,-5.23,0.12,1.02],
 ['  front walk',1,-18.33,-5.23,1.02,2.07],
 ['NEW-FOOD-BURGER',1,8.4,12.6,0.12,1.02],['  burger queue',1,9.0,12.2,1.6,3.6],
 ['NEW-FOOD-MELT',1,13.2,16.2,0.12,1.02],['NEW-FOOD-POUR',1,16.5,18.9,0.12,1.02],
 ['  food row front walk',1,8.4,18.9,1.02,2.07],
 ['  Loop lift landing keep-clear',1,4.6,8.1,3.4,5.9],
 ['NEW-GRD-G1',2,8.4,10.5,0.12,1.02],['NEW-GRD-ROOM',2,10.9,16.9,0.12,3.5],
 ['NEW-GRD-DUET',2,17.4,19.0,0.4,2.0],['NEW-GRD-NURSERY',2,22.0,26.0,1.0,2.4],
 ['  nursery players + 1.05',2,20.95,27.05,0.12,3.45],
 ['NEW-CHK-COOLER',0,-10.7,-8.5,9.47,10.17],
 ['NEW-SALVAGE',0,23.88,25.10,9.5,12.1],['  salvage +1.05 sides',0,22.83,26.15,9.5,12.1],
 ['NEW-RIDE',0,21.6,28.0,0.3,7.7],
 ['NEW-APPAREL',2,-27.2,-24.8,30.0,36.0],
]
for(const [n,lv,x0,x1,z0,z1] of P){
  const y=lv*5.4
  const hit=world.solids.filter(s=>s.minY<y+1.8&&s.maxY>y+.05&&s.maxX>x0&&s.minX<x1&&s.maxZ>z0&&s.minZ<z1&&s.area!=='Front')
  const off=lv>0&&x1>-10.8&&x0<10.8&&z1>6&&z0<26
  console.log((hit.length||off?'BLOCKED ':'clear   ')+n.padEnd(34)+' L'+lv+' '+[x0,x1,z0,z1].join(' ')+(hit.length?'  <- '+[...new Set(hit.map(h=>h.area))].join(', '):'')+(off?' (atrium void)':''))
}
