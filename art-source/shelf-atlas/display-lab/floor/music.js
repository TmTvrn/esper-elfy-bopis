import { Color, InstancedMesh, MeshBasicMaterial, Object3D, OctahedronGeometry } from 'three'
import { exhibits, ollo } from './plan.js'

// Ring the little living bell. The response follows the store clock, so
// pausing or tabbing away freezes the whole flourish together.
export function musicBox({scene,player,bus,cameras,controls,reduced}) {
  const spinners=new Set(exhibits.map(p=>p.name)), models=[]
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
  bus.on('start',({mode})=>{playing=mode==='browse';elapsed=10})
  bus.on('control:active',active=>{if(!active) hint.hidden=true})
  bus.on('action',action=>{
    if (action==='scan' && canRing && playing && controls.active && elapsed>.4) {
      elapsed=0
      bus.emit('sound','complete')
    }
  })
  return {
    register(name,obj) {
      if (name==='ollo') { bell=obj; restY=obj.position.y }
      if (spinners.has(name)) models.push([obj,obj.rotation.y])
    },
    frame(t,dt) {
      elapsed+=dt
      const dx=ollo.x-player.x, dz=ollo.z-player.z, d=Math.hypot(dx,dz)
      const dot=-(dx*Math.sin(player.yaw)+dz*Math.cos(player.yaw))/d
      canRing=playing && bell && d<6.3 && player.y<.1 && dot>.81 && cameras.active===cameras.eyes
      hint.hidden=!canRing||elapsed<2||!controls.active
      if (reduced) return
      if (bell) {
        const bounce=Math.exp(-elapsed*2.3)
        bell.rotation.y=d<5.7 && player.y<.5 ? Math.atan2(-dx,-dz) : Math.PI-.4
        bell.rotation.z=.032*Math.sin(t*2)+bounce*.3*Math.sin(19*elapsed)
        bell.position.y=restY+.035+.02*Math.cos(t*2)+Math.abs(Math.sin(8*elapsed))*bounce*.69
      }
      for (const [obj,angle] of models) obj.rotation.y=angle+.72*Math.sin(.58*t+obj.position.z)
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
