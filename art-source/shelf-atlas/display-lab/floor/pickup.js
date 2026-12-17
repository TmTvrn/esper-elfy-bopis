import { addSlip } from './pickup-view.js'
import { pickupProps } from './pickup-props.js'
import { PickupOrder } from './pickup-order.js'
import { stops, goal, scan } from './pickup-route.js'
import { guide, distance } from './pickup-walk.js'
import { floorPlanner } from './levels.js'

export function addPickup({player,controls,cameras,displays,bus,loop,lab,world,scene}){
  let order,walk,route,ui,props,active=false,pending=false,message='',until=0
  let points=[],next=0,target,hit
  const canAct=()=>active&&controls.active&&cameras.active===cameras.eyes
  const linking=()=>order.phase==='tote'||order.phase==='cart'
  const read=()=>linking()?props.scanTote():scan(player,world.solids,displays,lab.sprites.visible)
  function updatePath(){
    const key=order.destination
    target=key && (stops[key]||order.item.station)
    points=target?route(player,goal(key)):[]
    props.trace(player,points)
    next=target?order.elapsed+.13:Infinity
    bus.emit('pickup:path',{points,destination:target,label:target?.label||'Tote 03'})
  }
  function cancel(){
    pending=false
    walk?.stop()
  }
  function alert(text){
    message=text
    until=order.elapsed+2.8
  }
  bus.on('start',({mode})=>{
    cancel()
    active=mode==='pickup'
    if(!active){ui?.hide();props?.hide();return}
    walk??=guide(world)
    route??=floorPlanner(world)
    ui??=addSlip()
    props??=pickupProps(scene,cameras.eyes)
    order=new PickupOrder()
    Object.assign(player,{x:-16.1,y:0,z:6.2,yaw:Math.PI/2,pitch:.045})
    player.stop()
    message=''
    hit=null
    updatePath()
  })
  bus.on('control:active',on=>{
    if(!on){cancel();ui?.hide();props?.hide()}
  })
  bus.on('action',action=>{
    if(action==='toggleView')cancel()
    if(action==='scan'&&canAct())pending=true
  })
  window.addEventListener('keydown',e=>{
    if(!canAct()||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
    if(e.code==='KeyF'&&target){
      if(walk.active)walk.stop()
      else{
        updatePath()
        message=''
        if(!points.length)return alert('Step away from the fixture and try again.')
        walk.start(player,points,goal(order.destination))
      }
    }
    if(/^\d$/.test(e.key)||e.key==='Backspace'){
      e.preventDefault()
      message=''
      order.type(e.key)
    }
  })
  function confirm(){
    pending=false
    walk.stop()
    const scanned=read()
    if(linking()&&!scanned)return
    const error=order.confirm(scanned)
    if(error){alert(error);bus.emit('sound','wrong');return}
    message=''
    const phase=order.phase
    bus.emit('sound',phase==='complete'?'complete':phase==='retrieve'?'arrival':'correct')
    if(phase==='complete'){
      active=false
      ui.hide()
      props.hide()
      const seconds=Math.round(order.elapsed-order.arrival)
      const retries=order.mistakes===1?'1 retry':order.mistakes+' retries'
      bus.emit('session:complete',{title:'Delivered to Rill!',summary:
        '3 toys in 1 bag  ·  Bay 03  ·  '+seconds+'s curbside  ·  '+retries+'. Choose Three-stop pickup for another run.'})
    }else updatePath()
  }
  loop.add({
    fixedUpdate(dt){
      if(!canAct())return
      order.elapsed+=dt
      if(order.elapsed>until)message=''
      const input=controls.intent()
      if(input.x||input.z||input.turn||input.tilt)walk.stop()
      const error=walk.step(player,dt)
      if(error)alert(error)
      if(pending)confirm()
      else if(order.elapsed>=next)updatePath()
    },
    frame(){
      if(!active)return
      if(!canAct()){ui.hide();props.hide();return}
      hit=target&&distance(player,target)<2.56?read():null
      props.show(order,!target||hit===order.destination)
      if(linking())hit=read()
      const ready=linking()?hit==='tote03':!target||hit===order.destination
      ui.show(order,player,target,points,walk.active,ready,message,cameras.eyes)
    }
  })
  return {snapshot:()=>order?{active,phase:order.phase,index:order.index,picked:order.picked,mistakes:order.mistakes,
    goal:order.destination||null,auto:walk.active,hit:hit||null,entry:order.entry,message,elapsed:order.elapsed,
    routePoints:points.length}:null}
}
