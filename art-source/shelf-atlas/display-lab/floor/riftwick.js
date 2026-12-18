// Assemble the workshop keeper once. The display, folding case and
// pocket edition use identical dimensions and the same hand controls.
import {Group,Vector3} from 'three'
import {point as P,at} from './riftwick-forge.js'
import {arm} from './riftwick-hands.js'
import {locksmithHead} from './riftwick-head.js'
import {stand,spiral} from './riftwick-spring.js'

const clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t))
export function makeRiftwick(){
  const root=new Group()
  root.name='Riftwick • keeper of the four panes'
  const figure=at(root,new Vector3(),'Starstone workshop')
  figure.scale.setScalar(1/698)
  const {head,poseEyes}=locksmithHead()
  const socket=P(321,323,0)
  const neck=at(figure,socket,'Single spring neck')
  head.position.copy(socket).negate()
  neck.add(head)
  const spring=spiral()
  figure.add(stand(),spring)
  const left=arm(figure,true),right=arm(figure,false)
  function pose({time=0,wind=0,blink=0,look=.94,turn=0,aim=0,panes=[],shake=0}={}){
    wind=clamp(wind)
    turn=clamp(turn)
    look=clamp(look,-1,1)
    const bob=3*Math.sin(time*2.8)+clamp(shake,-1,1)*5
    const shift=-30*wind+bob
    spring.scale.y=1+shift/178
    neck.position.y=socket.y+shift
    neck.rotation.z=.023*Math.sin(time*2.23)+turn*.052
    neck.rotation.y=look*.028-turn*.13
    poseEyes({blink:clamp(blink),look,aim:clamp(aim,-1,1),panes})
    left({turn,time,wind})
    right({turn,time,wind})
  }
  pose()
  return {root,pose}
}
