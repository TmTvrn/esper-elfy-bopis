const el=id=>document.getElementById(id)
const blob=(text,type='image/svg+xml')=>URL.createObjectURL(new Blob([text],{type}))
const data=JSON.parse(el('data').textContent)
el('save').href=blob(data.sheet)
el('ink').href=blob(data.sheet.replace(/<g [^>]*id="die"[\s\S]+?<\/g>/,''))
el('notice').textContent='Opening the folding room…'
start().catch(error=>{
  el('notice').textContent='This preview needs WebGL 2. The editable files are available below.'
  console.error(error)
})
async function start(){
  const core=blob(data.core,'text/javascript')
  const bundle=blob(data.renderer.replaceAll('./three.core.js',core),'text/javascript')
  const T=await import(bundle)
  const canvas=document.querySelector('canvas')
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  const camera=new T.OrthographicCamera(-1,1,1,-1,2,2600)
  camera.position.z=1400
  const scene=new T.Scene()
  const sun=new T.DirectionalLight(0xfffbef,2.4)
  sun.position.set(3,5,7)
  scene.add(new T.HemisphereLight(0xffffff,0xffe8db,1.72),sun)
  const {min,max,sin,cos,PI}=Math
  const half=PI/2
  const origin=new T.Group(),paper=new T.Group()
  scene.add(origin)
  origin.add(paper)
  // One print coordinates the ink, glue tab, dust flaps and every corner.
  // Rasterize at display size only. The original millimetre SVG is downloadable.
  async function map(url){
    const img=new Image()
    img.src=url
    await img.decode()
    const sheet=document.createElement('canvas')
    sheet.width=2780
    sheet.height=2330
    sheet.getContext('2d').drawImage(img,0,0,sheet.width,sheet.height)
    const tex=new T.CanvasTexture(sheet)
    tex.anisotropy=renderer.capabilities.getMaxAnisotropy()
    tex.colorSpace=T.SRGBColorSpace
    return tex
  }
  const [ink,guides]=await Promise.all([map(el('ink').href),map(el('save').href)])
  const face=new T.MeshLambertMaterial({map:ink})
  const inside=new T.MeshLambertMaterial({color:0xfff7da,side:T.BackSide})
  // Sheet coordinates are in mm with Y down. Each subsequent part inherits
  // the hinge of the preceding panel. The stock is treated as a thin sheet.
  const faces=[]
  function panel(name,parent,x,y,points){
    const group=new T.Group()
    group.name=name
    group.userData={x,y}
    group.position.set(x-(parent?.userData.x??0),(parent?.userData.y??0)-y,0)
    ;(parent??paper).add(group)
    const shape=new T.Shape(points.map(([u,v])=>new T.Vector2(u-x,y-v)))
    const g=new T.ShapeGeometry(shape)
    const {position:p,uv}=g.attributes
    for(let i=0;i<p.count;i++)uv.setXY(i,(x+p.getX(i))/556,1-(y-p.getY(i))/466)
    const printed=new T.Mesh(g,face)
    group.add(printed,new T.Mesh(g,inside))
    faces.push(printed)
    return group
  }
  const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
  const arc=(x,y,r,a,b,n=16)=>Array.from({length:n+1},(_,i)=>[
    x+r*cos(a+(b-a)*i/n),y+r*sin(a+(b-a)*i/n)])
  const front=panel('Ring cup',null,23,156,[[23,156],...arc(89,156,10,PI,0),[155,156],[155,310],[23,310]])
  const glue=panel('Glue',front,23,156,[[23,156],[5,161],[5,305],[23,310]])
  const right=panel('Blue coffee',front,155,156,rect(155,156,132,154))
  const rear=panel('Hold the ring',right,287,156,rect(287,156,132,154))
  const left=panel('One cup',rear,419,156,rect(419,156,132,154))
  const lid=panel('Top',rear,287,156,rect(287,24,132,132))
  const base=panel('Base',front,23,310,rect(23,310,132,132))
  const cap=panel('Top tuck',lid,289,24,[[289,24],...arc(297,13,8,PI,1.5*PI),
    ...arc(409,13,8,-half,0),[417,24]])
  const toe=panel('Base tuck',base,25,442,[[25,442],...arc(33,453,8,PI,half),
    ...arc(145,453,8,half,0),[153,442]])
  const lugs=[
    panel('Right top',right,155,156,[[155,156],[156,147],[156,108],[167,97],[275,97],[285,106],[287,156]]),
    panel('Left top',left,419,156,[[419,156],[421,106],[431,97],[539,97],[550,108],[550,147],[551,156]]),
    panel('Right foot',right,155,310,[[155,310],[156,319],[156,358],[167,369],[275,369],[285,360],[287,310]]),
    panel('Left foot',left,419,310,[[419,310],[420,319],[420,358],[431,369],[539,369],[549,360],[551,310]])]
  function ease(t,a,b){
    const u=min(1,max(0,(t-a)/(b-a)))
    return u*u*(3-2*u)
  }
  function pose(t){
    glue.rotation.y=-half*ease(t,0,.21)
    right.rotation.y=half*ease(t,.05,.4)
    rear.rotation.y=half*ease(t,.105,.45)
    left.rotation.y=half*ease(t,.16,.5)
    // Nest the internal surfaces a fraction of a mm behind the ink so
    // the faces never compete for the same depth as their retaining tabs.
    glue.position.x=.42*ease(t,.36,.5)
    for(const [i,tab] of lugs.entries()){
      const sign=i<2?-1:1
      tab.rotation.x=sign*half*ease(t,.51,.72)
      tab.position.y=(i<2?0:-154)+sign*.42*ease(t,.52,.74)
    }
    lid.rotation.x=-half*ease(t,.677,1)
    base.rotation.x=-lid.rotation.x
    cap.rotation.x=-1.85*ease(t,.55,.82)+.25*ease(t,.91,1)
    toe.rotation.x=-cap.rotation.x
    cap.position.y=132-.4*ease(t,.945,1)
    toe.position.y=-cap.position.y
  }
  const stages=[
    ['The print','Four faces share a strip of board. The round notch above the name gives a thumb room to lift the lid.'],
    ['Make a sleeve','Turn the three long scores. The narrow tab slips inside the last panel to join the seam.'],
    ['Fold the wings','The short flaps fold in first. Each leaves room for the opposite flap and supports the large panel above it.'],
    ['Tuck both ends','The two large panels swing in from opposite faces. Slide the rounded tabs inside the walls.'],
    ['Ready for the shelf','Follow the stream of milk around the corner. Turn the carton to see how the ring becomes a handle.']
  ]
  let t=1,yaw=0,pitch=0,zoom=1,drag,anim
  const bounds=new T.Box3(),center=new T.Vector3()
  function render(){
    pose(t)
    const tilt=ease(t,0,.51)
    origin.rotation.set(.36*tilt+pitch,-.57*tilt+yaw,0,'XYZ')
    paper.position.set(0,0,0)
    paper.updateWorldMatrix(true,true)
    bounds.makeEmpty()
    for(const panel of faces)bounds.expandByObject(panel,true)
    bounds.getCenter(center)
    center.applyQuaternion(origin.quaternion.clone().invert())
    paper.position.copy(center).negate()
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    camera.left=-w/2
    camera.right=w/2
    camera.top=h/2
    camera.bottom=-h/2
    camera.zoom=zoom*.82*min(w/max(94,bounds.max.x-bounds.min.x),h/max(94,bounds.max.y-bounds.min.y))
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    el('fold').value=Math.round(t*1000)
    const i=t<.05?0:t<.51?1:t<.715?2:t<.998?3:4
    if(el('title').textContent!==stages[i][0]){
      el('step').textContent='0'+(i+1)
      el('title').textContent=stages[i][0]
      el('desc').textContent=stages[i][1]
    }
    for(const [key,v] of [['flat',0],['open',.5],['close',1]])
      el(key).setAttribute('aria-pressed',String(t===v))
    el('fold').setAttribute('aria-valuetext',Math.round(100*t)+' percent · '+stages[i][0])
  }
  function stop(){
    if(anim)cancelAnimationFrame(anim)
    anim=undefined
    el('play').textContent=t===1?'Watch it fold':t===0?'Fold the carton':'Continue folding'
  }
  function reset(){
    yaw=pitch=0
    zoom=1
    render()
  }
  for(const [id,v] of [['flat',0],['open',.5],['close',1]]){
    el(id).onclick=()=>{t=v;stop();reset()}
  }
  el('play').onclick=()=>{
    if(anim)return stop()
    if(t===1)t=0
    const epoch=performance.now()-t*8500
    function frame(ms){
      t=max(0,min(1,(ms-epoch)/8500))
      render()
      if(t===1)stop()
      else anim=requestAnimationFrame(frame)
    }
    el('play').textContent='Pause'
    anim=requestAnimationFrame(frame)
  }
  el('fold').oninput=e=>{t=e.target.valueAsNumber/1000;stop();render()}
  el('guides').onchange=e=>{face.map=e.target.checked?guides:ink;render()}
  el('reset').onclick=reset
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}
  canvas.onlostpointercapture=()=>{drag=null}
  canvas.onpointermove=e=>{
    if(!drag)return
    yaw=drag[2]+(e.clientX-drag[0])*.011
    pitch=drag[3]+(e.clientY-drag[1])*.011
    render()
  }
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    yaw+=(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0)*PI/12
    pitch+=(e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0)*PI/12
    render()
  }
  canvas.onwheel=e=>{
    if(e.ctrlKey||e.metaKey)return
    e.preventDefault()
    zoom=min(2.5,max(.6,zoom*Math.exp(-e.deltaY*.001)))
    render()
  }
  el('notice').hidden=true
  new ResizeObserver(()=>{
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
    render()
  }).observe(el('studio'))
}
