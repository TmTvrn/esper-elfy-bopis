import {makeAlbum} from './keepsake-album.js'
import {touchIntro,touchVisit} from './touch-visit.js'
import {shopView} from './shop-view.js'
import {guideAim,productGuide} from './product-guide.js'
import {cashier,atRegister} from './shop.js'
import {shelfStudy} from './post-stock.js'
import {rally} from './rally-route.js'
import {features} from './features.js'
import {performances} from './features-live.js'
import { addGamePreview } from './game-shelf.js'
import { jawbox } from './jawbox-site.js'
import { counterDispatch } from './counter-porters.js'
import { archiveMode } from './pickup-route.js'
import { presentStock, addStampPreviews } from './presentation.js'
import { addVendors } from './vendor-live.js'
import { solweftView, returnView } from './solweft.js'
import { solweftGame } from './solweft-game.js'
import { gardenCanopy, canopyView } from './garden-canopy.js'
import { gooMix } from './goo-mix.js'
import { mixView } from './goo-shelf.js'
import { patchbayView } from './patchbay.js'
import { patchbaySynth } from './patchbay-synth.js'
import { salvageLine } from './salvage-line.js'
import { salvageView } from './salvage.js'
import { listeningView } from './listening-table.js'
import { listeningSong } from './listening-table-song.js'
import { picnicSong } from './picnic-song.js'
import { addJawbox } from './jawbox.js'
import { visitorHelp } from './visitor-help.js'
import { starPostTraffic } from './shopper-parade.js'
import { lunaLine } from './luna-line.js'
import { skyRay } from './sky-ray.js'
import { addCollectibles } from './collectibles.js'
import { addMarbles } from './marble-run.js'
import { addFreightCar } from './freight-car.js'
import { freightShaft, inFreightCar } from './freight.js'
import { addLanternCar } from './lantern-car.js'
import { liftRide, inCar } from './lift.js'
import { shaft } from './lift-shaft.js'
import { addPrivacy } from './privacy.js'
import { washChimes } from './wash-chimes.js'
import { crewBalance } from './crew-balance.js'
import { addRotors } from './rotors.js'
import { addOperations } from './operations.js'
import {crewPost} from './crew-post.js'
import {lobbyPost} from './lobby-post.js'
import {forecourtPost} from './forecourt-post.js'
import { watchStore } from './renderer.js'
import { tour as showcases, tourKey, walks, wallStart, islandStart } from './tour.js'
import { addSpeedway } from './speedway.js'
import { stage, stops, sitePlaces, visitRooms } from './site.js'
import { musicBox } from './music.js'
import { figureStudy } from './figure-study.js'
import { addInspection, shelfAim } from './inspect.js'
import { WebGLRenderer } from 'three'
import { endcaps } from './endcaps.js'
import { bayShot, cartEye, frontShot, rearShot, endShot, mineralShot } from './shot-framing.js'
import { rearDisplays } from './rear-shelves.js'
import { makeEyeCamera, FIELD_OF_VIEW } from '../../../../game/src/render/cameras.js'
import { runGame, startError } from '../../../../game/src/run.js'
import { ShiftView } from '../../../../game/src/render/shift-view.js'
import { Order } from '../../../../game/src/game/order.js'
import { LabScene } from '../lab/render.js'
import { assetUrl } from '../lab/api.js'
import { buildFloor, viewPoint } from './plan.js'
import { levels, levelOf, rampAt, STEP } from './levels.js'
import { rampPoint } from './curve.js'
import { buildHall } from './hall.js'
import { furnish, mascots } from './signs.js'
import { addWonder } from './wonder.js'
import { addTrain } from './train.js'
import { addDirectory, directoryAddress } from './directory.js'
import { miniatures } from './miniatures.js'
import { addPickup } from './pickup.js'

