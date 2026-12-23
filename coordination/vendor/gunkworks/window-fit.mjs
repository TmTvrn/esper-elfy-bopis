// Test rays to the real packed GLB, including the rear of the die cut.
// A convex aperture contains every triangle if it contains its vertices.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {GLTFLoader} from '../../../archive/gray-store/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {Vector3} from '../../../archive/gray-store/node_modules/three/build/three.module.js'
import {PLAYER} from '../../../archive/gray-store/src/game/player-state.js'
import {cartEye} from '../../../art-source/shelf-atlas/display-lab/floor/shot-framing.js'
import game,{columns,deck,edges,gunkSite,opening,rows,stock} from '../../../art-source/shelf-atlas/display-lab/floor/gunkworks-feature.js'
const lab=new URL('../../../art-source/shelf-atlas/display-lab/',import.meta.url)
const doc=path=>JSON.parse(readFileSync(new URL('studies/'+path,lab)))
const v2=doc('claude/vendor-production/derivatives/flats/fits/gunkworks/v2/fit.json')
const v3=doc('astra/production/gunkworks/measurements.json')
const folder=new URL('studies/astra/production/gunkworks/',lab)
const source=readFileSync(new URL(v3.file,folder))
assert.equal(createHash('sha256').update(source).digest('hex'),v2.source.glb_sha256)
assert.equal(v3.sha256,v2.source.glb_sha256)
assert.equal(v2.display.shelf_y_m,deck)
assert.equal(v2.display.front_row_out_from_wall_m,rows[0])
const n=x=>+x.toFixed(3)
assert.deepEqual(edges.map(n),v3.window_minx_miny_maxx_maxy_mm)
const {scene}=await new GLTFLoader().parseAsync(source.buffer.slice(source.byteOffset,source.byteOffset+source.length),'')
scene.updateMatrixWorld(true)
const models=Object.fromEntries(Object.keys(v3.items).map(name=>{
  const mesh=scene.getObjectByName(name),pos=mesh.geometry.attributes.position
  const vertices=Array.from(new Set(mesh.geometry.index.array),
    i=>new Vector3().fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).multiplyScalar(1000))
  return [name,vertices]
}))

function clearance(x,y,[left,bottom,right,top],radius){
  const a=Math.max(left+radius-x,x-right+radius),b=Math.max(bottom+radius-y,y-top+radius)
  return radius-Math.hypot(Math.max(0,a),Math.max(0,b))-Math.min(0,Math.max(a,b))
}
const oldCut=v2.carton.window_base_origin
const [,,,top]=edges
// Each quarter circle in the rendered opening has ten chords. Subtract
// the sagitta to get a lower bound valid even at their midpoints.
const chordError=opening.r*(1-Math.cos(Math.PI/40))
function inspect(eye,x,d){
  let oldMiss=0,newMiss=0,peak=-Infinity,margin=Infinity
  const parts={}
  for(const [key,vertices] of Object.entries(models)){
    let high=-Infinity,free=Infinity
    for(const p of vertices){
      let old=Infinity,now=Infinity
      for(const plane of [0,-1.73]){
        const k=(plane-p.z)/(d-p.z)
        const u=p.x+(x-p.x)*k,v=p.y+(eye-deck*1000-p.y)*k
        old=Math.min(old,clearance(u,v,oldCut,27))
        now=Math.min(now,clearance(u,v,edges,opening.r)-chordError)
        high=Math.max(high,v)
      }
      if(old<0)oldMiss++
      if(now<0)newMiss++
      free=Math.min(free,now)
    }
    peak=Math.max(peak,high)
    margin=Math.min(margin,free)
    parts[key]={highest_mm:n(high),cut_clearance_mm:n(free)}
  }
  return {eye_mm:n(eye),x_mm:n(x),distance_mm:n(d),parts,
    old_outside:oldMiss,new_outside:newMiss,vertical_clearance_mm:n(top-peak),minimum_clearance_mm:n(margin)}
}
const eyes=[1000*cartEye,1620,1000*PLAYER.eyeHeight]
const stationDistance=1000*(game.stop.z-gunkSite.z-rows[0])
const packed=eyes.map(e=>inspect(e,0,1000*v2.display.view_distance_m))
const aisle=eyes.flatMap(e=>columns.map(c=>inspect(e,1000*(stock-c),stationDistance)))
const pump=eyes.map(e=>inspect(e,1000*(game.stop.x-gunkSite.x-columns[0]),stationDistance))
for(const view of [...packed,...aisle,...pump]){
  assert.ok(view.old_outside>0)
  assert.equal(view.new_outside,0)
  assert.ok(view.minimum_clearance_mm>4)
}
const report={
  glb_sha256:v3.sha256,
  units:'mm from carton front base. Eye heights from finished floor.',
  old_opening:oldCut,new_opening:edges.map(n),corner_radius_mm:opening.r,
  measured_at_z_mm:[0,-1.73],shelf_mm:n(1000*deck),
  referenced_vertices:Object.values(models).reduce((a,m)=>a+m.length,0),
  frontal:packed,between_both_front_boxes:aisle,nearest_box_from_pump:pump
}
const data=JSON.stringify(report,null,2)+'\n'
const output=new URL('v3/sightlines.json',folder)
if(process.argv.includes('--check'))assert.equal(readFileSync(output,'utf8'),data,'Refresh v3/sightlines.json')
else writeFileSync(output,data)
console.table([...packed,...aisle,...pump].map(({parts,...row})=>row))
