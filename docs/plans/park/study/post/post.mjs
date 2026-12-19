import {T,PI,tau} from '../facets.mjs'
import {makeStock,pick} from './stock.mjs'
import {shelves} from './batches.mjs'
import {cabinet,relay} from './case.mjs'
import {materials,lettering} from './printing.mjs'

const id=s=>document.getElementById(s)
const canvas=id('scene')
const views=Array.from(document.querySelectorAll('[data-view]'))
const set=(s,str)=>{id(s).textContent=str}
const active=(node,value)=>node.setAttribute('aria-pressed',String(value))
const mm=x=>Math.round(x*1000)
const tips={
 cookies:'A cookie bends the light into a spiral. Aim at either the bag or its price. The crisps below have a separate ticket.',
 rings:'The green bag takes the main facing. Two other shapes share a low tray directly below it.',
 moons:'Look for the orange crescent on the return tray. All three shapes belong to the same maker.',
 wedges:'The purple wedge has a separate ticket beside the orange crescent.',
 mints:'The shallowest tin sits on the lower deck so even a seated shopper can see the lid.',
 'express-corn':'Popcorn and its golden drizzle share an edge. One carton stays up front while the others wait in reserve.',
 'express-sun':'The drop-shaped bottle marks the last stop in the crunch row, right beside the popcorn.',
 'express-puff':'The little piping engine serves the same biscuits as the picnic booth upstairs.',
 'express-braid':'Take a twist from the hanging bakery sleeve. Its loop fits beneath the upper rail.',
 'express-spark':'A single flame seals the reusable jar. The carton alongside it shows the next maker.',
 'express-truffle':'The widest box gets the widest pitch. Only one truffle case faces the aisle.',
 'express-curl':'A deep jar of spiral crisps needs the same wide pitch as Sparktwist on the sweets side.',
 'express-zoom':'The tall lime tube nearly fills its opening. Follow the curl to find the end of the sour ribbon.',
 solar:'Follow the rays to the sleeping sun. The warm pouch sits between a green tin and lime chews.',
 ribbons:'The ribbon unrolls from a gold coil on black. This slim bag stands in a narrow space beside the chocolates.',
 crisps:'Three colours of curled crisps share the purple pouch. Try the ticket directly below Quantum Cookies.',
}
async function start(){
  if(window.top!==window)document.body.classList.add('embedded')
  if(!canvas.getContext('webgl2',{alpha:true,antialias:true}))throw Error('WebGL 2 unavailable')
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  const input=JSON.parse(id('assets').textContent)
  const {data,cart,bank,pantry}=makeStock(input.ledger)
  const mats=await materials(data,pantry,input)
  const {goods,tickets,refresh}=shelves(data,mats)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.012,18)
  const fixture=new T.Group(),inHand=new T.Group(),ray=new T.Raycaster()
  const frame=cabinet(data),targets=[tickets,...goods,frame]
  scene.add(fixture,inHand)
  fixture.add(...targets)
  lettering(fixture)
  const mail=relay(fixture)
  const sky=new T.HemisphereLight(0xfffbf6,0xffd8f6,1.82)
  const spot=new T.DirectionalLight(0xfff4e2,1.19)
  spot.position.set(-3,4,4)
  scene.add(sky,spot)
  // The selection marker sits below the strip and has no picking geometry.
  const marker=new T.Mesh(new T.BoxGeometry(1,.006,.003),new T.MeshBasicMaterial({color:0x59fff1}))
  const loop=new T.Mesh(new T.RingGeometry(.27,.272,80),new T.MeshBasicMaterial({color:0xeaa962}))
  loop.position.z=-.265
  fixture.add(marker)
  inHand.add(loop)
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let running=!reduce.matches,samples=true,view='all',selected=data[0],eye=1
  let study=false,held,rotation=-.27,tilt=.20,change=true,clock=0,prev=0,drag
  const tip=()=>set('hint',study?'Drag or use arrow keys to turn the pack':'Choose a pack or its ticket')
  const menu=id('maker')
  function rebuild(){
    menu.replaceChildren()
    for(const p of data)if(samples||p.id)
      menu.add(new Option(p.slot+'   ·   '+p.name+(p.sample?'   ◇':''),p.slot))
    menu.value=selected.slot
    refresh(samples)
    active(id('samples'),samples)
    change=true
  }
  function cameraPose(){
    const ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight)
    camera.aspect=ratio
    if(study){
      camera.position.set(0,0,.523)
      camera.lookAt(0,0,0)
      camera.fov=2*Math.atan(Math.max(.518,.529/ratio))*180/PI
    }else{
      const x=({all:0,bakery:-.60,candy:.60,turn:-1.18})[view]
      const side=view==='turn',full=view==='all'
      const y=[.95,1.1,1.65][eye],z=full?1.59:side?1.21:.997
      camera.position.set(x,y,z)
      camera.lookAt(side?-.17:x,side?1.18:full?1.19:1.07,-.07)
      const vertical=full?.862:side?1.08:.721
      const horizontal=side?1.10:full?.917:.691
      camera.fov=Math.min(115,2*Math.atan(Math.max(vertical,horizontal/ratio))*180/PI)
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    change=true
  }
  function resize(){
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
    cameraPose()
  }
  function inspect(){
    if(held)inHand.remove(held)
    if(!study)return
    rotation=-.25;tilt=.18
    const {w,height,depth,h,u,geo,family}=selected
    const factor=.347/Math.max(w,height,depth)
    held=new T.Group()
    const g=new T.Mesh(geo,mats[family])
    g.position.set(-u,-h,.03+depth*.5)
    held.add(g)
    held.scale.setScalar(factor)
    inHand.add(held)
  }
  function describe(){
    const d=selected
    menu.value=d.slot
    marker.position.set(d.u,d.base-.028,.002)
    marker.scale.x=d.ticket.w
    marker.material.color.set(d.sample?0xffb449:0x65fce7)
    id('card').classList.toggle('sample',!!d.sample)
    set('shelf',d.row.fixture+'   /   '+d.slot)
    set('brand',d.name)
    set('price',d.sample?'Sample':'$'+d.price)
    set('note',d.sample?d.sample.kind+'. '+d.sample.note:tips[d.id])
    set('size',[d.w,d.height,d.depth].map(mm).join(' × ')+' mm   ·   '+mm(d.pitch)+' mm slot')
    set('lots',d.sample?'Design sample   ·   No stock':d.remaining?
      '1 facing   ·   '+(d.remaining-1)+' in reserve':'Sold out in this study')
    set('take',d.sample?'Display only':!d.remaining?'Sold out':'Add for $'+d.price)
    id('take').disabled=!d.id||!d.remaining
    change=true
  }
  function showPack(on){
    study=on
    fixture.visible=!study;inHand.visible=study
    id('back').hidden=!study
    id('flip').hidden=!study
    canvas.style.cursor=''
    canvas.classList.toggle('rotating',study)
    set('look',study?'Back to shelf':'Inspect in 3D')
    id('height').disabled=study
    id('motion').disabled=study
    for(const b of views)active(b,!study&&b.dataset.view===view)
    inspect()
    cameraPose()
    tip()
  }
  function choose(d,follow=false){
    selected=d
    if(follow&&!study&&['candy','bakery'].includes(view)){
      view=d.u<0?'bakery':'candy'
      showPack(false)
    }
    describe()
    if(study)inspect()
    tip()
  }
  function receipt(){
    const {lines,count,total}=cart.ticket()
    set('count',count+' '+(count===1?'pack':'packs'))
    set('total','$'+total)
    id('undo').disabled=id('reset').disabled=count===0
    const list=id('items')
    list.replaceChildren()
    if(!count)set('items','Your basket is empty.')
    for(const line of lines){
      const button=document.createElement('button')
      button.textContent=line.quantity+' × '+line.name
      const price=document.createElement('b')
      price.textContent='$'+line.price*line.quantity
      button.append(price)
      button.onclick=()=>choose(data.find(d=>d.id===line.id),true)
      list.append(button)
    }
    refresh(samples)
    describe()
  }
  function under(event){
    const bounds=canvas.getBoundingClientRect()
    ray.setFromCamera({x:2*(event.clientX-bounds.left)/bounds.width-1,
      y:1-2*(event.clientY-bounds.top)/bounds.height},camera)
    return pick(bank,ray,targets)
  }
  function gesture(e,take){
    const match=under(e)
    if(!match){canvas.style.cursor='';tip();return}
    const {item,accepted}=match
    const available=accepted||!!item.sample||item.remaining===0
    canvas.style.cursor=available?'pointer':'default'
    set('hint',item.name+'   ·   '+(item.sample?'Design sample':!item.remaining?'Sold out':accepted?'$'+item.price:'Use a closer view'))
    if(take&&available){
      choose(item)
      set('hint',item.name+'   ·   '+(item.sample?'Design sample':item.remaining?'$'+item.price:'Sold out'))
    }
  }
  canvas.onpointerdown=e=>{
    if(study){
      drag=[e.clientX,e.clientY,rotation,tilt]
      canvas.setPointerCapture(e.pointerId)
    }
  }
  canvas.onpointermove=e=>{
    if(!study){gesture(e,false);return}
    if(!drag)return
    rotation=drag[2]+(e.clientX-drag[0])*.014
    tilt=drag[3]+(e.clientY-drag[1])*.014
    change=true
  }
  canvas.onpointerup=canvas.onpointercancel=()=>{drag=null}
  canvas.onlostpointercapture=()=>{drag=null}
  canvas.onpointerleave=tip
  canvas.onclick=e=>{if(!study)gesture(e,true)}
  canvas.onkeydown=e=>{
    if(study){
      if(e.key==='Escape')showPack(false)
      else if(e.key.startsWith('Arrow')){
        e.preventDefault()
        rotation+=e.key==='ArrowLeft'?-.21:e.key==='ArrowRight'?.21:0
        tilt+=e.key==='ArrowUp'?-.21:e.key==='ArrowDown'?.21:0
        change=true
      }
    }
  }
  id('take').onclick=()=>{
    if(selected.id&&cart.take(selected.id)){
      receipt()
      set('hint','Added '+selected.name+'   ·   $'+cart.ticket().total)
    }
  }
  id('undo').onclick=()=>{const item=cart.undo();if(item)choose(data.find(d=>d.id===item.id),true);receipt();tip()}
  id('reset').onclick=()=>{cart.reset();receipt();tip()}
  id('look').onclick=()=>showPack(!study)
  id('back').onclick=()=>showPack(false)
  id('flip').onclick=()=>{
    rotation=Math.cos(rotation)*Math.cos(tilt)<0?-.16:PI-.12
    tilt=.08;change=true
  }
  const captions=[
    'The passenger falls asleep on the river below the mountain.',
    'A single drop lifts the boat out of the pool.',
    'The little train races the current uphill.',
    'The Tidekeeper reaches out to catch the boat.',
    'Light slips into the cradle. The seed opens its eyes.',
    'Three lamps in the orchard guide the passenger home.',
  ]
  const stamps=new Set()
  // Keep one rule for the sheet. Its data URL exceeds the size limit on
  // CSS custom property values in some browsers.
  document.styleSheets[0].insertRule('#stamps button.found{background-image:url("'+input.stamps+'")}')
  for(const d of data.filter(d=>d.sample)){
    const b=document.createElement('button'),n=d.sample.art
    b.textContent=n+1
    b.setAttribute('aria-label','Find stamp '+(n+1)+' on '+d.name)
    b.onclick=()=>{
      if(!samples){samples=true;rebuild()}
      choose(d);showPack(true)
      if(stamps.has(n))id('flip').click()
      canvas.scrollIntoView({block:'nearest'})
      canvas.focus({preventScroll:true})
    }
    id('stamps').append(b)
  }
  function showStamp(){
    const reverse=Math.cos(tilt)*Math.cos(rotation)<-.66
    set('flip',reverse?'Show front':'Turn over')
    if(!selected.sample||!reverse){
      if(id('hint').textContent.startsWith('Star Post'))tip()
      return
    }
    const n=selected.sample.art
    if(!stamps.has(n)){
      const b=id('stamps').children[n]
      b.textContent=''
      b.style.backgroundPosition=(n%3)*50+'% '+Math.floor(n/3)*100+'%'
      b.classList.add('found')
      b.setAttribute('aria-label','Stamp '+(n+1)+' · '+captions[n])
      stamps.add(n)
      set('stampCount','The sixth boat · '+stamps.size+' / 6 stamps'+(stamps.size===6?' · Delivered!':''))
    }
    set('clue',captions[n])
    set('hint','Star Post   ·   Stamp '+(n+1)+' of 6')
  }
  id('samples').onclick=()=>{
    samples=!samples
    if(!samples&&selected.sample)choose(data.find(d=>d.u>0&&view==='candy')??data[0])
    rebuild();tip()
  }
  id('height').onclick=()=>{
    eye=(eye+1)%3
    set('height','Eye '+['0.95','1.10','1.65'][eye]+' m')
    cameraPose()
  }
  id('gray').onclick=()=>active(id('gray'),id('window').classList.toggle('mono'))
  id('motion').onclick=()=>{running=!running;set('motion',running?'Pause mail':'Run mail')}
  reduce.addEventListener('change',()=>{if(reduce.matches&&running)id('motion').onclick()})
  set('motion',running?'Pause mail':'Run mail')
  id('full').hidden=!document.fullscreenEnabled
  id('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():id('window').requestFullscreen()
  document.onfullscreenchange=()=>set('full',document.fullscreenElement?'Exit full screen':'Full screen')
  menu.onchange=()=>choose(data.find(d=>d.slot===menu.value),true)
  for(const b of views)b.onclick=()=>{view=b.dataset.view;showPack(false)}
  function render(now){
    if(!study&&running&&prev&&!document.hidden){
      clock+=Math.min(.3,(now-prev)*.001)
      change=true
    }
    if(change){
      mail(clock)
      if(study&&held){
        held.rotation.set(tilt,rotation%tau,0,'YXZ')
        showStamp()
      }
      renderer.render(scene,camera)
      change=false
    }
    prev=now
    requestAnimationFrame(render)
  }
  new ResizeObserver(resize).observe(canvas)
  rebuild();receipt();showPack(false);resize()
  render(0)
  canvas.dataset.ready='yes'
  canvas.dispatchEvent(new Event('ready'))
}
start().catch(e=>{canvas.hidden=true;id('error').hidden=false;console.error(e)})
