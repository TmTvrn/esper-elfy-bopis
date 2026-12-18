import {
  AdditiveBlending,Box3,CanvasTexture,DefaultLoadingManager,DirectionalLight,Group,
  HemisphereLight,Mesh,MeshPhongMaterial,OrthographicCamera,
  Scene,Vector3,WebGLRenderer
} from 'three'
import {createScanAudio} from 'audio'
import {products,tiles} from 'floor/monster-feature.js'
import {inhabitants} from 'floor/monster-marsh.js'
import {dyes,workshop,seconds,riders} from './workshop.js'

const $=id=>document.getElementById(id)
const canvas=$('view'),cards=[...document.querySelectorAll('.card')]
const {PI,min,max,abs,sin,cos}=Math
const spins=[-.20,.18,-.22,-.16],pitches=[.125,.25,.246,.14]
const shades=['#ffb34d','#ff86b2','#cbfa56','#73ffe4']
const boxes=['carton','tub','pouch']
const measurements=['417 × 538 × 227 mm','300 × 200 mm','120 × 160 × 40 mm']
const holdAt=[.494,.537,.66,.521]

// The display light skims a pressed ripple on the laminate. Keep the shared
// printed ink and UVs unchanged so the pinched edges follow the pouch.
function foil(pouch){
  const geometry=pouch.getObjectByName('Swamp Club print').geometry.clone()
  const {position,uv}=geometry.attributes
  const edge=(tiles.bag[0]+tiles.bag[2])/2048
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i)
    // The back still catches glints, but has no emboss under the fine type.
    uv.setXY(i,uv.getX(i)>edge?0:x/120+.5,y/160)
  }
  geometry.computeVertexNormals()
  const paper=document.createElement('canvas')
  paper.width=480;paper.height=640
  const g=paper.getContext('2d')
  g.fillStyle='#000'
  g.fillRect(0,0,paper.width,paper.height)
  g.scale(4,4)
  g.filter='blur(2px)'
  g.strokeStyle='#fff';g.lineWidth=1.45
  for(let i=0;i<3;i++){
    g.beginPath()
    g.ellipse(60,135,15+13*i,3+4.2*i,0,0,2*PI)
    g.stroke()
  }
  g.fillStyle='#fff'
  g.beginPath()
  g.moveTo(60,98)
  g.bezierCurveTo(61,106,71,111,71,117)
  g.bezierCurveTo(71,131,49,131,49,117)
  g.bezierCurveTo(49,111,59,106,60,98)
  g.fill()
  for(const [x,y,r] of [[24,106,3],[35,114,1.5],[86,108,4],[95,99,2.5],[98,113,1.1]]){
    g.beginPath()
    g.arc(x,y,r,0,2*PI)
    g.fill()
  }
  // A matte spot over the wordmark keeps the brightest reflection out
  // of the title. The unprinted lower fold gets the full gloss.
  const mask=document.createElement('canvas')
  mask.width=2;mask.height=64
  const m=mask.getContext('2d'),fade=m.createLinearGradient(0,22,0,35)
  fade.addColorStop(0,'#686868')
  fade.addColorStop(1,'#fff')
  m.fillStyle=fade
  m.fillRect(0,0,2,64)
  const sheen=new MeshPhongMaterial({
    specularMap:new CanvasTexture(mask),
    color:0x071409,specular:0xa7c987,shininess:34,transparent:true,opacity:.54,
    blending:AdditiveBlending,bumpMap:new CanvasTexture(paper),bumpScale:1.08,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2
  })
  const coating=new Mesh(geometry,sheen)
  coating.name='Pressed dew ripple'
  pouch.add(coating)
}

