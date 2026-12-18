import {Group,InstancedMesh,Object3D} from 'three'
import {box,disc,panel,rounded,step} from './gearbench-parts.js'
import {group,finish,PI} from './treats-parts.js'
import {glassPress} from './scentbar-art.js'
import feature,{access,returnAir} from './climatehatch-feature.js'
import {dark,equipment,iron,lid,lip,steel} from './climatehatch-unit.js'

export const editions=[['retail__rh-hvac-access-panel','mark',[54,0,404,512]]]
export function ventPrints(embedded,onReady){
  const cells=[[8,8,202,256]]
  const tickets=type=>type(0,'','#b0bbbd','#293441','12px serif')
  return glassPress({editions,cells,width:232,height:288,tickets},embedded,onReady)
}

function catchHead(press){
  const g=group()
  disc(g,steel,0,0,0,17,4)
  box(g,dark,0,0,3,27,5,3)
  return finish(press,g,'Quarter turn')
}

function damper(root,press){
  const blade=group(),selector=group()
  box(blade,iron,0,0,0,317,9,88)
  box(blade,steel,0,6,0,317,4,88)
  box(blade,lip,0,0,44,317,10,4)
  const bank=new InstancedMesh(press.mold(blade),press.surface,14)
  bank.name='Return louvers'
  bank.frustumCulled=false
  const pivot=new Object3D()
  disc(selector,steel,0,0,0,39,14)
  rounded(selector,iron,0,0,9,21,61,18,8)
  panel(selector,lip,[[-7,22],[0,39],[7,22]],19,5,1)
  const knob=finish(press,selector,'Temperature selector')
  knob.position.set(178,-283,301)
  root.add(bank,knob)
  return t=>{
    knob.rotation.z=(.5-t)*PI
    pivot.rotation.x=.39+t*.683
    for(let j=0;j<bank.count;j++){
      pivot.position.set(-303,49*(j-6.5),288)
      pivot.updateMatrix()
      bank.setMatrixAt(j,pivot.matrix)
    }
    bank.instanceMatrix.needsUpdate=true
  }
}

export default function climatehatch({scene,track,bus,shop,reduced,press=ventPrints()}){
  const root=new Group(),unit=group()
  root.name=feature.stop.name
  root.position.set(returnAir.x,returnAir.y+access.h,returnAir.z)
  root.scale.setScalar(.001)
  equipment(unit)
  root.add(finish(press,unit,'Galvanized return'))
  const dial=damper(root,press)
  const door=finish(press,lid(),'Filter cover')
  const latches=[catchHead(press),catchHead(press)]
  for(const [i,cam] of latches.entries()){
    cam.position.set(204,i?189:-189,22)
    door.add(cam)
  }
  root.add(door)
  function slide(t){
    // Clear both catches and draw the panel over the raised grille.
    for(const cam of latches)cam.rotation.z=step(0,.226,t)*PI/2
    door.position.set(178-527*step(.37,1,t),0,338+53*step(.218,.379,t))
  }
  let phase=0,cool=false,clock=0,start=null
  slide(0)
  dial(0)
  function pose(t){
    if(phase===2)dial(cool?t:1-t)
    else slide(phase===1?t:1-t)
  }
  const slot={...access,
    get label(){
      if(phase===0)return 'Release the filter catches'
      if(phase===1)return cool?'Turn the dial to the sun':'Turn the dial to the snowflake'
      return 'Close the filter hatch'
    },
    demo(){
      if(start!==null)return
      phase=(phase+1)%3
      if(phase===2)cool=!cool
      if(reduced)pose(1)
      else start=clock
      bus?.emit('sound',phase===2?[[cool?13:5,.17,.144,.044,980]]:
        [[-8,0,.077,.051,1320],[-3,.173,.11,.042,1730],[-12,.8,.153,.049,660]])
    }
  }
  shop?.register({...returnAir,slots:[slot]},[],()=>{},feature.stop)
  scene.add(root)
  track(root,10,.097)
  return t=>{
    clock=t
    if(start===null)return
    const f=Math.min(1,Math.max(0,(t-start)/(phase===2?.478:.97)))
    pose(f*f*(3-2*f))
    if(f===1)start=null
  }
}
