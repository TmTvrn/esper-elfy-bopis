import assert from 'node:assert/strict'
import {Box3,DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {tour} from '../floor/tour.js'
import {cartEye} from '../floor/shot-framing.js'
import {casting} from './casting.mjs'
import {visibleAtPickup} from './vendor-study.mjs'

// A hand can still hide Palmseer's face from the aisle. Check the
// figures' own silhouettes from both approach heights at every stop.
const {accents,extras}=buildFloor(),roster=casting()
const displays=new Map(extras.map(p=>[p.level+'/'+p.x+'/'+p.z,p.id]))
export function checkViews(id,g,ranges,facings={}){
  for(const [a,b] of ranges)visibleAtPickup(g,a,b)
  const part=new Mesh(g,new MeshBasicMaterial({side:DoubleSide}))
  const points=g.attributes.position,b=new Box3(),target=new Vector3()
  for(const {max,key,department} of roster.find(r=>r.id===id).sites){
    const stop=tour.find(t=>t.key===key)
    // Match the ledger's millimetre precision for sizes derived from
    // the carton dimensions, including the two Metal & Moss rivals.
    const mounts=accents.filter(a=>a.model===id&&+a.size.toFixed(3)===max&&displays.get(a.display)===department)
    assert.equal(mounts.length,facings[key]??1,key+' display count for '+id)
    for(const p of mounts)checkFacing(key,stop,p)
  }
  function checkFacing(key,stop,p){
    part.position.set(p.x,p.y,p.z)
    part.scale.setScalar(p.size)
    part.rotation.y=p.ry
    part.updateMatrixWorld()
    for(const [first,end] of ranges){
      b.makeEmpty()
      for(let i=first;i<end;i++)b.expandByPoint(target.fromBufferAttribute(points,i))
      for(const h of [PLAYER.eyeHeight,cartEye]){
        const eye=new Vector3(stop.x,stop.y+h,stop.z)
        const ray=b.getCenter(target).applyMatrix4(part.matrixWorld).sub(eye).normalize()
        const [hit]=new Raycaster(eye,ray).intersectObject(part,false)
        const i=hit?.face.a
        assert.ok(i>=first&&i<end,key+' at '+h+' m hides detail '+first+' behind '+i)
      }
    }
  }
}
