import {Group} from 'three'
import {artLayer} from './peg-display.js'
import feature,{
  apron,cradles,dock,marks,medallion,trackSlot,turboshift
} from './ridecharge-feature.js'
import {zoomkin} from './ridecharge-scooter.js'
import {cradle} from './ridecharge-cradle.js'
import {drive} from './ridecharge-drive.js'
import {fingerboard,landing,rideTime,takeoff} from './ridecharge-board.js'

function mount({scene,track},where,name,models,height=0){
  const g=new Group()
  g.name=name
  g.rotation.y=where.yaw
  g.position.set(where.x,height,where.z)
  g.scale.setScalar(.001)
  g.add(...models)
  scene.add(g)
  track(g,10,height?.16:.046)
  return g
}
function rideDeck(ctx,badge){
  const {bus,reduced,shop}=ctx
  const skate=fingerboard(badge)
  let clock=0,run,side
  function reset(){
    run=null
    side=-1
    skate.pose(0,side,false)
  }
  function pose(t){
    const dt=t-run.start
    skate.pose(reduced?rideTime:dt,run.side,run.flip)
    if(dt>=rideTime)run=null
  }
  function ride(){
    if(!run){
      run={start:clock,side,flip:false}
      side*=-1
    }else if(clock-run.start<takeoff)run.flip=true
    else return
    const hit=Math.max(.06,landing-clock+run.start)
    const jump=Math.max(.01,takeoff-clock+run.start)
    const cue=run.flip?[[12,0,.106,.113,2200],[19,jump,.231,.152,2770]]
      :[[-12,0,.165,.119,920],[-7,jump,.096,.126,1910]]
    cue.push([-9,hit,.088,.186,1410],[-5,hit+.036,.071,.153,1980])
    bus?.emit('sound',cue)
    pose(clock)
  }
  const slot={...trackSlot,label:'Ride Turbo Shift · Tap twice to flip',demo:ride}
  shop?.register({...apron,slots:[slot]},[],()=>{},turboshift.stop)
  bus?.on?.('start',reset)
  reset()
  mount(ctx,apron,turboshift.stop.name,[skate.root],.784)
  return t=>{
    clock=t
    if(run&&!reduced)pose(t)
    else if(run&&t>=run.start+takeoff)run=null
  }
}
export default function ridecharge(ctx){
  const {bus,reduced,shop}=ctx
  const url=new URL('../prints/vendors/ridecharge.webp',import.meta.url)
  const {badge}=artLayer(null,url,marks,[768,384])
  const board=rideDeck(ctx,badge)
  const car=zoomkin(badge),station=cradle(badge),controller=drive(reduced)
  let clock=0
  function pose(t){
    const {x,back,clamps,levels}=controller.at(t)
    station.pose(clamps,levels)
    car.pose(x,back*124,back*104,Math.max(...levels,back*.87))
  }
  function press(lane,charge=false,external=false){
    controller.begin({lane,charge},clock)
    pose(clock)
    // The completed Vitra circuit plays its own plug sound.
    if(!external)bus?.emit('sound',[
      [-12,0,.097,.18,1260],[charge?7:2,.106,.215,.136,1690],[charge?14:9,.256,.239,.104,2120]
    ])
  }
  const slots=cradles.map((slot,i)=>({...slot,get label(){return controller.label(i)},demo:()=>press(i)}))
  slots.push({...medallion,label:'Charge Zoomkin at Power Pro’s',demo:()=>press(undefined,true)})
  shop?.register({...dock,slots},[],()=>{},feature.stop)
  station.current.visible=!!ctx.cameras?.fixed
  bus?.on?.('start',()=>{controller.reset();pose(clock)})
  bus?.on?.('vitra-charge',()=>{
    station.current.visible=true
    press(0,true,true)
  })
  bus?.on?.('vitra-open',()=>{station.current.visible=false})
  pose(0)
  mount(ctx,dock,feature.stop.name,[station.root,car.reflection,car.root])
  return t=>{
    clock=t
    board(t)
    if(controller.moving())pose(t)
  }
}
