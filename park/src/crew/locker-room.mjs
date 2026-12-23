// The changing hall upstairs (x -70..-42, z 19.6..31): lockers in three sizes and the walk between them.
import {INDIGO,INDIGO2,INDIGOD,TEAL,TEAL2,TEALD,SKY,SKY2,SKYD,INK,AMBER,STEEL,PI,SIG,mixc,IVORY,GOLD,BRASS,WHITE,AQUA2,AQUA,SUN,RUST,BUTTER,PLUMD,GREEN,CORAL,JEWEL,RED,AQUAD,BLUE,PLUM,MIST} from './room-kit.mjs'
import * as T from 'three'
import {times} from '../core/lists.mjs'
import {sin,cos,V} from '../core/scene-context.mjs'
import {requestRedraw} from '../core/redraw.mjs'
import bathBrigade from '../../../art-source/shelf-atlas/display-lab/prints/logos/bath-brigade.webp?url&inline'
import {randomAt} from '../core/random.mjs'
import {createHallPainter} from './locker-paint.mjs'
import {buildLockerBanks} from './locker-banks.mjs'
import {buildLockerBenches} from './locker-benches.mjs'
import {buildAttendantAndSkylight} from './locker-skylight.mjs'
import {buildChangingLobby} from './changing-lobby.mjs'

export function buildLockerRoom({group,bx,sign,box,beam,rect,mirror,discZ,dot}){
 // =====================================================================================================
 // LOOP: LOCK CHANGING (x -70..-42, z 19.6..31)    lockers in three sizes, showers, ready walk
 // =====================================================================================================
 group('crewfit1')
 const Y=6.08
 const XB=[-68,-65.1,-62.2,-59.3,-56.4,-53.5], KIND=['bulky','bulky','std','std','compact','compact']
 const ZON={bulky:[INDIGO,INDIGO2,INDIGOD],std:[TEAL,TEAL2,TEALD],compact:[SKY,SKY2,SKYD]}
 const ZNAME={bulky:'Bulky gear',std:'Standard',compact:'Compact'}
 {
  // drying cupboards for bulky gear, west wall (boots, helmets, rain capes)
  bx(-69.95,-69.1,Y,Y+2.3,21.2,29.6,INDIGOD)
  for(let i=0;i<4;i++){
     const z=21.2+i*2.1
     bx(-69.1,-69.06,Y+.08,Y+2.2,z+.06,z+2.04,i%2?INDIGO:INDIGO2)
     for(let k=0;k<5;k++)bx(-69.06,-69.03,Y+1.6+.08*k,Y+1.64+.08*k,z+.4,z+1.7,INK)
     bx(-69.06,-69.03,Y+1.0,Y+1.04,z+.3,z+1.8,AMBER,true)
     bx(-69.03,-69.0,Y+.9,Y+1.2,z+.15,z+.22,STEEL)
  }
  sign('Drying',-69.04,Y+2.55,25.4,2.2,.4,INDIGOD,PI/2,SIG)
  // All measurements below use the finished floor as datum. Bake the light on the
  const {hallBuf,crewBuf,use,numbers,uv,facet,panel,line,bronze,spin,jewel,bloom,atlas,ID,cx}=createHallPainter({Y})
  // Both bins keep separate rolled shutters, number plates, brass sills and rich personal kit.
  buildLockerBanks({panel,facet,box,Y,ID,spin,jewel,line,bronze,bloom,XB,KIND,ZON,bx,beam})
  // The aisle rail. The nearest hooks have kit hung on them, rather than centred
  buildLockerBenches({bronze,line,facet,spin,jewel,box,Y,group,panel,bloom,ZON,KIND,XB,bx,rect,sign})
  buildAttendantAndSkylight({use,crewBuf,facet,jewel,panel,spin,line,hallBuf,cx,box,Y,bronze,bx})
  const coloursGeo=new T.BufferGeometry()
  coloursGeo.setAttribute('position',new T.Float32BufferAttribute(hallBuf.pos,3))
  coloursGeo.setAttribute('color',new T.Float32BufferAttribute(hallBuf.rgb,3))
  coloursGeo.setIndex(hallBuf.idx)
  const hall=new T.Mesh(coloursGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  hall.name='Changing Hall · Pond enamel and fittings'
  const crewGeo=new T.BufferGeometry()
  crewGeo.setAttribute('position',new T.Float32BufferAttribute(crewBuf.pos,3))
  crewGeo.setAttribute('color',new T.Float32BufferAttribute(crewBuf.rgb,3))
  crewGeo.setIndex(crewBuf.idx)
  const crewMesh=new T.Mesh(crewGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  crewMesh.name='Changing Hall · locker attendant'
  const ids=new T.BufferGeometry(),map=new T.CanvasTexture(atlas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  ids.setAttribute('position',new T.Float32BufferAttribute(numbers,3))
  ids.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  group('people1').add(crewMesh)
  group('crewfit1').add(hall,new T.Mesh(ids,new T.MeshBasicMaterial({map,alphaTest:.32,side:T.DoubleSide})))
  buildChangingLobby({ZON,beam,Y,bx,sign,ZNAME,mirror,box,discZ,dot})
 }
 return {Y}
}
