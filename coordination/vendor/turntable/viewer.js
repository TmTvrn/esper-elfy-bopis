import {BufferAttribute,BufferGeometry,CanvasTexture,Color,CylinderGeometry,
  Group,Mesh,MeshBasicMaterial,OrthographicCamera,Scene,SRGBColorSpace,WebGLRenderer} from 'three'
import {decode,readStudy,release,shopLights} from './studies.js'

const byId=id=>document.getElementById(id)
const {figures,logos,environment}=JSON.parse(byId('data').textContent)
const canvas=document.querySelector('canvas')
const radians=Math.PI/180
const types={Float32Array,Int16Array,Uint8Array,Uint16Array,Uint32Array}
const scene=new Scene(),camera=new OrthographicCamera(-1,1,1,-1,.01,10)
if(environment)scene.add(shopLights(environment))
const controls=['original','both','recast']
let renderer,index=0,mode='recast',yaw,pitch,spinning=false,lastFrame=0,frame,pointer
let editions,height,radius,envelope
let revision=0,loading=false

function attribute([type,n,normalized,base64]){
  const raw=decode(base64)
  return new BufferAttribute(new types[type](raw.buffer),n,normalized)
}

function painted(data,glass=false){
  const g=new BufferGeometry()
  g.setAttribute('position',attribute(data.position))
  g.setAttribute('color',attribute(data.color))
  g.setIndex(attribute(data.index))
  g.computeBoundingBox()
  return new Mesh(g,new MeshBasicMaterial({vertexColors:true,transparent:glass,depthWrite:!glass}))
}

// Project the model onto the lacquered turntable. The narrowest, darkest
// shadow comes from surfaces almost touching the platter. It turns with them.
function lacquer(parts,tint){
  const image=document.createElement('canvas')
  image.width=image.height=384
  const ctx=image.getContext('2d',{willReadFrequently:true}),n=image.width/2
  const grad=ctx.createRadialGradient(n,n,0,n,n,n)
  grad.addColorStop(0,'#9781c9')
  grad.addColorStop(.8,'#6a578f')
  grad.addColorStop(.99,'#59467c')
  grad.addColorStop(1,tint)
  ctx.fillStyle=grad
  ctx.fillRect(0,0,n*2,n*2)
  const mask=image.cloneNode()
  const pen=mask.getContext('2d',{willReadFrequently:true})
  pen.fillStyle='#140735'
  // The top of CylinderGeometry maps U to +Z and V to +X.
  for(const [h,blur,opacity] of [[2,23,.36],[.13,9,.46],[.016,3,.65]]){
    pen.clearRect(0,0,n*2,n*2)
    for(const {geometry} of parts){
      const p=geometry.attributes.position,ix=geometry.index.array
      const x=i=>n+n*p.getZ(i)/radius,z=i=>n-n*p.getX(i)/radius
      for(let j=0;j<ix.length;j+=3){
        const a=ix[j],b=ix[j+1],c=ix[j+2]
        if(Math.min(p.getY(a),p.getY(b),p.getY(c))>h)continue
        pen.beginPath()
        pen.moveTo(x(a),z(a))
        pen.lineTo(x(b),z(b))
        pen.lineTo(x(c),z(c))
        pen.fill()
      }
    }
    ctx.filter='blur('+blur+'px)'
    ctx.globalAlpha=opacity
    ctx.drawImage(mask,0,0)
  }
  const map=new CanvasTexture(image)
  map.colorSpace=SRGBColorSpace
  return map
}

function mount(parts,tint){
  const assembly=new Group()
  assembly.add(...parts)
  const light=new Color(tint)
  const plum=new Color('#321d65')
  function band(top,bottom,y,h,color,map=null){
    const mesh=new Mesh(new CylinderGeometry(top*radius,bottom*radius,h,64),
      new MeshBasicMaterial({color,map}))
    mesh.position.y=y-h/2
    assembly.add(mesh)
  }
  band(1,1,0,.008,0xffffff,lacquer(parts,tint))
  band(1,1.014,-.008,.012,light)
  band(1.014,1,-.020,.032,plum)
  band(1,.977,-.052,.008,plum.clone().lerp(light,.35))
  band(.977,.94,-.060,.025,0x1e1536)
  return assembly
}