const query = new URLSearchParams(location.search)
const archive=buildFloor()
const plan=archiveMode?archive:presentStock(archive)
const { world, bays, job }=plan
const byId = id => document.getElementById(id)
const walkId=query.get('walk')
const [collection,keys]=Object.hasOwn(walks,walkId)?walks[walkId]:['',[]]
const route=keys.map(key=>showcases.findIndex(s=>s.key===key))
const visitKey=tourKey(query.get('visit'))
const visitIndex=showcases.findIndex(s=>s.key===(visitKey||keys[0]))
const destination=showcases[visitIndex]
const visitRoom=Object.hasOwn(visitRooms,query.get('visit')) ? query.get('visit') : null
const firstStop=(destination||visitRoom)&&query.get('rally')==='1'?rally.findIndex(s=>s.key===visitKey):-1
const requestedToy=destination&&query.get('toy')
const otherArt = new Image()
otherArt.src = assetUrl('pack-study/2k/039-01.png')
document.title = 'BOPIS · The Wonder Wheel'
document.querySelector('.brand').textContent = '✦  Esper Elfy   /   The Wonder Wheel'
document.querySelector('.hero img').alt = 'Cosmic Sprout Night greenhouse kit'
document.querySelector('.hero b').textContent = '☾   ORDER #' + job.number
document.querySelector('.ticket strong').textContent = '☾  Cosmic Sprout'
document.querySelector('.ticket small').textContent = job.number + '   /   Tumbo'
byId('headline').textContent = 'Last one in the Attic!'
byId('brief').textContent = 'Two ramps up. One moonlit greenhouse left. Race to Hatchwood on floor 03 for Tumbo’s Night kit, or try reserve R1. Bring it down to staging, then to pickup 03.'
document.querySelector('footer').innerHTML = '<span><b>WASD</b> Move</span><span><b>Mouse / Trackpad / IJKL</b> Look</span><span><b>Shift</b> Run</span><span><b>Z</b> Precision</span><span><b>E / Click</b> Scan</span><span><b>Tab</b> Directory</span><span><b>Esc</b> Pause</span>'
const links = document.createElement('nav')
const rallyLink=document.createElement('a')
rallyLink.href=new URL('../rally/',import.meta.url)
rallyLink.textContent='Stamp Rally ↗'
links.append(rallyLink)
for(const [path,title] of [['../../research/index.html','Collector archive'],['../?lowmem','Display studies'],['../catalog/','Other concept crops']]) {
  const a=document.createElement('a')
  a.href=new URL(path,import.meta.url)
  a.textContent=title+' ↗'
  links.append(a)
}
byId('start').append(links)
const sceneIds=new Set(document.querySelector('meta[name="lab-scenes"]')?.content.split(','))
function scenePhoto(stop) {
  const id=String(stop.ref).padStart(3,'0')
  return sceneIds.has(id) ? new URL('../../media/scenes/'+id+'.jpg',import.meta.url) : null
}
if(destination){
  const photo=scenePhoto(destination)
  byId('start').classList.add('visitor')
  byId('headline').textContent=destination.name
  byId('brief').textContent='Explore store starts here on '+levels[destination.level].name+'. Aim at a figure and press E to inspect it. Press G for the next display.'+(photo?' Press H for concept art.':'')
  if(destination.key==='jawbox'){
    byId('brief').textContent='Choose Explore store. Watch the tooth curtains open on the miniature stage, then turn around for the Court of Fools.'+(photo?' Press H for concept art.':'')
  }
  if(route.includes(visitIndex)){
    byId('brief').textContent='Explore store starts the '+keys.length+'-stop walk. Press G to advance, Shift G to go back and E to inspect a toy. The number keys leave this walk.'
  }
  document.querySelector('.hero b').textContent='✦   '+(route.includes(visitIndex)?collection:levels[destination.level].name).toUpperCase()
  if(photo){
    const hero=document.querySelector('.hero img')
    hero.src=photo
    hero.alt=destination.name+' inspiration'
  }
}
if(visitRoom) {
  byId('start').classList.add('visitor')
  document.querySelector('.hero b').textContent='✦   STORE TOUR'
  byId('headline').textContent=visitRooms[visitRoom].name
  byId('brief').textContent=visitRoom==='lanternLift'
    ? 'Choose Explore store. Walk through the glass doors, then press 2 for the picnic balcony or 3 for the Attic. Look toward the wheel as you rise.'
    : visitRoom==='checkout'
    ? 'Choose Explore store. Press Q to face the snack shelf. Aim at a pack and press E to take it, then Q to visit the register. Press E to pay with play money.'
    : visitRoom==='tasting'
    ? 'Choose Explore store. Find the three wings above Thrum, then look for three colors of crisps and a cookie in a portal.'
    : visitRoom==='solweft'
    ? 'Choose Explore store. Find the sunrise across both cushions, then sidestep until the three garden rings form a single spiral.'
    : visitRoom==='listening'
    ? 'Choose Explore store. Listen as the violet tip adds notes and the pearl tip lifts them away.'
    : visitRoom==='patchbay'
    ? 'Choose Explore store. Face the synth, press E to play a chord, then step sideways and play again to hear it bend.'
    : visitRoom==='salvage'
    ? 'Choose Explore store. Follow one piece of scrap from the digging tray to the forklift.'
    : features[visitRoom]?.brief ?? (visitRoom==='cargo'
    ? 'Choose Explore store. Walk toward the shutter and press 2 or 3 inside. Leave through the same shutters and follow the aisle into the store.'
    : 'Choose Explore store to start here. Press O for the lift, Q for checkout, X for snacks or U for the pickup room.')
}
function describeStop(index){
  const {key,stop,hint}=rally[index]
  rallyLink.href=new URL('../rally/#'+key,import.meta.url)
  document.querySelector('.hero b').textContent='✦   STAMP RALLY   '+(index+1)+' / '+rally.length
  byId('headline').textContent=stop
  byId('brief').textContent='Choose Explore store. '+hint+' Press G to advance or Shift G to go back.'
  const hero=document.querySelector('.hero img')
  hero.src=new URL('../rally/cards/'+key+'-1.webp',import.meta.url)
  hero.alt=stop+' collector card'
}
if(firstStop>=0)describeStop(firstStop)
touchIntro({destination,room:visitRoom,rally:firstStop>=0})
const trial=document.createElement('button')
trial.id='pickup-start'
trial.dataset.mode='pickup'
trial.textContent='Three-stop pickup'
document.querySelector('.actions').after(trial)

const maxPixelRatio = query.has('detail') ? 1.5 : 1
const powerPreference = query.get('power') === 'high' ? 'high-performance' : 'low-power'

function createRenderer(canvas, { onDeviceLost } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference })
  const onContextLost = (event) => {
    event.preventDefault()
    console.error('Graphics device lost:', event)
    onDeviceLost?.(event)
  }
  canvas?.addEventListener?.('webglcontextlost', onContextLost)
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxPixelRatio))
  const dispose = () => {
    canvas?.removeEventListener?.('webglcontextlost', onContextLost)
    renderer.setAnimationLoop(null)
    renderer.dispose?.()
  }
  return { renderer, backendName: 'WebGL 2', dispose }
}

