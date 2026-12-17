import {clasp,minerals} from 'floor/deep-glow-feature.js'
import {models} from './models.js'

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const art=JSON.parse($('#art').textContent)
$('#brand').src=art.brand
const canvas=$('canvas'),dial=$('#dial'),action=$('#action')
const state={mode:'clasp',item:clasp,value:1,wide:false,zoom:1,yaw:0,pitch:0}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const pressed=(e,active)=>e.setAttribute('aria-pressed',String(active))
let pending,playing,drag,toy,paused=false
const card=()=>state.mode==='pack'&&state.item!==clasp
const stage=()=>state.mode==='stage'
const angle=()=>[0,stage()?16:34,stage()?0:85]

function paint(t){
  pending=0
  if(playing){
    const f=clamp((t-playing.start)/playing.duration,0,1)
    const q=stage()?f:f*f*(3-2*f)
    state.value=playing.from+(playing.to-playing.from)*q
    if(f===1)playing=null
    else update()
  }
  dial.value=Math.round(state.value*1000)
  dial.style.setProperty('--open',dial.value/10+'%')
  const position=stage()?Math.round(state.value*60)/10+' seconds':Math.round(state.value*100)+'%'
  dial.setAttribute('aria-valuetext',position)
  const end=playing?playing.to>0:state.value>.5
  $('#action span').textContent=stage()?(playing?'Pause':paused?'Continue':reduced.matches&&state.value===.46?'Close the geode':'Crack the geode'):
    card()?(end?'See figure':'See art card'):
    state.mode==='pack'?(end?'Pack away':'Unpack clasp'):(end?'Fold clasp':'Open clasp')
  for(const [i,b] of all('.angles button').entries())
    pressed(b,state.wide?i===2:!(stage()&&i===2)&&Math.abs(state.yaw-angle()[i])<1&&!(card()&&end))
  toy?.draw(state)
}
function update(){if(!pending)pending=requestAnimationFrame(paint)}

function adjust(value){
  if(playing)toy?.stop()
  playing=null
  paused=false
  state.value=clamp(value,0,1)
  update()
}
function frame(yaw=0,pitch=0,wide=false){
  state.yaw=yaw
  state.pitch=pitch
  state.wide=wide
  state.zoom=1
  $('main').classList.toggle('wide',wide)
  if(stage())$('#story').textContent=wide?'Choose a box to see the figure and its painting, or select the pin to open the pack.':'Crack the stone and watch the clasp unfurl. Choose Full shelf to explore the collection.'
  update()
}

function choose(mode,item=clasp){
  state.mode=mode
  state.item=item
  $('main').dataset.mode=mode
  for(const tab of all('nav button'))pressed(tab,tab.dataset.mode===mode)
  for(const b of all('#products button'))pressed(b,b.dataset.id===item.id)
  $('#products').hidden=mode!=='pack'
  const descriptions={
    gazestone:'One green eye watches over the jade. Turn the case to see the original painting.',
    quakebelly:'A wide grin splits the lava rock. Turn the case to see the original painting.',
    corona:'A little string of suns follows Corona. Turn the case to see the original painting.',
    sulkstone:'A watchful lump of slate and moss. Turn the case to see the original painting.'
  }
  const [kind,name,story,start,end,label]=mode==='clasp'?
    ['Cloak clasp','Plume <em>Shard</em>','Turn the pink jewel to fold 26 iridescent vanes into a single pendant.','Folded','Open','Clasp opening']:
    mode==='stage'?
    ['Deep Glow','Cave <em>Creatures</em>','','Crack','Close','Geode demonstration']:
    card()?
    [item.mineral+'  ·  $'+item.price,item.name,descriptions[item.model],'Figure','Portrait','Turn to portrait']:
    ['Cloak clasp  ·  $'+clasp.price,'Plume <em>Shard</em>','Lift the clear cover and slide the pin free. Watch the vanes open as the pink jewel turns.','Packed','Open','Unpack the pin']
  $('#kind').textContent=kind
  $('h1').innerHTML=name
  $('#story').textContent=story
  $('.ends span').textContent=start
  $('.ends span:last-child').textContent=end
  dial.setAttribute('aria-label',label)
  $('#edge').textContent=stage()?'Full shelf':'Profile'
  $('#edge').title=stage()?'See the whole shelf':'See the side'
  frame()
  adjust(mode==='clasp'?1:0)
}