function loadModels(row,study){
  const original=[painted(row.original)],recast=[study??painted(row.recast)]
  if(row.original.shell)original.push(painted(row.original.shell,true))
  const parts=[...original,...recast]
  const bound=original[0].geometry.boundingBox.clone()
  for(const {geometry} of parts){
    if(!geometry.boundingBox)geometry.computeBoundingBox()
    bound.union(geometry.boundingBox)
  }
  height=bound.max.y
  radius=Math.max(.46*height,bound.max.x*1.22,bound.max.z*1.22)
  // Cache the highest point of a complete revolution at each tilt.
  envelope=Array.from({length:81},(_,i)=>{
    const tilt=i*radians,s=Math.sin(tilt),c=Math.cos(tilt)
    return {s,c,top:radius*s}
  })
  for(const {geometry:g} of parts){
    const p=g.attributes.position
    for(let j=0;j<p.count;j++){
      const y=p.getY(j),r=Math.hypot(p.getX(j),p.getZ(j))
      radius=Math.max(radius,r*1.04)
      for(const band of envelope)band.top=Math.max(band.top,band.c*y+band.s*r)
    }
  }
  for(const band of envelope)band.top=Math.max(band.top,band.s*radius)
  editions={original:mount(original,row.color),recast:mount(recast,row.color)}
}

function clearModels(){
  if(editions)for(const group of Object.values(editions))release(group)
  editions=null
}

// One decode at a time. Rapid navigation replaces the pending request with
// the latest choice. A finished but outdated study never reaches the stage.
async function showSelection(){
  revision++
  clearModels()
  canvas.style.visibility='hidden'
  canvas.setAttribute('aria-busy','true')
  byId('loading').hidden=!environment
  byId('error').hidden=true
  home()
  if(loading)return
  loading=true
  while(loading){
    const ticket=revision,row=figures[index]
    let study
    try{
      if(environment)study=await readStudy(row)
      if(ticket!==revision){
        if(study)release(study)
        continue
      }
      loadModels(row,study)
      canvas.style.visibility=''
      draw()
    }catch(error){
      if(ticket!==revision)continue
      if(editions)clearModels()
      else if(study)release(study)
      canvas.style.visibility='hidden'
      console.error(error)
      byId('error').textContent='Could not load '+row.name+'. Choose another figure.'
      byId('error').hidden=false
    }
    loading=false
  }
  canvas.setAttribute('aria-busy','false')
  byId('loading').hidden=true
}

// One camera and one pointer transform for both drawings. Fit the widest
// turn of either edition so the camera never zooms while orbiting a figure.
function draw(){
  if(!renderer||!editions)return
  const split=mode==='both'
  const width=canvas.clientWidth/(split?2:1),h=canvas.clientHeight
  if(!width||!h)return
  const s=Math.sin(pitch),c=Math.cos(pitch)
  const low=-radius*s-.09*c, high=envelope[Math.round(pitch/radians)].top
  const center=(high+low)*.5
  const half=Math.max((high-low)*(split?.59:.54),1.1*radius*h/width)
  const dy=center+(split?.1:0)*half
  camera.left=-half*width/h
  camera.right=-camera.left
  camera.top=half+dy
  camera.bottom=-half+dy
  camera.position.set(0,0,4)
  camera.lookAt(0,0,0)
  camera.updateProjectionMatrix()
  const views=split?['original','recast']:[mode]
  renderer.setScissorTest(true)
  views.forEach((version,i)=>{
    const model=editions[version]
    model.rotation.set(pitch,yaw,0)
    scene.add(model)
    renderer.setViewport(i*width,0,width,h)
    renderer.setScissor(i*width,0,width,h)
    renderer.render(scene,camera)
    scene.remove(model)
  })
}

function resize(){
  centerSelection()
  if(!renderer)return
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
  draw()
}

function chooseMode(id){
  mode=id
  for(const variant of controls)byId(variant).setAttribute('aria-pressed',variant===id)
  byId('columns').style.display=id==='both'?'grid':'none'
  canvas.setAttribute('aria-label',figures[index].name+' · '+(id==='both'?'Original and recast':id))
  draw()
}

function rotate(dx,dy=0){
  yaw+=dx
  pitch=Math.min(radians*80,Math.max(0,pitch+dy))
  draw()
}

function animate(time){
  if(!spinning)return
  rotate(Math.min(50,time-lastFrame)*.00052)
  lastFrame=time
  frame=requestAnimationFrame(animate)
}

function spin(enabled){
  spinning=enabled
  cancelAnimationFrame(frame)
  if(enabled){
    lastFrame=performance.now()
    frame=requestAnimationFrame(animate)
  }
  byId('spin').setAttribute('aria-pressed',enabled)
  byId('spin').querySelector('use').setAttribute('href',enabled?'#pause':'#play')
  byId('spin').querySelector('span').textContent=enabled?'Pause':'Spin'
}

