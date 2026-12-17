// Touch is an opt-in input for Explore. Leave the order and pickup modes,
// and desktops without a touchscreen, on the ordinary mouse and keyboard.
export function touchIntro({destination,room,rally}){
  if(!matchMedia('(pointer: coarse)').matches)return
  const start=document.getElementById('start')
  const brief=document.getElementById('brief')
  const hint='Use the pad to walk. Drag to look, then tap the gold button to interact.'
  if(room==='checkout'){
    brief.textContent='Explore store starts at Star Post. Tap Snacks, take a treat, then visit the register to pay with play money.'
  }else if(room==='chill'){
    brief.textContent='Drag to aim at a treat. Tap the gold button to take it, then visit the register to pay with play money.'
  }else if(destination||room){
    brief.textContent=rally?
      'Choose Explore store. Tap Toys to advance on your stamp rally. '+hint:
      'Choose Explore store. '+hint
  }else brief.textContent='Explore three floors of toys or race for Tumbo’s last greenhouse. '+hint
  const note=start.querySelector('footer')
  note.id='touch-guide'
  note.textContent='Explore store works by touch. Orders and pickups need a keyboard.'
  start.querySelector('.actions').before(note)
  document.getElementById('browse').setAttribute('aria-describedby',note.id)
  const link=document.createElement('link')
  link.rel='stylesheet'
  link.href=new URL('touch-visit.css',import.meta.url)
  document.head.append(link)
}

// Smoothly span walking speed between a 4px dead zone and the outside
// of the pad. MovementSystem already handles acceleration and collision.
export function stickVector(dx,dy){
  const distance=Math.hypot(dx,dy)
  if(distance<=4)return {x:0,z:0}
  const gain=Math.min(1,(distance-4)/22)/distance
  return {x:dx*gain,z:dy*gain}
}

// Each surface holds one pointer. A second thumb can pan while walking.
// Releasing capture, pausing and rotating the phone all stop the gesture.
export function dragSurface(surface,active,move,stop){
  let finger
  function reset(){
    if(!finger)return
    finger=null
    stop?.()
  }
  surface.addEventListener('pointerdown',e=>{
    if(!active()||finger||e.button!==0)return
    e.preventDefault()
    surface.setPointerCapture(e.pointerId)
    finger=e
    move(e,e)
  })
  surface.addEventListener('pointermove',e=>{
    if(e.pointerId!==finger?.pointerId)return
    move(e,finger)
    finger=e
  })
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    surface.addEventListener(type,e=>{if(e.pointerId===finger?.pointerId)reset()})
  }
  return reset
}

export function touchVisit({bus,controls,loop,cameras,navigate,checkout,cartHeight,lift}){
  if(!matchMedia('(pointer: coarse)').matches)return
  const pointer=controls.pointerLook
  const ui=document.createElement('div')
  ui.id='touch-visit'
  ui.hidden=true
  const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
  ui.innerHTML='<button type="button" class="pause" aria-label="Pause">'+icon('M8 5v14M16 5v14')+'</button>'+
    '<button type="button" class="guide-call" data-route="Guide" aria-controls="product-guide" aria-haspopup="dialog">'+
      icon('M3 4l6 2 6-2 6 2v14l-6-2-6 2-6-2ZM9 6v14M15 4v14')+'Guide</button>'+
    '<button type="button" class="lift-call" data-route="KeyO" aria-label="Visit Lantern Lift">'+
      icon('M7 21V3m-4 4 4-4 4 4M17 3v18m-4-4 4 4 4-4')+'Lift</button>'+
    '<div class="stick" role="group" aria-label="Drag to walk">'+
      icon('M10 4l2-2 2 2M20 10l2 2-2 2M14 20l-2 2-2-2M4 14l-2-2 2-2')+'<i></i></div>'+
    '<nav aria-label="Explore store"></nav><nav class="floors" aria-label="Lift destinations" hidden></nav>'
  document.body.append(ui)
  const stick=ui.querySelector('.stick'),thumb=stick.querySelector('i')
  const active=()=>!ui.hidden&&controls.active&&cameras.active===cameras.eyes
  const stopLook=dragSurface(pointer.canvas,active,(e,prev)=>{
    const gain=800/Math.min(innerWidth,innerHeight)
    pointer.look((e.clientX-prev.clientX)*gain,(e.clientY-prev.clientY)*gain)
  })
  const stopWalk=dragSurface(stick,active,e=>{
    const box=stick.getBoundingClientRect()
    const {x,z}=stickVector(e.clientX-box.x-box.width/2,e.clientY-box.y-box.height/2)
    Object.assign(controls.stick,{x,z})
    thumb.style.transform='translate('+x*19+'px,'+z*19+'px)'
  },()=>{
    controls.stick.x=controls.stick.z=0
    thumb.style.transform=''
  })
  function stop(){
    stopWalk()
    stopLook()
  }
  window.addEventListener('resize',stop)
  ui.querySelector('.pause').onclick=()=>bus.emit('action','releaseMouse')
  function control(key,name,path,group=nav){
    const button=document.createElement('button')
    button.type='button'
    button.dataset.route=key
    button.innerHTML=(path?icon(path):'<b>0'+key.at(-1)+'</b>')+'<span>'+name+'</span>'
    group.append(button)
    return button
  }
  const [nav,floors]=ui.querySelectorAll('nav'),call=ui.querySelector('.lift-call'),guide=ui.querySelector('.guide-call')
  for(const [i,name] of ['Station','Loop','Attic'].entries())control('Digit'+(i+1),name,null,floors)
  ui.addEventListener('click',e=>{
    const button=e.target.closest('[data-route]')
    if(!button)return
    stop()
    navigate(button.dataset.route)
    update()
  })
  control('KeyG','Toys','M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10M7 5l9 4')
  control('KeyN','Tour','M12 22s8-8 8-13a8 8 0 1 0-16 0c0 5 8 13 8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0')
  const shop=control('KeyQ','Checkout','M5 8h14l2 13H3L5 8ZM8 10V6a4 4 0 1 1 8 0v4').lastChild
  const cart=control('KeyC','Cart','M2 4h3l3 11h11l3-8H6M11 19a1 1 0 1 0-2 0 1 1 0 1 0 2 0M19 19a1 1 0 1 0-2 0 1 1 0 1 0 2 0')
  let deck=-1
  function update(){
    if(ui.hidden)return
    const level=lift()
    if(deck!==level){
      deck=level
      nav.hidden=call.hidden=guide.hidden=deck!==-1
      floors.hidden=!nav.hidden
      for(const [i,button] of Array.from(floors.children).entries()){
        button.disabled=deck===i||deck==='riding'
        button.setAttribute('aria-pressed',deck===i)
      }
    }
    const label=checkout(),low=cartHeight()
    if(shop.textContent!==label)shop.textContent=label
    if(cart.getAttribute('aria-pressed')!==String(low)){
      cart.setAttribute('aria-pressed',low)
      cart.lastChild.textContent=low?'Stand':'Cart'
    }
  }
  loop.add({frame:update})
  bus.on('start',({mode})=>{pointer.preferTouch=mode==='browse'})
  bus.on('control:active',on=>{
    ui.hidden=!on||pointer.mode!=='touch'
    document.body.classList.toggle('touch-visit',!ui.hidden)
    stop()
    update()
  })
  bus.on('action',action=>{if(action==='scan'||action==='toggleView')stop()})
}