function launch(){
  const renderer=new WebGLRenderer({canvas,antialias:true,alpha:true})
  const scene=new Scene(),pivot=new Group()
  const camera=new OrthographicCamera(-1,1,1,-1,1,7200)
  scene.add(pivot,new HemisphereLight(0xfff5fa,0xfec6e3,1.65))
  for(const [x,y,z,c,power] of [[-1.5,2.5,1.6,0xfff2de,1.84],[1,1.8,-2,0xc0fcff,2.2],[2,-.15,1,0xcac1ff,.52]]){
    const lamp=new DirectionalLight(c,power)
    lamp.position.set(x,y,z)
    scene.add(lamp)
  }
  let audio=false,still=matchMedia('(prefers-reduced-motion: reduce)').matches
  let station=0,box=false,angle=0,pitch=0,seen=false,active=null,frame=0
  let art=null,drag=null
  const sound=createScanAudio()
  const lab=workshop(cue=>{if(audio)sound.play(cue)})
  const {samples,packages,count}=lab
  foil(packages[2])
  const extents=packages.map(obj=>new Box3().setFromObject(obj))
  const busy=value=>$('play').setAttribute('aria-busy',String(value))
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(w<1||h<1)return
    if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio())){
      renderer.setSize(w,h,false)
    }
    let width,low,high
    if(box){
      // Reframe a package around its own centre. Back panels and undersides
      // stay legible, even on a narrow phone inside the showroom.
      const extent=extents[station],size=extent.getSize(new Vector3())
      width=size.x*abs(cos(angle))+size.z*abs(sin(angle))
      const depth=size.z*abs(cos(angle))+size.x*abs(sin(angle))
      low=extent.min.y*cos(pitch)-depth*.5*abs(sin(pitch))
      high=extent.max.y*cos(pitch)+depth*.5*abs(sin(pitch))
    }else{
      // Use the full range of movement rather than following the bouncing
      // specimen. The camera never zooms or pans when a spring releases.
      const r=[161,333,265,224][station],height=[330,479,524,419][station]
      const reach=[58,218,218,116][station]
      width=2*r
      low=-r*(.187*cos(pitch)+sin(pitch))
      high=max(r*sin(pitch),height*cos(pitch)+reach*sin(pitch))
    }
    const pad=box?1.137:1.061,span=max((high-low)*pad,width*h/w*pad),x=span*w/h/2
    const target=(high+low)*.5
    camera.left=-x;camera.right=x
    camera.bottom=target-span/2;camera.top=target+span/2
    camera.position.set(0,2850*sin(pitch),2850*cos(pitch))
    camera.lookAt(0,0,0)
    camera.updateProjectionMatrix()
    pivot.rotation.y=angle
    renderer.render(scene,camera)
  }
  function reset(side='default'){
    angle=side==='back'?PI:side==='front'||side==='high'?0:box ? -.223 : spins[station]
    pitch=side==='high'?1.494:side==='front'||side==='back'?box?0:.104:box ? .135 : pitches[station]
    draw()
  }
  function turn(dx,dy){
    angle+=dx
    pitch=max(box?-1.567:.006,min(1.567,pitch+dy))
    draw()
  }
  function brand(){
    const c=$('brand'),name=$('name')
    // Reuse the shelf texture directly, including both sculpted marks.
    c.hidden=!art||station===3
    name.hidden=!c.hidden
    if(c.hidden)return
    const [x,y,w,h]=[tiles.title,[1616,201,358,96],tiles.mark][station]
    c.width=w
    c.height=h
    const ctx=c.getContext('2d')
    ctx.drawImage(art,x,y,w,h,0,0,w,h)
    if(station===1){
      ctx.globalCompositeOperation='destination-in'
      ctx.beginPath()
      ctx.roundRect(2,2,w-4,h-4,48)
      ctx.fill()
    }
  }
  function caption(){
    const i=station,n=count[i]
    const text=box?[
      'Find the spare crest and its spring through the carton window.',
      'Look at the lid, then drag to trace the raised letters across the tub.',
      'Turn the pouch. Can you spot all four creatures tucked into the lettering?'
    ][i]:[
      n%2?'The coral spring clicks into place. Try folding it back into the arch.':
        still?'Pop up the blue crest to find the coral spring hidden in the arch.':
        'Pop the crest up. Watch for a wink as the hidden spring unfolds.',
      n?dyes[n%4]+' curls! Press again to grow a new color.':'Close the spiral lid and watch three curls spring from the soil.',
      n?riders[(n-1)%4]+' caught a drop. Turn the wheel to meet the next one.':
        'Give the wheel a turn to see who catches the next drop of dew.',
      dyes[lab.color]+' curls carry the '+inhabitants[lab.passenger].toLowerCase()+'. Try all 16 pairs.'
    ][i]
    const call=box?'Try the toy':[
      n%2?'Fold the crest':'Pop the crest','Press the lid','Catch a drop',still?(n%2?'Lower':'Lift'):'Bounce'
    ][i]
    $('name').textContent=i===3?'The Hitchhiker':products[i].name
    $('tag').textContent=box?measurements[i]+' · $'+products[i].price:
      ['01   /   Letter lab','02   /   Spiral press','03   /   Pocket marsh','Bonus   /   Mix your own'][i]
    $('desc').textContent=text
    $('do').textContent=call
    $('label').textContent=i===3?'Rider':box?'Flip it':'See the '+boxes[i]
    $('play-icon').setAttribute('href',i===3?'#spark':'#push')
    $('inspect-icon').setAttribute('href',box?'#turn':i===3?'#mix':'#box')
    $('color').hidden=i!==3
    $('color').title='Dye the curls '+dyes[(lab.color+1)%4].toLowerCase()
    $('inspect').title=i===3?'Try the '+inhabitants[(lab.passenger+1)%4].toLowerCase():box?'Turn the package over':'Inspect the package'
    $('play').title=box?'Return to the bench':still?'Press E to play':'Hold to pause the action, release to finish'
    for(let j=0;j<cards.length;j++){
      cards[j].setAttribute('aria-pressed',String(j===i))
      cards[j].dataset.done=count[j]?'yes':'no'
    }
    const total=count.slice(0,3).filter(Boolean).length
    $('bonus').disabled=!lab.unlocked()
    $('bonus').dataset.new=lab.unlocked()&&!seen?'yes':'no'
    const left=3-total
    const ticket=left===3?'Try all three toys to unlock Mix.':left>0?
      left+' more '+(left===1?'toy':'toys')+' to unlock Mix.':seen?
        'Mix any time. The riders and colors are yours.':'Mix is open! Combine the three toys.'
    if($('ticket').textContent!==ticket)$('ticket').textContent=ticket
  }
  function finish(){
    if(!active)return
    cancelAnimationFrame(frame)
    lab.advance(seconds)
    if(station===3&&still)lab.lift(count[3]%2)
    active=null
    busy(false)
    draw()
    caption()
  }
  function setMode(i,packed=false){
    if(cards[i].disabled)return
    finish()
    station=i
    box=packed
    seen=seen||i===3
    document.body.dataset.mode=box?'box':'play'
    document.body.dataset.bench=i
    document.body.style.setProperty('--accent',shades[i])
    canvas.setAttribute('aria-label',box?
      'Drag or use the arrow keys to turn the package. Tap to flip it.':
      'Drag or use the arrow keys to turn the toy. Tap or press E to play.')
    pivot.clear()
    pivot.add(box?packages[i]:samples[i])
    brand()
    caption()
    reset()
  }
  function run(now){
    if(!active)return
    const elapsed=max(0,(now-active.start)/1000)
    if(elapsed>=seconds&&!active.hold){finish();return}
    const t=active.hold?min(holdAt[station],elapsed):elapsed
    lab.advance(t)
    draw()
    if(active.hold&&t===holdAt[station]){
      $('desc').textContent=[
        'Release to drop the blue crest into its socket.',
        'Release to open the lid and grow a new set of curls.',
        'Release to let the dew drop land.',
        'Release to bring the rider back down.'
      ][station]
    }else frame=requestAnimationFrame(run)
  }
  function engage(hold=null){
    if(box){setMode(station);return}
    if(active||!lab.begin(station))return
    active={start:performance.now(),hold}
    busy(true)
    if(still)finish()
    else frame=requestAnimationFrame(run)
  }
  function release(key){
    if(!active?.hold||active.hold!==key)return
    active.start=max(active.start,performance.now()-holdAt[station]*1000)
    active.hold=null
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(run)
  }
  function inspect(){
    if(box){reset(cos(angle)>=0?'back':'front');return}
    if(station!==3){setMode(station,true);return}
    lab.swapRider()
    if(audio)sound.play('correct')
    draw()
    caption()
  }
  function motion(){
    $('motion').setAttribute('aria-pressed',String(still))
    if(still)finish()
    lab.lift(still&&count[3]%2)
    draw()
    caption()
  }
  $('motion').onclick=()=>{still=!still;motion()}
  $('sound').onclick=()=>{
    audio=!audio
    $('sound').setAttribute('aria-pressed',String(audio))
    sound.setMuted(!audio)
    if(audio){
      sound.unlock()
      sound.play('correct')
    }
  }
  cards.forEach((b,i)=>{b.onclick=()=>setMode(i)})
  for(const side of ['front','back','high'])$(side).onclick=()=>reset(side)
  $('inspect').onclick=inspect
  $('color').onclick=()=>{
    lab.swapColor()
    if(audio)sound.play('arrival')
    draw()
    caption()
  }
  const button=$('play')
  button.addEventListener('pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    button.setPointerCapture(e.pointerId)
    engage('pointer')
  })
  for(const name of ['lostpointercapture','pointerup','pointercancel']){
    button.addEventListener(name,()=>release('pointer'))
  }
  // Pointer activation already began at contact. Keyboard-generated clicks
  // and assistive activation have no click count.
  button.onclick=e=>{if(!e.detail)engage()}
  canvas.onpointerdown=e=>{
    if(e.button||!e.isPrimary)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,distance:0}
  }
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    drag.distance+=Math.hypot(dx,dy)
    drag.x=e.clientX;drag.y=e.clientY
    if(drag.distance>5)turn(dx*.012,dy*.0105)
  }
  canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null}
  canvas.onpointerup=e=>{
    if(e.isPrimary&&drag&&drag.distance<6)box?inspect():engage()
    drag=null
  }
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    const key=e.key.toLowerCase()
    const directions={arrowleft:[-.23,0],arrowright:[.23,0],arrowup:[0,.196],arrowdown:[0,-.196]}
    if(Object.hasOwn(directions,key)){turn(...directions[key]);e.preventDefault();return}
    if(e.repeat)return
    if(key==='escape'&&box){setMode(station);e.preventDefault()}
    else if(/^[1-4]$/.test(key))setMode(+key-1)
    else if(key==='b')inspect()
    else if(key==='d'&&station===3)$('color').click()
    else if(key==='e'||key===' '&&(e.target===button||e.target.tagName!=='BUTTON')){
      e.preventDefault()
      engage(key)
    }
  })
  window.addEventListener('keyup',e=>release(e.key.toLowerCase()))
  window.addEventListener('blur',finish)
  renderer.setPixelRatio(min(devicePixelRatio||1,2))
  new ResizeObserver(draw).observe(canvas)
  DefaultLoadingManager.onLoad=()=>{
    art=packages[0].getObjectByName('Mutation Station print').material.map?.image
    if(!art){fail('The kit artwork could not be loaded. Rebuild with the LFS prints.');return}
    brand()
    draw()
    $('lab').dataset.ready='yes'
  }
  setMode(0)
  motion()
}
function fail(text){
  $('fail').hidden=false
  $('fail').textContent=text
}
try{launch()}catch(error){
  fail('This workshop needs WebGL 2. Try opening the file in a WebGL browser.')
  console.error(error)
}
