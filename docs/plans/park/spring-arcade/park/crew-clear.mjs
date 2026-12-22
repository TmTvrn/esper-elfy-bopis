// Cart ways. The first plan's furniture is drawn from its own files, and some of it stands where the park plan now has a door,
// an aisle or a lift. Each box below is one of those ways: old pieces with their middle in it are left out of the drawing.
// Floor paint and anything that hangs above head height stay.
const FLOOR={B:-4.5,'0':0,'1':6}
// [level, x from, x to, z from, z to, longest side that may go (3.2 m), and up to what height (2.2 m)]
export const WAYS=[
 ['0',-57.3,-50.9,54.55,55.1,7],        // stock control to the dock hall
 ['0',-59,-51.9,24.9,25.75,7],['0',-55.95,-54.45,42.75,43.6],          // Drive Up and the pack room to stock control
 ['0',-69.8,-65,26.8,28.1],             // the side way to bay 1
 ['0',-55.7,-53.6,37.5,39.3],['0',-55.5,-54.9,39.9,40.5], // the cold room door
 ['0',-60.3,-57.9,84.7,86.1],  ['0',-65.75,-64.8,77.4,78.7],            // out to the waste yard
 ['0',-50.7,-49.5,60.8,64.2],           // the dock hall lift
 ['1',-55.8,-49.8,13.1,14.0],['1',-52.5,-50.9,12.4,14.0],['1',-49.8,-45.2,13.0,14.0], // along the Free Kitchen
 ['1',-61.65,-61.3,6.1,7.75,3.2,2.6], // into the sleep garden
 ['1',-52.75,-49.9,19.8,22.7,3.2,2.75],['1',-52.75,-51.1,26.6,29.7], // the shower passage
 ['B',-48.4,-38.7,39.0,40.2,11],        // Spine Street under the lift lobby
 ['B',-45.4,-44.4,38.5,53],             // kerb posts before the lifts
 ['B',-65.5,-63.8,30.9,36.1],['B',-52.8,-51.2,39.1,40.4],           // into the crew corridor
]
const OLD=/^(shell|crewfit|crew|fit|stockControl|dock|care|boh)([01B])$/
export function clearWays(rows,groups){
 const out=[]
 for(const r of rows){
  const k=OLD.exec(r.g||'');if(!k)continue
  const e=r.m.elements,x=e[12],y=e[13]+(groups[r.g]?.position.y||0),z=-e[14]
  const ex=Math.abs(e[0])+Math.abs(e[4])+Math.abs(e[8]),ey=(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9]))/2,ez=Math.abs(e[2])+Math.abs(e[6])+Math.abs(e[10])
  for(const [l,x0,x1,z0,z1,m=3.2,top=2.2] of WAYS)if(l===k[2]&&x>x0&&x<x1&&z>z0&&z<z1&&Math.max(ex,ez)<=m&&y+ey>FLOOR[l]+.22&&y-ey<FLOOR[l]+top){out.push([r.g,r.kind,x,y,z,ex,2*ey,ez].map(v=>typeof v==='number'?+v.toFixed(2):v).join(' '));r.g=null;break}
 }
 return out
}
