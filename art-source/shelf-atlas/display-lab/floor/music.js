import { Color, InstancedMesh, MeshBasicMaterial, Object3D, OctahedronGeometry } from 'three'
import { addShow } from './show.js'
import { ollo } from './plan.js'

// A two-bar answer to the preceding two bars, in eighth notes at 120 bpm.
const melody=[3,7,10,null,12,10,7,null,5,8,12,15,null,12,10,null,
  3,7,10,12,14,12,10,7,5,null,10,7,3,null,null,null]
function playBeat(bus,i) {
  const notes=[], bass=[-21,-16,-19,-14,-21,-16,-19,-21][i>>2]
  if(!(i%2)) notes.push([bass,0,.33,.46,1300],[bass+7,.03,.22,.21,1500])
  if(melody[i]!=null) notes.push([melody[i],0,i===28?.97:.29,.46,3400])
  if(notes.length)bus.emit('sound',notes)
}

// Ring the little living bell. The response follows the store clock, so
// pausing or tabbing away freezes the whole flourish together.
export function musicBox({scene,player,bus,cameras,controls,reduced,stage}) {
  const show=addShow(scene,stage)
  let song=-1, next=0, atStage=false
  const models=[]
  const glitter=new InstancedMesh(new OctahedronGeometry(1),new MeshBasicMaterial(),56)
  const jewel=new Object3D(), colors=['#ffd455','#fff7ce','#f26598','#75f3da']
  glitter.frustumCulled=false
  for(let i=0;i<glitter.count;i++) glitter.setColorAt(i,new Color(colors[i%colors.length]))
  glitter.visible=false
  scene.add(glitter)
  let bell, restY, playing=false, elapsed=10, canRing=false
  const hint=document.createElement('div')
  hint.className='ring-hint';hint.textContent='♫   E   Ring Ollo'
  hint.hidden=true
  document.body.append(hint)
  bus.on('start',({mode})=>{playing=mode==='browse';elapsed=10;song=-1})
  bus.on('control:active',active=>{if(!active) hint.hidden=true})
  bus.on('action',action=>{
    if(action==='scan' && atStage && playing && controls.active && song<0) {
      song=0; next=0
    }
    if (action==='scan' && canRing && playing && controls.active && elapsed>.4) {
      elapsed=0
      bus.emit('sound','complete')
    }
  })
  return {
    register(name,obj,motion) {
      if (name==='ollo') { bell=obj; restY=obj.position.y }
      if (motion==='grab'||motion==='floating') models.push([obj,obj.position.y,motion])
    },
    frame(t,dt) {
      elapsed+=dt
      const dx=ollo.x-player.x, dz=ollo.z-player.z, d=Math.hypot(dx,dz)
      const dot=-(dx*Math.sin(player.yaw)+dz*Math.cos(player.yaw))/d
      canRing=playing && bell && d<6.3 && player.y<.1 && dot>.944 && cameras.active===cameras.eyes
      atStage=playing && player.y<.1 && Math.abs(player.x)<3.25 && player.z>=28 && player.z<35 &&
        -Math.cos(player.yaw)>.82 && cameras.active===cameras.eyes
      if(song>=0 && controls.active && dt>0) {
        song+=dt
        if(song>=8) song=-1
        else if(song*4>=next) {
          next=Math.floor(song*4)
          playBeat(bus,next++)
        }
      }
      show(t,reduced?-1:cameras.fixed?1.45:song)
      hint.hidden=(!canRing||elapsed<2)&&(!atStage||song>=0)||!controls.active
      const text=atStage?'♫   E   Play Pip & the Pocket Orchestra':'♫   E   Ring Ollo'
      if(hint.textContent!==text) hint.textContent=text
      if (reduced) return
      if (bell) {
        const bounce=Math.exp(-elapsed*2.3)
        bell.rotation.y=d<5.7 && player.y<.5 ? Math.atan2(-dx,-dz) : Math.PI-.4
        bell.rotation.z=.032*Math.sin(t*2)+bounce*.3*Math.sin(19*elapsed)
        bell.position.y=restY+.035+.02*Math.cos(t*2)+Math.abs(Math.sin(8*elapsed))*bounce*.69
      }
      for (const [obj,y,motion] of models) obj.position.y=y+(motion==='grab'? .13*Math.sin(2.7*t) : .075*Math.sin(1.4*t))
      glitter.visible=elapsed<2.5
      if(!glitter.visible) return
      for(let i=0;i<glitter.count;i++) {
        const a=i*2.39996, k=elapsed/2.5, r=k*(2+i%6)
        jewel.position.set(ollo.x+r*Math.sin(a),2.05+(9+i%5)*k-11*k*k,ollo.z+r*Math.cos(a))
        jewel.scale.set(.045,.158,.045).multiplyScalar(1-k*k)
        jewel.rotation.set(a,k*8,a+k*12)
        jewel.updateMatrix()
        glitter.setMatrixAt(i,jewel.matrix)
      }
      glitter.instanceMatrix.needsUpdate=true
    }
  }
}
