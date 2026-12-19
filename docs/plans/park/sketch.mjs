// Design proxies only. The live floor stays unchanged. All coordinates are metres.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

export function rows(name) {
  const [header,...lines] = readFileSync(new URL(name+'.tsv',import.meta.url),'utf8').trimEnd().split(/\r?\n/)
  const keys=header.split('\t')
  return lines.map((line,i)=>{
    const cells=line.split('\t')
    assert.equal(cells.length,keys.length,name+' line '+(i+2))
    return Object.fromEntries(keys.map((k,j)=>[k,cells[j]]))
  })
}

// Room in the middle of each portal, including the actual facing of the neutral passage.
export const portals = [
  ['P0',0,0,1.21,3.40,2.85],
  ['P1',0,25.5,22.5,3.60,3.20],
  ['P2',0,-24.89,34,2.50,2.40],
  ['P3',0,-17.45,21.8,2.80,3.00],
  ['P4',5.4,-20.7,21.9,3.40,3.10],
  ['P5',10.8,24.45,5.80,4.20,3.40],
]
export const frames = [
  ['P0 west',-2.15,-1.7,.12,1.2],
  ['P0 east',1.7,2.15,.12,2.3],
  ['P1 west',23.3,23.7,22.15,22.85],
  ['P1 east',27.3,27.7,22.15,22.85],
  ['P2 west',-26.4,-26.14,33.98,35.54],
  ['P2 east',-23.64,-23.30,32.44,35.54],
  ['P3 west',-19.4,-18.85,21.15,22.45],
  ['P3 east',-16.05,-15.5,21.15,22.45],
  ['P4 south',-21.1,-20.3,19.8,20.2,5.4],
  ['P4 north',-21.1,-20.3,23.6,24.0,5.4],
  ['P5 west',21.95,22.35,5.5,6.1,10.8],
  ['P5 east',26.55,26.95,5.5,6.1,10.8],
  ['West of Tumble Yard',-22.10,-21.74,3.25,9.75],
  ['West of Try Me',-22.70,-22.34,11.35,17.85],
  ['East atrium',10.80,11.10,12.95,19.05],
  ['Vinyl arches',-23.40,-16.80,24.67,25.09],
  ['Goo north',-22.50,-15.50,29.15,29.65],
  ['Goo wells',-21.60,-18.90,22.50,24.65],
  ['C1 two dry bays',-10.44,-9.99,18.20,20.60,0,1.65],
  ['Couture case',-19.84,-19.42,19.20,23.20,10.8,2.15],
  ['Orchard ridge',18.6,23.5,31,31.8,10.8],
]
export const solid=([area,minX,maxX,minZ,maxZ,minY=0,h=3.7])=>({area,minX,maxX,minZ,maxZ,minY,maxY:minY+h})
export const intersects=(a,b)=>a.minX<b.maxX-1e-6 && a.maxX>b.minX+1e-6 &&
  a.minZ<b.maxZ-1e-6 && a.maxZ>b.minZ+1e-6 && a.minY<b.maxY-1e-6 && a.maxY>b.minY+1e-6
export function sketch(original) {
  const kept=[]
  for(const s of original) {
    if(['Workshop • slate wall','Workshop • bevel','Workshop • shutter'].includes(s.area)) continue
    if(s.area==='Science' && s.maxX<=-23.58+1e-6) continue // retire the endcap at the garage
    if(s.area==='Workshop • Riftwick') kept.push({...s,minX:s.minX+.36,maxX:s.maxX+.36})
    else if(s.area==='Wonder Wheel') kept.push({...s,area:'Tidekeeper',maxY:15})
    else kept.push(s)
  }
  const moved=kept.filter(s=>s.area==='Workshop • Riftwick')
  assert.equal(moved.length,1,'Check the revised garage footprint')
  for (const s of kept) if(s!==moved[0]) assert.ok(!intersects(moved[0],s),'Riftwick overlaps '+s.area)
  const added=frames.map(solid)
  for(const a of rows('amenities').filter(a=>a.status==='proposed' && !a.name.startsWith('Spring'))) {
    const x=+a.min_x,X=+a.max_x,z=+a.min_z,Z=+a.max_z,y=+a.y
    if(a.name==='Well ledge') {added.push(solid([a.name,x,X,z,Z,y,.45]));continue}
    // Use the entire room as a blocker for the circulation test. Test the approach outside it.
    added.push(solid([a.name,x,X,z,Z,y,3]))
  }
  for (const s of added) {
    for (const b of kept) assert.ok(!intersects(s,b),s.area+' overlaps '+b.area)
    kept.push(s)
  }
  return kept
}