// Share the store renderer and textures while the game loop is asleep.
function menuView(scene, renderer, cover=makeEyeCamera()) {
  const menu=byId('start')
  cover.fov=61
  cover.position.set(0,1.98,5.6)
  cover.lookAt(0,5.88,20)
  if(visitRoom||firstStop>=0){
    const key=visitRoom||destination.key
    const {from,to}=views[({lanternLift:'balconyLift',garden:'canopy',goo:'mix'})[key]||key]
    cover.position.set(...from)
    cover.lookAt(...to)
  }
  // Several packs and logo sheets can finish between browser frames.
  // Draw their changes together, and never overwrite a newly started game.
  const visible=()=>!menu.hidden && innerWidth>=800 && innerHeight>=560
  let pending=false
  function paint() {
    pending=false
    if (!visible()) return
    cover.setViewOffset(innerWidth,innerHeight,-Math.round(innerWidth*.208),0,innerWidth,innerHeight)
    renderer.render(scene,cover)
    menu.classList.add('showcase')
  }
  function requestPaint() {
    if (pending || !visible()) return
    pending=true
    requestAnimationFrame(paint)
  }
  window.addEventListener('resize',requestPaint)
  new MutationObserver(requestPaint).observe(menu,{attributes:true,attributeFilter:['hidden']})
  requestPaint()
  return requestPaint
}