function activate(){
  if(stage()&&playing){
    playing=null
    paused=true
    toy?.stop()
    update()
    return
  }
  const current=playing?.to??state.value
  const to=stage()?1:current>.5?0:1
  const from=stage()&&!paused?0:state.value
  paused=false
  toy?.chime(state.mode,to===1,from)
  if(reduced.matches){
    adjust(stage() ? (state.value===.46 ? 0 : .46) : to)
    return
  }
  const duration=stage()?6000:card()?975:state.mode==='pack'?2780:1270
  playing={start:performance.now(),from,to,duration:duration*Math.max(.12,Math.abs(to-from))}
  update()
}

for(const item of [clasp,...minerals]){
  const b=document.createElement('button')
  b.dataset.id=item.id
  b.title=item.name
  b.setAttribute('aria-label',item.name)
  if(item===clasp)b.innerHTML='<svg aria-hidden="true"><use href="#gem"/></svg>'
  else{
    const img=new Image()
    img.alt=''
    img.src=art[item.model]
    b.append(img)
  }
  b.onclick=()=>choose('pack',item)
  $('#products').append(b)
}
for(const b of all('nav button'))b.onclick=()=>choose(b.dataset.mode)
action.onclick=activate
dial.oninput=()=>adjust(+dial.value/1000)
for(const [i,b] of all('.angles button').entries())b.onclick=()=>{
  if(card())adjust(0)
  frame(angle()[i],i===1?7:0,stage()&&i===2)
}
$('#reset').onclick=()=>choose(state.mode,state.item)
$('#sound').onclick=event=>{
  const button=event.currentTarget,on=button.getAttribute('aria-pressed')!=='true'
  toy?.sound(on)
  pressed(button,on)
  button.title=on?'Mute':'Enable sound'
  button.querySelector('use').setAttribute('href',on?'#loud':'#quiet')
}
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{$('#full').hidden=true}
}
document.addEventListener('fullscreenchange',()=>{
  const showing=!!document.fullscreenElement
  $('#full').querySelector('use').setAttribute('href',showing?'#contract':'#expand')
  $('#full').setAttribute('aria-label',showing?'Exit full screen':'Enter full screen')
})

function rotate(yaw,pitch){
  if(card()&&state.value>.01){
    yaw-=state.value*90
    adjust(0)
  }
  const bound=stage()?(state.wide?20:31):180
  state.yaw=stage()?clamp(yaw,-bound,bound):((yaw+540)%360+360)%360-180
  state.pitch=clamp(pitch,stage()?-9:-65,stage()?19:65)
  update()
}
function zoom(by){
  state.zoom=clamp(state.zoom*by,.65,2.7)
  update()
}
canvas.onpointerdown=e=>{
  if(e.button!==0||drag)return
  canvas.focus({preventScroll:true})
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:state.yaw,pitch:state.pitch,card:card()?state.value:0}
}
canvas.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)<5&&!drag.moved)return
  drag.moved=true
  if(drag.card&&state.value)adjust(0)
  rotate(drag.yaw-90*drag.card+dx*.39,drag.pitch+dy*.32)
}
canvas.onpointerup=e=>{
  if(e.pointerId!==drag?.id)return
  const tap=!drag.moved
  drag=null
  if(!tap)return
  const hit=toy?.pick(e.clientX,e.clientY)
  if(hit===true)activate()
  else if(hit)choose('pack',hit)
}
canvas.onlostpointercapture=()=>drag=null
canvas.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey)return
  e.preventDefault()
  zoom(Math.exp(-.001*e.deltaY))
},{passive:false})
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.target===dial)return
  const step=e.shiftKey?2:12,n=state
  const shortcuts={
    ArrowLeft:()=>rotate(n.yaw-step,n.pitch),ArrowRight:()=>rotate(n.yaw+step,n.pitch),
    ArrowUp:()=>rotate(n.yaw,n.pitch-step),ArrowDown:()=>rotate(n.yaw,n.pitch+step),
    Equal:()=>zoom(1.12),Minus:()=>zoom(1/1.12),Home:()=>choose(n.mode,n.item),
    Digit1:()=>choose('clasp'),Digit2:()=>choose('pack'),Digit3:()=>choose('stage')
  }
  if(e.target.tagName!=='BUTTON')shortcuts.Space=activate
  if(shortcuts[e.code]){e.preventDefault();shortcuts[e.code]()}
})
try{
  toy=models(canvas,art,update)
  new ResizeObserver(update).observe(canvas)
  choose('clasp')
}catch(error){
  $('#error').hidden=false
  console.error(error)
}