function home(){
  spin(false)
  yaw=figures[index].yaw*radians
  pitch=figures[index].pitch*radians
  chooseMode(mode)
}

function inHand(){
  spin(false)
  // Match the first face in the lab's figure-preview.js.
  yaw=-.31
  pitch=.105
  draw()
}

function centerSelection(){
  const strip=byId('shelf'),button=strip.children[index]
  strip.scrollLeft=button.offsetLeft-strip.offsetLeft+(button.offsetWidth-strip.clientWidth)/2
}

function select(i){
  index=(i+figures.length)%figures.length
  const row=figures[index]
  document.documentElement.style.setProperty('--accent',row.color)
  byId('name').textContent=row.name
  byId('source').textContent='#'+row.source
  const logo=byId('logo')
  logo.hidden=!logos[row.logo]
  if(!logo.hidden){
    logo.src=logos[row.logo]
    logo.alt=row.brand
  }
  byId('reference').src=row.image
  byId('reference').alt=row.name+'. '+row.reason+'.'
  byId('portrait').setAttribute('aria-label','View '+row.name+' Gallery portrait')
  for(const [key,edition] of [['old',row.original],['new',row.recast]]){
    byId(key+'T').textContent=edition.triangles.toLocaleString('en-US')
    byId(key+'V').textContent=edition.vertices.toLocaleString('en-US')
  }
  const count=n=>String(n).padStart(2,'0')
  byId('counter').textContent=count(index+1)+' / '+count(figures.length)
  const strip=byId('shelf')
  Array.from(strip.children).forEach((button,j)=>button.setAttribute('aria-pressed',j===index))
  centerSelection()
  if(renderer)showSelection()
}

figures.forEach(({name,image},i)=>{
  const button=document.createElement('button'),img=new Image()
  img.src=image
  img.alt=''
  button.append(img,document.createTextNode(name))
  button.onclick=()=>select(i)
  byId('shelf').append(button)
})

const dialog=document.querySelector('dialog')
byId('portrait').onclick=()=>{
  spin(false)
  byId('large').src=figures[index].image
  byId('large').alt=byId('reference').alt
  dialog.showModal()
}
dialog.onclick=event=>{
  if(event.target!==byId('large'))dialog.close()
}
byId('prev').onclick=()=>select(index-1)
byId('next').onclick=()=>select(index+1)
for(const id of controls)byId(id).onclick=()=>chooseMode(id)
byId('spin').onclick=()=>spin(!spinning)
byId('resetView').onclick=home
byId('inHand').onclick=inHand
canvas.onpointerdown=event=>{
  if(!event.isPrimary||event.button!==0)return
  spin(false)
  canvas.setPointerCapture(event.pointerId)
  pointer=event
}
canvas.onpointermove=event=>{
  if(event.pointerId!==pointer?.pointerId)return
  const rate=4/Math.min(canvas.clientWidth,canvas.clientHeight)
  rotate((event.clientX-pointer.clientX)*rate,(event.clientY-pointer.clientY)*rate*.5)
  pointer=event
}
canvas.onlostpointercapture=()=>{pointer=null}
document.addEventListener('keydown',event=>{
  if(dialog.open||event.defaultPrevented||event.ctrlKey||event.altKey||event.metaKey)return
  if(event.key==='PageDown')select(index+1)
  else if(event.key==='PageUp')select(index-1)
  else if(!renderer)return
  else if(event.key==='Home')home()
  else if(event.key.toLowerCase()==='h')inHand()
  else if(event.key.toLowerCase()==='c')chooseMode(mode==='both'?'recast':'both')
  else if(event.key===' '&&event.target.tagName!=='BUTTON')spin(!spinning)
  else if(event.key.startsWith('Arrow')){
    spin(false)
    const step=radians*(event.shiftKey?1:12)
    if(event.key==='ArrowLeft')rotate(-step)
    if(event.key==='ArrowRight')rotate(step)
    if(event.key==='ArrowUp')rotate(0,step/2)
    if(event.key==='ArrowDown')rotate(0,-step/2)
  }else return
  event.preventDefault()
})

if(canvas.getContext('webgl2',{antialias:true,alpha:true})){
  renderer=new WebGLRenderer({canvas,alpha:true,antialias:true})
  new ResizeObserver(resize).observe(canvas)
  window.addEventListener('pagehide',event=>{
    if(event.persisted)return
    revision++
    loading=false
    spin(false)
    clearModels()
    renderer.dispose()
  })
}else{
  byId('error').hidden=false
  document.querySelectorAll('.tools button,.modes button').forEach(button=>button.disabled=true)
  canvas.hidden=true
}
select(0)
resize()