function setup({ scene, renderer, loop, cameras, controls, player, bus }) {
  const signs=[], displays=[...bays,...plan.extras]
  const roll=buildHall(scene,plan,(text,x,y,z,ry,w,h,bg='#211938',fg='#fff2d5')=>{
    signs.push({kind:'label',text,x,y:y-h/2,z,ry,w,h,bg,fg,rx:0,rz:0})
  })
  const race=addSpeedway(scene)
  const wheel=addWonder(scene,0,20), train=addTrain(scene)
  const lab = new LabScene(renderer, { scene, maxTex: query.has('detail') ? 1024 : 512, range: 14 })
  const tiles=miniatures(archive.bays)
  if(!archiveMode){
    addGamePreview(tiles)
    addStampPreviews(tiles)
  }
  furnish(lab, displays, signs, tiles)
  const track=watchStore(scene,lab,query,plan.extras)
  lobbyPost({scene,track})
  const privacy=addPrivacy(scene)
  const dew=washChimes(scene)
  const gimbrels=crewBalance(scene)
  const lantern=addLanternCar(scene), freight=addFreightCar(scene)
  const operations=addOperations(scene,plan.props,track)
  const spin=addRotors(scene,plan.accents,track)
  const cover=cameras.fixed||makeEyeCamera()
  const paint=cameras.fixed?undefined:menuView(scene,renderer,cover)
  operations.then(paint).catch(e=>console.error('Store props',e))
  const distant=lab.distantArt('display-lab/prints/00.webp',tiles).then(paint)
  distant.catch(e=>console.warn('Distant shelves',e))
  lab.setBillboards(!query.has('boxes'))
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches
  const crowd=starPostTraffic(scene,reduced,track)
  const shoppers=query.get('shoppers')
  const withTraffic=shoppers==='1'||(shoppers!=='0'&&(!cameras.fixed||['rush','post','departures'].includes(query.get('shot'))))
  crowd.enable(cameras.fixed && withTraffic)
  const music=musicBox({scene,player,bus,cameras,controls,reduced,stage})
  const moving=[]
  moving.push(listeningSong({scene,track,bus,player,controls,cameras,reduced}))
  moving.push(solweftGame({scene,track,player,reduced}))
  moving.push(gardenCanopy({scene,track,reduced}))
  moving.push(crewPost({scene,track,player,reduced}))
  moving.push(forecourtPost({scene,track,reduced}))
  moving.push(patchbaySynth({scene,track,bus,player,controls,cameras,reduced}))
  moving.push(salvageLine({scene,track,reduced}))
  const shop=cameras.fixed?null:shopView({player,cameras,bus,controls})
  moving.push(gooMix({scene,track,player,reduced,shop,bus}))
  const album=makeAlbum({bus,player,controls,reduced,shop},visitProduct)
  for(const perform of performances){
    const animate=perform({scene,track,bus,player,controls,cameras,reduced,shop,album})
    if(animate)moving.push(animate)
  }
  const vendors=addVendors(scene,track,moving,reduced).then(paint)
  vendors.catch(e=>console.error('Vendor displays',e))
  const theater=addJawbox(scene,track,moving,reduced).then(paint)
  theater.catch(e=>console.error('Jawbox Theater',e))
  const glide=skyRay(scene)
  const breathe=lunaLine(scene)
  const dispatch=counterDispatch(scene,job)
  const chime=picnicSong({scene,track,bus,player,controls,cameras})
  if(!reduced)moving.push(glide,breathe,chime,dispatch)
  addMarbles(scene,plan.accents,track,moving)
  const study=cameras.fixed?null:figureStudy(renderer,plan.extras,scene.userData.opaqueBacks)
  const view=()=>cameras.fixed||(byId('start').hidden?cameras.active:cover)
  const figures=addCollectibles(scene,plan.accents,track,paint,moving,study,query.get('cast'),view,requestedToy)
  figures.catch(e=>console.error('Wall artwork',e))
  if(requestedToy && study){
    // Wait for the requested toy only, at most 20 s. Keep startError's disabled button.
    const button=byId('browse')
    button.disabled=true
    Promise.race([figures.ready,new Promise(resolve=>setTimeout(resolve,20000))])
      .then(()=>{if(byId('begin').textContent!=='Unavailable')button.disabled=false})
  }
  const cast=mascots(scene,(name,obj,motion)=>{
    music.register(name,obj,motion)
    if(name!=='ollo')track(obj)
  },plan.poses).then(paint)
  cast.catch(e=>console.warn('Exhibit failed', e))
  addDirectory({player,bays,job,loop,cameras,bus,world,stations:plan.stations})
  byId('hud').hidden = true
  const canvas=byId('view')
  canvas.classList.toggle('tone-study', cameras.fixed && query.get('look') === 'gray')
  if (cameras.fixed && ['hatchwood','pickup'].includes(query.get('shot'))) {
    const shift = { active: true, practice: true, player, order: new Order(job), job }
    if(query.get("shot")==="pickup") Object.assign(shift.order,{phase:"bay",pickupElapsed:2})
    new ShiftView({ scene, shift, bus, art: document.querySelector('.hero img'), otherArt }).frame()
  }
  const eyeHeight=cameras.eyes.position.y
  const browse=document.createElement('div')
  browse.className='floor-browse'
  browse.hidden=true
  const shortcuts=visitorHelp(browse,bus,cameras)
  document.body.append(browse)
  let exploring=false, current=0, spot='', time=0, lastX=Infinity, lastY=Infinity, lastZ=Infinity
  const lanternRide=liftRide(player,reduced)
  const cargoRide=liftRide(player,reduced,freightShaft,inFreightCar)
  // Only one car can carry the player. The other waits at a landing.
  const currentRide=()=>cargoRide.target!==undefined||inFreightCar(player)?cargoRide:lanternRide
  const coach=makeEyeCamera()
  let ticket
  function leaveTrain() {
    if (!ticket) return
    if (cameras.active===coach) cameras.active=cameras.eyes
    browse.lastChild.textContent=shortcuts
    ticket=null
  }
  function boardTrain() {
    if (ticket) return leaveTrain()
    if (cameras.active!==cameras.eyes) return
    player.stop()
    ticket={end:time+train.lap, yaw:player.yaw, pitch:player.pitch}
    coach.aspect=cameras.eyes.aspect
    coach.updateProjectionMatrix()
    cameras.active=coach
    browse.lastChild.textContent='One lap around the atrium　·　F Return to the floor'
    bus.emit('sound','arrival')
  }
  loop.add({ fixedUpdate(dt){
    if(exploring && controls.active && cameras.active===cameras.eyes)crowd.step(dt,player)
    else if(cameras.fixed && !qa)crowd.step(dt)
    const ride=currentRide()
    if(ride.target===undefined)return
    ride.fixedUpdate(dt)
    if(ride.target===undefined)bus.emit('sound','arrival')
  }, frame(alpha,dt) {
    shop?.frame()
    if (cameras.active===cameras.overview) { music.frame(time,0); return }
    if (qa && cameras.fixed) dt=0
    if (!reduced || ticket) time+=dt
    if (ticket) {
      const input=controls.intent()
      if (cameras.active!==coach || time>=ticket.end || input.x || input.z) leaveTrain()
      else {
        player.yaw=ticket.yaw
        player.pitch=ticket.pitch
        train.ride(time,coach)
        browse.firstChild.textContent='✦   The Roof Wheel Express'
      }
    }
    crowd.draw(alpha)
    for(const pose of moving)pose(time)
    wheel(time,reduced); race(time); roll(time); spin(reduced?0:time); train.update(time); music.frame(time,dt)
    const p=ticket?coach.position:cameras.fixed?.isPerspectiveCamera?cameras.fixed.position:player
    privacy(p)
    dew(p,time,reduced)
    gimbrels(p,time,reduced)
    const ride=currentRide()
    const observer=cameras.fixed?p:player
    lantern(...lanternRide.pose(observer,alpha))
    const [height,lower,upper]=cargoRide.pose(observer,alpha)
    freight(height,lower+upper)
    if (lab.loading || lab.loadQueue.length || Math.hypot(lastX-p.x,lastY-p.y,lastZ-p.z)>.25) {
      lastX=p.x; lastY=p.y; lastZ=p.z
      lab.update(p)
    }
    if (exploring && !ticket) {
      const l=levelOf(player), r=rampAt(player)
      const riding=ride.target!==undefined
      const cargo=ride===cargoRide
      const liftName=cargo?freightShaft.name:'Lantern Lift'
      const aboard=cargo||inCar(player)
      const atDock=Math.abs(player.x-freightShaft.x)<1.7 && Math.abs(player.z-freightShaft.z)<4
      const byLift=Math.abs(player.x-shaft.x)<1.2 && Math.abs(player.z-shaft.z)<2.6
      const touch=controls.pointerLook.mode==='touch'
      const floorChoice=touch?'Choose a floor':'1 The Station   ·   2 The Loop   ·   3 The Attic'
      const help=riding ? 'Look around as you ride. The doors open on arrival.'
        : aboard ? floorChoice+'   ·   Exit toward '+(cargo?'the shutters':l?'the front windows':'the wheel')
        : touch&&atDock ? 'Walk through the shutters to choose a floor.'
        : touch&&byLift ? 'Walk into the Lantern Lift to choose a floor.'
        : atDock ? 'Walk toward the shutter. Inside, choose 1, 2 or 3.'
        : byLift ? 'Enter the Lantern Lift and choose a floor with 1, 2 or 3.'
        : rallyAt>=0 ? (touch?'Toys to advance   ·   ':'G Next   ·   Shift G Back   ·   ')+rally[rallyAt].hint : shortcuts
      if(browse.lastChild.textContent!==help)browse.lastChild.textContent=help
      const address=directoryAddress(player)
      // A tour stop can be just inside another department's pickup zone.
      const view=showcases[display]
      const caption=view && Math.hypot(view.x-player.x,view.y-player.y,view.z-player.z)<.8 ? view.name : spot
      const [gallery,...details]=(caption||'').split(' • ')
      const local=address.endsWith('   '+gallery)||address===gallery?details.join(' • '):caption
      const badge=rallyAt>=0?'Stamp Rally   '+(rallyAt+1)+'/'+rally.length+'   ·   '
        : walking?collection+'   '+(route.indexOf(display)+1)+'/'+route.length+'   ·   ':''
      const text=riding?liftName+'   →   '+levels[ride.target].name
        : aboard?(cargo?address:address+'   /   '+liftName)
        :r?'Sky ramp   /   '+levels[r.i].name+'   ↔   '+levels[r.i+1].name:badge+address+(local?'   /   '+local:'')
      if (browse.firstChild.textContent!==text) browse.firstChild.textContent=text
    }
  } })
  const qa=query.get('qa')==='1'
  let pilot
  if(qa) import('./qa.js').then(({attachQA})=>attachQA({renderer,scene,lab,cameras,player,bus,loop,views,
    assets:[distant,figures,cast,operations,theater,vendors],pilot})).catch(e=>console.error('QA bridge',e))
  if (cameras.fixed) return
  addInspection({player,controls,cameras,bays:displays,bus,loop,lab,study,shop})
  const status=document.createElement('div')
  status.className='floor-mode'
  status.setAttribute('role','status')
  document.body.append(status)
  let hide
  function toast(text) {
    status.textContent=text
    clearTimeout(hide)
    hide=setTimeout(()=>{status.textContent=''},1600)
  }
  function moveTo(x,y,z,yaw,pitch) {
    Object.assign(player,{x,y,z,yaw,pitch})
    player.stop()
    cameras.active=cameras.eyes
    spot=''
  }
  function visit(number) {
    current=(number-1+bays.length)%bays.length+1
    const b=bays.find(b=>Number(b.id)===current)
    const {x,y,z,yaw,pitch}=shelfAim(b,viewPoint(b),cameras.eyes.position.y,lab.sprites.visible)
    moveTo(x,y,z,yaw,pitch)
    spot=b.id+' · '+b.title
  }
  function landing(level) {
    moveTo(0,level*STEP,level===2?5.55:level?5.15:.59,Math.PI,[.116,.01,-.25][level])
    current=[0,8,22][level]
  }
  bus.on('start', ({mode})=>{
    byId('start').classList.remove('fulfilled')
    leaveTrain()
    lanternRide.cancel()
    cargoRide.cancel()
    exploring=mode==='browse'
    crowd.enable(exploring&&withTraffic)
    cameras.eyes.position.y=eyeHeight
    canvas.classList.remove('tone-study')
    byId('hud').hidden=!query.has('debug')||!exploring
    if(exploring) {
      display=tour=-1
      beforeGuide=null
      walking=route.includes(visitIndex)
      rallyAt=firstStop
      if(rallyAt>=0)describeStop(rallyAt)
      if(destination){
        lookAtDisplay(visitIndex)
        if(requestedToy){
          const aim=study.focus(destination,requestedToy,eyeHeight,displays,lab.sprites.visible)
          if(aim)Object.assign(player,aim)
        }
      }else if(visitRoom)jump(places[visitRoom])
      else landing(0)
    }
    else player.pitch=.15
  })
  bus.on('sensitivity',value=>toast('Look speed  '+value+'%'))
  bus.on('session:complete',()=>byId('start').classList.add('fulfilled'))
  pilot=addPickup({player,controls,cameras,displays,bus,loop,lab,world,scene})
  bus.on('action',action=>{
    if(action==='toggleColor') canvas.classList.toggle('tone-study')
    if(action==='scan'||action==='toggleView') leaveTrain()
  })
  bus.on('area:changed',zone=>{
    if(!exploring) return
    spot=zone?.name||''
    if(/^\d\d/.test(spot)) current=Number(spot.slice(0,2))
  })
  let tour=-1, display=-1, walking=false, rallyAt=-1
  const ref=document.createElement('figure')
  ref.className='reference'
  ref.hidden=true
  ref.innerHTML='<img><figcaption></figcaption>'
  document.body.append(ref)
  function showRef(){
    const s=showcases[Math.max(0,display)], id=String(s.ref).padStart(3,'0')
    const photo=scenePhoto(s)
    const image=ref.firstChild
    image.hidden=!photo
    if(photo){
      image.src=photo
      image.alt=s.name+' reference'
    }else image.removeAttribute('src')
    const caption=photo?s.name:'Reference unavailable on this device'
    ref.lastChild.textContent=id+'   /   '+caption+'    ·    H Close'
  }
  function lookAtDisplay(index) {
    display=index
    const exhibit=showcases[index]
    moveTo(exhibit.x,exhibit.y,exhibit.z,exhibit.yaw,exhibit.pitch)
    if(!ref.hidden)showRef()
    spot=exhibit.name
  }
  function jump(stop) {
    leaveTrain()
    tour=stops.indexOf(stop)
    moveTo(stop.x,stop.y??0,stop.z,stop.yaw,stop.pitch)
    shop.eyeChange(eyeHeight,cameras.eyes.position.y)
    spot=stop.name
  }
  function checkoutStop(){
    if(shop.count)return atRegister(player)?places.chill:cashier
    const atCounter=player.y<.25&&Math.hypot(player.x-places.checkout.x,player.z-places.checkout.z)<4
    const byShelf=Math.hypot(player.x-places.chill.x,player.z-places.chill.z)<.18
    return atCounter&&!byShelf?places.chill:places.checkout
  }
  let beforeGuide
  function visitProduct(target){
    const eye=cameras.eyes.position.y
    if(target==='back'){
      const saved=beforeGuide
      beforeGuide=null
      moveTo(saved.x,saved.y,saved.z,saved.yaw,saved.pitch)
      shop.eyeChange(saved.eye,eye)
      ;({spot,tour,display,walking,rallyAt,current}=saved)
      return
    }
    // Keep one return address while hopping among aisles, including the
    // original display walk or stamp rally. The basket follows the visitor.
    const {x,y,z,yaw,pitch}=player
    beforeGuide??={x,y,z,yaw,pitch,eye,spot,tour,display,walking,rallyAt,current}
    display=rallyAt=-1
    walking=false
    if(target==='checkout')return jump(cashier)
    jump(target.stop)
    Object.assign(player,guideAim(target,eye))
  }
  const openGuide=productGuide({pointer:controls.pointerLook,shop,visit:visitProduct,bus})
  browse.querySelector('[aria-controls="product-guide"]').onclick=()=>navigate('Guide')
  touchVisit({bus,controls,cameras,loop,navigate,cartHeight:()=>cameras.eyes.position.y===cartEye,
    lift(){
      if(!inCar(player)&&!inFreightCar(player))return -1
      return currentRide().target===undefined?levelOf(player):'riding'
    },
    checkout(){
      const next=checkoutStop()
      return next===cashier?'Register':next===places.chill?'Snacks':'Checkout'
    }
  })
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
    // The guide focuses search on desktop. Do not type the opening Q
    // into that newly focused field.
    if(exploring&&controls.active&&e.shiftKey&&e.code==='KeyQ')e.preventDefault()
    navigate(e.code,e.shiftKey)
  })
  function navigate(code,backward=false){
    if(!controls.active)return
    if(exploring) {
      const ride=currentRide()
      if(ride.target!==undefined)return
      if(code==='Guide'||code==='KeyQ'&&backward){
        if(cameras.active!==cameras.eyes)return
        shop.dismiss()
        return openGuide(!!beforeGuide,levelOf(player),beforeGuide&&levelOf(beforeGuide))
      }
      if(rallyAt>=0){
        if(code==='KeyG'){
          ref.hidden=true
          display=-1
          rallyAt=(rallyAt+(backward?-1:1)+rally.length)%rally.length
          jump(places[rally[rallyAt].key])
          describeStop(rallyAt)
          return
        }
        if(/^(Key[NFUXQO]|Digit[1-9]|BracketLeft|BracketRight)$/.test(code))rallyAt=-1
      }
      if(!ticket&&(inCar(player)||inFreightCar(player))&&/^Digit[1-3]$/.test(code)){
        if(cameras.active!==cameras.eyes)return
        ref.hidden=true
        walking=false
        display=-1
        spot=''
        if(!ride.begin(+code.at(-1)-1))toast('Already on '+levels[levelOf(player)].name)
        return
      }
      if(code==='Digit0'){
        crowd.enable(!crowd.enabled)
        toast(crowd.enabled?'Star Post   ·   Shoppers visible':'Star Post   ·   Shoppers hidden')
        return
      }
      if(code==='KeyH'){
        if(cameras.active!==cameras.eyes)return
        if(display<0){
          const distance=s=>Math.hypot(s.x-player.x,s.z-player.z,4*(s.y-player.y))
          display=showcases.reduce((best,s,i)=>distance(s)<distance(showcases[best])?i:best,0)
        }
        ref.hidden=!ref.hidden
        if(!ref.hidden)showRef()
        return
      }
      if(['KeyG','Digit8','Digit9'].includes(code)){
        leaveTrain()
        if(walking&&code==='KeyG'){
          const next=(route.indexOf(display)+(backward?-1:1)+route.length)%route.length
          lookAtDisplay(route[next])
          return
        }
        walking=false
        const lo=code==='Digit8'?wallStart:code==='Digit9'?islandStart:0
        const hi=code==='Digit8'?islandStart:showcases.length
        display=display<lo||display>=hi ? (backward?hi-1:lo) : lo+(display-lo+(backward?-1:1)+hi-lo)%(hi-lo)
        lookAtDisplay(display)
        const exhibit=showcases[display]
        toast(exhibit.name+'   ·   '+(display+1)+' / '+showcases.length+'   ·   Atlas '+String(exhibit.ref).padStart(3,'0'))
        return
      }
      if(/^(Key[NFUXQO]|Digit[1-7]|BracketLeft|BracketRight)$/.test(code)) {
        ref.hidden=true
        walking=false
        display=-1
      }
      if(code==='Tab')ref.hidden=true
      if(code==='KeyU') return jump(places.holding)
      if(code==='KeyO') return jump(places.lanternLift)
      if(code==='KeyQ'){
        shop.dismiss()
        return jump(checkoutStop())
      }
      if(code==='KeyX') return jump(places.snacks)
      if(code==='KeyN') return jump(stops[(tour+1)%stops.length])
      if(/^Digit[4-7]$/.test(code)) return jump([places.show,places.lot,places.crew,places.dock][Number(code.at(-1))-4])
      if(code==='KeyF') return boardTrain()
      if(['BracketLeft','BracketRight','Digit1','Digit2','Digit3','KeyC'].includes(code)) leaveTrain()
      if(code==='BracketLeft') visit((current||1)-1)
      if(code==='BracketRight') visit(current+1)
      if(/^Digit[1-3]$/.test(code)) landing(+code.at(-1)-1)
      if(code==='KeyC'&&cameras.active===cameras.eyes){
        const y=cameras.eyes.position.y,next=y===eyeHeight?cartEye:eyeHeight
        shop.eyeChange(y,next)
        cameras.eyes.position.y=next
      }
    }
    if(code==='KeyB') {
      lab.setBillboards(!lab.sprites.visible)
      toast(lab.sprites.visible?'Turning package fronts':'Solid cartons')
    }
  }
  bus.on('control:active',active=>{
    browse.hidden=!active||!exploring
    if(!active) { ref.hidden=true; status.textContent=''; leaveTrain() }
  })
}
const top=STEP*2
const bend=rampPoint(0,16.3)
const views = {
  assortment:shelfStudy,
  cometClock:{from:[-44.61,1.62,11.025],to:[-44.7,3.536,14.82]},
  tare:{from:[-34.821,1.62,31.871],to:[-30.55,3.58,31.5]},
  bolt:{from:[0,1.42,.55],to:[0,2.15,6.22]},
  parade: {from:[0,1.5,27.1],to:[0,2.16,34]},
  arcade: {from:[0,STEP+1.5,26.9],to:[0,STEP+2.1,34]},
  skyline: {from:[0,top+1.65,4.4],to:[0,top+1.95,0]},
  signalAisle:{from:[-27.3,STEP+1.62,34],to:[-27.3+Math.sin(Math.PI/12),STEP+1.62,34+Math.cos(Math.PI/12)]},
  tailLift:{from:[-31,1.62,52],to:[-39,1.11,52]},
  picnic:{from:[-3.71,STEP+1.37,3.42],to:[-.2,STEP+1.45,1.24]},
  receivingGate:{from:[-34.8,1.62,39.15],to:[-31.9,1.87,42.6]},
  porthole:{from:[-33.72,STEP+1.62,40.86],to:[-39,STEP+2.27,41.41]},
  bells:{from:[-38.52,STEP+1.62,41.47],to:[-42.28,STEP+2.26,41.45]},
  'plush-head':{from:[-4.88,2*STEP+1.62,26.51],to:[-4.88,2*STEP+2.06,30.42]},
  forest:{from:[23.069,2*STEP+1.62,28.786],to:[28.149,2*STEP+4.319,28.951]},
  glider:{from:[-35.17,STEP+1.62,44.52],to:[-37,STEP+3.35,41.36]},
  cargoLoop:{from:[-26.9,STEP+1.62,40.6],to:[-35.2,STEP+2.52,40.63]},
  moonPalace:{from:[-34.37,top+1.62,41.26],to:[-41.82,top+3.13,41.55]},
  court:{from:[-35.71,top+1.62,44.55],to:[-38.53,top+2.91,37.89]},
  cargoAttic:{from:[-31.9,top+1.62,41.39],to:[-38.9,top+1.82,38.83]},
  cargoRide:{from:[-31.9,1.62,43.17],to:[-31.9,1.41,45.6]},
  compass:{from:[0,STEP+1.62,24.2],to:[0,6.52,20]},
  lookout:{from:[0,STEP+1.62,25.51],to:[0,STEP+1.26,20]},
  bend:{base:bend.y,from:[bend.x,bend.y+1.62,bend.z],to:[1.83,6.97,24.52]},
  sweep:{from:[.34,STEP+1.62,30.38],to:[0,STEP+1.55,21.85]},
  lantern:{from:[2.24,1.62,9.85],to:[6.35,2.75,7.4]},
  balconyLift:{from:[6.35,STEP+1.62,2.31],to:[6.35,STEP+1.86,6.4]},
  // The lift crest. The car parks on the camera's floor, so each view
  // frames it at one height: 01 past the crane arm, 02 and 03 across the
  // atrium from the rear rail. Add &eye=cart for cart height.
  liftCrest:{from:[3.4,2.4,9.4],to:[6.35,3.05,7.42]},
  liftCrestLoop:{from:[6.35,STEP+1.62,26.4],to:[6.35,STEP+3.0,7.42]},
  liftCrestAttic:{from:[6.35,top+1.62,26.4],to:[6.35,top+3.0,7.42]},
  moth:{from:[6.35,STEP+1.62,5.165],to:[6.35,STEP+2.56,0]},
  atticExit:{from:[6.35,top+1.62,5.174],to:[6.35,top+2.47,0]},
  lanternView:{from:[6.35,STEP+1.62,7.42],to:[0,STEP+1.89,20]},
  solar:{from:[-47.75,1.62,5.75],to:[-47.75,1.69,4]},
  lunar:{from:[-43.25,1.62,5.75],to:[-43.25,1.69,4]},
  pond:{from:[15.25,1.53,3.99],to:[15.25,1.24,.62]},
  westLot:{from:[-74,1.62,-17],to:[-61,1.89,-9]},
  crewGate:{from:[-33.8,1.62,-5],to:[-34.2,1.91,0]},
  crossing:{from:[9.6,1.62,-12.3],to:[7.85,1.39,0]},
  freightRoad:{from:[-60,1.62,52],to:[-48,2.19,52]},
  folds:{from:[-9.6,1.415,11.49],to:[-9.6,1.375,8.8]},
  seal:{from:[-8.09,1.835,10.192],to:[-9.6,1.31,9.11]},
  rush:{from:[-9.47,1.28,5.15],to:[-9.63,1.41,8.74]},
  post:{from:[-7.61,1.61,12.84],to:[-9.6,2.14,8.8]},
  exit:{from:[0,1.62,14.69],to:[0,3.12,1]},
  counterWalk:{from:[-.48,1.65,4.07],to:[-4.92,.54,2.66]},
  departures:{from:[-4.54,1.26,1.71],to:[-7.73,1.04,3.51]},
  till:{from:[-7.1,1.53,10.89],to:[-9.38,1.39,8.77]},
  dryRack: {from:[-34.99,1.62,13.04],to:[-31.37,1.46,13.08]},
  coldHold: {from:[-33.6,1.62,13.04],to:[-37.29,1.56,13.16]},
  carryout: {from:[-34.9,1.62,17.12],to:[-30.2,1.54,17.04]},
  palletJack: {from:[-34.6,1.62,39.35],to:[-37.04,.74,37.78]},
  staffEntry: {from:[-26.1,1.62,4.7],to:[-30,2.12,4.7]},
  pickup: {from:[-8,1.64,5.6],to:[-7.1,1.68,1]},
  hatchwood: {from:[-1.15,top+1.52,28.75],to:[0,top+1.34,31.55]},
  cart: {from:[0,top+.95,33.75],to:[0,top+1.3,36.5]},
  midway: {from:[-4.4,1.66,8.3],to:[1.6,5.3,20]},
  gate: {from:[0,1.65,3.58],to:[0,5.26,20]},
  loop: {from:[-3.1,STEP+1.65,4.95],to:[0,6,20]},
  attic: {from:[4.1,top+1.65,5.58],to:[0,7.1,20]},
  toys: {from:[15.6,1.65,7],to:[18.25,1.85,18]},
}
const places={...sitePlaces}
for(const stop of showcases)places[stop.key]=stop
for(const [key,{x,z,y=0,yaw,pitch}] of Object.entries(places)){
  views[key]={from:[x,y+1.62,z],to:[x-Math.sin(yaw),y+1.62+Math.tan(pitch),z-Math.cos(yaw)]}
}
// Back the still camera up to the edge of the Alpine Express plinth so
// the lintel fits. The walk-in stop stays in the middle of the cart aisle.
views.lanternLift={from:[shaft.x,1.62,10.84],to:[shaft.x,2.183,8.54]}
views.listening=listeningView
views.solweft=solweftView
views.canopy=canopyView
views.mix=mixView
views.patchbay=patchbayView
views.salvage=salvageView
for(const [key,item] of Object.entries(features))if(item.view)views[key]=item.view
views.solweftReturn=returnView
const atCart=query.has('shot') && query.get('eye')==='cart'
for(const b of bays) {
  const sign=plan.extras.find(e=>e.level===b.level&&e.x===b.x&&e.z===b.z&&e.title===b.title)
  views['bay'+b.id]=bayShot(b,viewPoint(b),sign,FIELD_OF_VIEW,atCart)
  const key='front'+Number(b.id)
  if(views[key])views[key]=frontShot(b,views[key],sign,FIELD_OF_VIEW,atCart)
  const rear=rearDisplays.find(([id])=>id===Number(b.id))?.[1]
  if(rear&&views[rear])views[rear]=rearShot(b,views[rear],sign,FIELD_OF_VIEW,atCart)
  for(const end of endcaps)if(end.dept===Number(b.id)){
    const [key]=end.shot
    if(views[key])views[key]=endShot(end,views[key],sign,FIELD_OF_VIEW,atCart)
  }
}
// Translate both points together to preserve each shot’s chosen pitch. The
// cart comparison applies to named shots only. Explore keeps its C toggle.
if(atCart){
  views.minerals=mineralShot(views.minerals)
  for(const [key,view] of Object.entries(views)){
    const {from,to,base}=view
    const floor=base??levelOf({y:from[1]})*STEP
    const drop=from[1]-floor-cartEye
    views[key]={...view,from:[from[0],from[1]-drop,from[2]],to:[to[0],to[1]-drop,to[2]]}
  }
  views.listening.to[1]=1.12
  views.tasting.to[1]=cartEye+.20
}
if(views.jawbox)views.thirdVoice={from:[jawbox.x,8,jawbox.z+2.15],to:[jawbox.x,8.04,jawbox.z+.57]}

async function play(){
  if(['hatchwood','pickup'].includes(query.get('shot'))) await Promise.allSettled([document.querySelector('.hero img')?.decode?.(),otherArt.decode()])
  await runGame({ world,job,views,createRenderer,setup,otherArt,colorBrowse:true,maxPixelRatio })
}
play().catch(startError)
