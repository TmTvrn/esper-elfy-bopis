// Run the real sale shelf off the floor. Its stock supplies the painted
// cases. One separate pin and bubble come off their mounting card.
import {
  AmbientLight,BoxGeometry,DirectionalLight,Group,Mesh,MeshBasicMaterial,MeshPhongMaterial,PerspectiveCamera,
  Plane,PlaneGeometry,Raycaster,Scene,SRGBColorSpace,TextureLoader,Vector2,Vector3,WebGLRenderer
} from 'three'
import {createScanAudio} from 'audio'
import display from 'floor/deep-glow-live.js'
import {clasp,minerals,products,stage} from 'floor/deep-glow-feature.js'
import {printRun} from 'floor/deep-glow-art.js'
import {packedPin,roseSeat,samplePin} from 'floor/plume-shard.js'

const {PI,tan,abs,max,min}=Math
function ease(t,a,b){
  const v=min(1,max(0,(t-a)/(b-a)))
  return v*v*(3-2*v)
}

export function models(canvas,art,refresh){
  const renderer=new WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
  renderer.setPixelRatio(min(2,window.devicePixelRatio||1))
  const world=new Scene(),camera=new PerspectiveCamera(33,1,1,22000)
  const life=new Group(),turn=new Group(),pack=new Group()
  const rig=new Group(),shelf=new Group()
  world.add(turn)
  turn.add(rig)
  rig.add(life,pack,shelf)
  const key=new DirectionalLight(0xfff1db,1.62),rim=new DirectionalLight(0x87dcff,1.74)
  key.position.set(-.61,.89,1.2)
  rim.position.set(.76,.35,-.32)
  world.add(key,rim,new AmbientLight(0xfff8ff,1.62))
  const audio=createScanAudio(),ink=printRun(art,refresh)
  const bus={emit(){}} // The slider can scrub through the motion in silence.
  let play,time=0,enabled=true
  const tick=display({scene:shelf,track(){},art:ink,bus,portable:true,
    shop:{register(bank){play=bank.slots.find(slot=>slot.demo).demo}}})
  function begin(withSound,elapsed=0){
    time+=6.1
    tick(time)
    if(withSound)bus.emit=(_,notes)=>{
      const rest=notes.filter(([,t])=>t>=elapsed).map(([pitch,t,...parts])=>[pitch,t-elapsed,...parts])
      if(rest.length)audio.play(rest)
    }
    play()
    bus.emit=()=>{}
  }
  begin(false)
  const counter=shelf.children[0]
  counter.scale.setScalar(1)
  counter.rotation.y=0
  const front=stage.u*1000
  const displayOnly=counter.children.filter(node=>node.name!=='Deep Glow • plinth'&&node.name!=='Deep Glow • sliding geode')
  const trim=[new Plane(new Vector3(0,1,0),.02)]
  const cast=new MeshPhongMaterial({vertexColors:true,specular:0x687da1,shininess:33})
  const pin=samplePin(cast)
  life.add(pin.sample)

  // Reuse the live geometry and the same shared print texture for closeups.
  const lookup=name=>shelf.getObjectByName(name)
  function copy(name){
    const original=lookup(name)
    return new Mesh(original.geometry,original.material)
  }
  const boxes=minerals.map(p=>{
    const unit=new Group()
    unit.add(copy(p.id),copy(p.id+' • print'))
    rig.add(unit)
    return unit
  })
  // Lift the card off the right-hand face. At this distance use the
  // original JPEG itself in place of the small shared print sheet.
  const sleeve=new Group(),cover=new Mesh(new PlaneGeometry(126,126),new MeshBasicMaterial())
  const slide=new Mesh(new BoxGeometry(130,130,1.1),new MeshPhongMaterial({color:0xffde97}))
  cover.position.z=.6
  sleeve.add(slide,cover)
  sleeve.rotation.y=PI/2
  rig.add(sleeve)
  const gallery=new Map()
  function painting(model){
    if(!gallery.has(model)){
      const map=new TextureLoader().load(art[model],refresh)
      map.colorSpace=SRGBColorSpace
      gallery.set(model,map)
    }
    return gallery.get(model)
  }
  const card=new Group(),pet=copy('Plume Shard • blister')
  card.add(new Mesh(packedPin(cast,false),cast),copy(clasp.id+' • print'))
  pet.material=pet.material.clone()
  pet.material.opacity=.155
  pack.add(card,pet)

  function sound(on){
    enabled=on
    audio.setMuted(!on)
    if(on)audio.unlock()
  }
  function stop(){
    audio.setMuted(true)
    if(enabled)audio.setMuted(false)
  }
  function chime(mode,opening,from){
    stop()
    audio.unlock()
    if(mode==='stage')return begin(true,6*from)
    const notes=opening?[12,19,24]:[19,12,7]
    audio.play(notes.map((n,i)=>[n,.11*i,.62,.14,2500]))
  }

  const ray=new Raycaster()
  function pick(x,y){
    const rect=canvas.getBoundingClientRect()
    ray.setFromCamera(new Vector2(2*(x-rect.left)/rect.width-1,1-2*(y-rect.top)/rect.height),camera)
    const targets=[]
    rig.traverseVisible(node=>{if(node.isMesh)targets.push(node)})
    const hit=ray.intersectObjects(targets,false)[0]
    if(!hit)return
    if(shelf.visible){
      const name=hit.object.name
      const item=products.find(p=>name===p.id||name===p.id+' • print')
      if(item)return item
      if(name==='Plume Shard • blister')return clasp
    }
    return true
  }

  let lastWidth,lastHeight
  function draw({mode,item,value,yaw,pitch,zoom,wide}){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    if(w!==lastWidth||h!==lastHeight){
      lastWidth=w
      lastHeight=h
      renderer.setSize(w,h,false)
    }
    camera.aspect=w/h
    const stock=mode==='pack'?minerals.indexOf(item):-1
    shelf.visible=mode==='stage'
    life.visible=!shelf.visible&&stock<0
    pack.visible=mode==='pack'&&item===clasp
    boxes.forEach((box,i)=>box.visible=stock===i)
    sleeve.visible=false
    renderer.clippingPlanes=shelf.visible?trim:[]
    const lean=pitch*PI/180,angle=yaw*PI/180
    let width,height,radius
    turn.rotation.set(lean,angle,0,'XYZ')
    turn.position.y=0
    rig.position.set(0,0,0)
    if(shelf.visible){
      tick(time+6*value)
      for(const node of displayOnly)node.visible=wide
      counter.position.set(wide?0:-front,76,-1298)
      turn.position.y=wide?265:309
      rig.position.y=-turn.position.y
      width=wide?2840:850
      height=wide?1060:682
      radius=wide?270+abs(angle)*750:96
    }else if(stock>=0){
      // Rotate the box around its center. The broadside view then shows
      // the square painting on the actual side of the carton.
      const turnToCard=ease(value,0,.55),lift=ease(value,.55,.74),exit=ease(value,.7,1)
      if(lift){
        sleeve.visible=true
        sleeve.position.set(166+lift*34,176,-106)
        cover.material.map=painting(item.model)
      }
      boxes[stock].position.z=424*exit
      boxes[stock].visible=exit<1
      turn.rotation.x=lean*(1-turnToCard)
      turn.rotation.y=angle*(1-turnToCard)-PI/2*turnToCard
      rig.position.set(-lift*34,-205+29*turnToCard,102+4*turnToCard)
      width=462-256*exit
      height=494-315*exit
      radius=132+32*turnToCard
    }else{
      const reveal=pack.visible?ease(value,.64,.99):value
      pin.spread(reveal)
      pin.roseCut.rotation.z=reveal*PI
      if(pack.visible){
        // Clear the pin before sliding the cap. Move the pin forward
        // while still folded, then turn the rose and open the fan.
        const lift=ease(value,0,.18),slide=ease(value,.18,.43)
        const detach=ease(value,.42,.62),present=ease(value,.59,.93)
        card.visible=pet.visible=present<1
        card.position.x=-444*present
        pet.position.set(202*slide+214*present,0,62*lift)
        pin.sample.position.set(...roseSeat)
        pin.sample.position.z+=122*detach
        pin.sample.position.y+=64*present
        rig.position.set(0,-168+9*present,-18-122*present)
        width=334-136*present
        height=412-232*present
        radius=45-29*present
      }else{
        pin.sample.position.set(0,0,0)
        rig.position.y=40-15*reveal
        width=201
        height=153
        radius=12
      }
    }
    camera.position.set(0,turn.position.y,radius+max(height,width/camera.aspect)/(2*tan(camera.fov*PI/360)*zoom))
    camera.near=max(.3,camera.position.z*.02)
    camera.updateProjectionMatrix()
    renderer.render(world,camera)
  }
  return {draw,sound,pick,chime,stop}
}
