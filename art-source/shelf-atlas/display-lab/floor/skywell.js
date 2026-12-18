// The Splashworks downspout feeds a cistern set into the falling stream.
// A coral tracer in the two blue pipes follows the loop in the picture.
import {CylinderGeometry,Group,MeshPhongMaterial,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ball,group,mold,pin,pip,pipe} from './toy-workshop.js'
import {panorama} from './sky-nectar-window.js'
import {rainSite} from './sipzip-feature.js'

const navy=0x082358,sea=0x0861ab,foam=0xaffdff,teal=0x00cecc
const coral=0xff456c,cream=0xfff8c2,gold=0xffb72d

function pressureCap(g,s,end){
  const [x,,z]=end
  part(g,ball,sea,x+s*22,0,z-6,60,358,60)
  part(g,ball,teal,x+s*32,0,z+22,36,284,38)
  part(g,ball,foam,x+s*44,47,z+49,10,149,10)
  for(const k of [-1,1]){
    part(g,pin,navy,x+s*12,k*244,z+23,56,56,32)
    part(g,pin,gold,x+s*12,k*244,z+42,42,42,21)
    part(g,pin,navy,x+s*12,k*244,z+55,24,24,7)
    part(g,pip,foam,x+s*12,k*244,z+61,13,13,9)
  }
  for(let i=0;i<3;i++){
    const r=23-i*6
    part(g,ball,i===1?coral:foam,x+s*(100+23*i),s*(94+i*61),z+22,r,r*1.21,r)
  }
}

function current(g,at){
  const points=[[-675,-141],[-605,-299],[-412,-347],[-190,-333],[-11,-365],
    [211,-352],[478,-343],[628,-260],[692,-59]]
  for(const [r,dy,dz,c] of [[33,0,0,sea],[17,8,21,teal],[6,17,39,foam],[8,-9,30,coral]]){
    const route=points.map(([x,y])=>at(x,y+dy,dz))
    part(g,pipe(route,r,30),c,0,0,0)
  }
  for(const [x,y] of [points[0],points.at(-1)]){
    part(g,ball,coral,...at(x,y,9),40,48,41)
    part(g,pip,cream,...at(x-9,y+8,48),9,15,8)
  }
  // The feed joint closes both arches without crossing the diving fins.
  part(g,pin,navy,0,348,4,77,53,53)
  part(g,pin,gold,0,348,35,61,44,22)
  part(g,ball,teal,0,348,48,46,32,28)
  part(g,pip,cream,-12,362,71,13,7,5)
  for(const s of [-1,1]){
    const curl=[[55,321],[274,362],[464,344],[618,292],[695,143],[718,66]]
    const path=curl.map(([u,v])=>at(u*s,v,2))
    part(g,pipe(path,31,17),sea,0,0,0)
    part(g,pipe(path.map(([x,y,z])=>[x,y+8,z+20]),13,17),foam,0,0,0)
    part(g,ball,teal,...at(718*s,62,3),37,54,36)
    part(g,pip,cream,...at(722*s,65,37),7,25,6)
  }
}

export function skywell(scene,track){
  const mount=group(scene,rainSite.x,0,rainSite.z)
  mount.name='SipZip • Skywell'
  mount.rotation.y=rainSite.yaw
  const root=group(mount,2.252,2.866,1.187)
  root.scale.setScalar(.001)
  const casework=new Group(),trim=group(casework),glass=group(root)
  trim.rotation.x=glass.rotation.x=.364
  const at=panorama(glass,trim,'skywell',1152,.77,navy,foam)
  for(const s of [-1,1])pressureCap(trim,s,at(590*s,0))
  current(trim,at)
  // Both collars surround the existing five strands, inside the original
  // splash basin. The long elbow at the top clears the tilt of the lens.
  const rim=new TorusGeometry(202,19,6,24).rotateX(Math.PI/2)
  for(const s of [-1,1]){
    const y=s*337
    part(casework,new CylinderGeometry(204,204,80,24),sea,-62,y,-426)
    for(const k of [-1,1])part(casework,rim,k===1?gold:foam,-62,y+k*38,-426)
    for(const k of [-1,1]){
      const x=-62+122*k
      part(casework,pipe([[x,y,-277],[x,y,-214],[x,259*s,105*s-46]],25,9),gold,0,0,0)
    }
  }
  mold(root,casework,new MeshPhongMaterial({vertexColors:true,shininess:48}),'Twin pressure caps')
  track(mount,23,.013)
  return mount
}
