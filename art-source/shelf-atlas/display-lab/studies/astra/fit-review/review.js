const el=id=>document.getElementById(id)
const source=el('data').textContent
if(source.startsWith('{'))start(JSON.parse(source)).catch(error=>{
  el('error').hidden=false
  el('error').textContent='3D comparison unavailable. Open this file in a browser with WebGL 2. '+error.message
  console.error(error)
})

async function start(data){
  el('setup').hidden=true
  el('studio').hidden=false
  const {rows,original,neon3,depth,art}=data
  el('portrait').src=data.portrait
  const names={sheet:'01-mab-construction-comparison',coral:'02-mab-coral-enamel',orbit:'03-mab-lumina-orbit'}
  for(const [id,name] of Object.entries(names)){
    const a=el(id)
    a.querySelector('img').src=a.href=art[id]
    a.download=name+'_master.'+(id==='sheet'?'jpg':'png')
  }
  const editions=rows.filter(r=>r.id==='mab_milktooth')
  let row=editions[0]
  const unit=n=>n.toFixed(1)
  const signed=n=>(n>0?'+':'')+n
  const family=['Hushlurk','Mab Milktooth','Tallowgob','Mirebelly','Madame Devoura','Gorehusk']
  function readout(){
    const plane=+el('plane').value
    const delta=plane-row.max[2],state=delta>0?'clear':delta<0?'overlap':'contact'
    const tint=delta>0?'var(--mint)':'var(--rose)'
    el('gap').textContent=unit(Math.abs(delta))
    el('clear').textContent='mm · '+state
    el('gap').style.color=el('clear').style.color=tint
    el('offset').textContent=signed(plane)+' mm'
    el('dims').textContent=row.min.map((v,i)=>Math.round(row.max[i]-v)).join(' × ')
    el('backs').textContent=[336,392].map(d=>unit(row.min[2]+d)).join(' / ')
    el('sides').textContent=[279,292].map(d=>unit(d-Math.max(-row.min[0],row.max[0]))).join(' / ')
    el('family').replaceChildren()
    for(const name of family){
      const poses=rows.filter(r=>(r.name??'Mab Milktooth')===name)
      const pose=poses.find(r=>r.edition===row.edition)??poses[0]
      const gap=plane-pose.max[2]
      const tr=el('family').insertRow()
      tr.insertCell().textContent=name
      tr.insertCell().textContent=pose.edition==='neon3'?'Neon R3':'Original'
      const td=tr.insertCell()
      td.textContent=signed(unit(gap))+' mm'
      td.className=gap>0?'good':'bad'
    }
  }
  const blob=(text,type)=>URL.createObjectURL(new Blob([text],{type}))
  function select(){
    row=editions.find(r=>r.edition===el('edition').value)
    const a=el('guide')
    if(a.hasAttribute('href'))URL.revokeObjectURL(a.href)
    a.href=blob(row.guide,'image/svg+xml')
    a.download='mab-'+row.edition+'.svg'
    readout()
  }
  select()
  el('edition').onchange=select
  el('plane').oninput=readout
  const core=blob(data.core,'text/javascript')
  const module=blob(data.renderer.replaceAll('./three.core.js',core),'text/javascript')
  const T=await import(module)
  URL.revokeObjectURL(module)
  URL.revokeObjectURL(core)
  const loader=new T.TextureLoader()
  async function texture(url,srgb,flipY){
    const t=await loader.loadAsync(url)
    if(srgb)t.colorSpace=T.SRGBColorSpace
    t.flipY=flipY
    t.anisotropy=4
    return t
  }
  const {maps}=neon3
  const [map,normalMap,orm,aisle,coral,orbit]=await Promise.all([
    texture(maps.albedo,true,false),texture(maps.normal,false,false),texture(maps.orm,false,false),
    texture(art.aisle,true,true),texture(art.coral,true,true),texture(art.orbit,true,true)
  ])
  // Register the art inside the same centered print panel on both boxes.
  for(const t of [coral,orbit]){
    t.repeat.y=300/1152
    t.offset.y=(1-t.repeat.y)/2
  }
  const marks={aisle,coral,orbit}
  function sculpt(mesh){
    const geo=new T.BufferGeometry()
    for(const [attr,list] of Object.entries({position:mesh.pos,color:mesh.color,normal:mesh.normals,uv:mesh.uv})){
      if(list)geo.setAttribute(attr,new T.Float32BufferAttribute(list.flat(),list[0].length))
    }
    geo.setIndex(mesh.indices)
    const material=mesh.color?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({
      map,normalMap,roughnessMap:orm,metalnessMap:orm,aoMap:orm,
      normalScale:new T.Vector2(maps.scale,-maps.scale),metalness:1,roughness:1,
      side:mesh.doubleSided?T.DoubleSide:T.FrontSide
    })
    return new T.Mesh(geo,material)
  }
  const toys={original:sculpt(original),neon3:sculpt(neon3)}
  function round(w,h,r,x=0,y=0){
    const path=new T.Shape(),l=x-w/2,b=y-h/2,t=y+h/2,s=x+w/2
    path.moveTo(l+r,b);path.lineTo(s-r,b);path.quadraticCurveTo(s,b,s,b+r)
    path.lineTo(s,t-r);path.quadraticCurveTo(s,t,s-r,t)
    path.lineTo(l+r,t);path.quadraticCurveTo(l,t,l,t-r)
    path.lineTo(l,b+r);path.quadraticCurveTo(l,b,l+r,b)
    return path
  }
  const stock=(color,gloss=.5)=>new T.MeshStandardMaterial({color,roughness:gloss})
  const plum=stock(0x672041),berry=stock(0x91365b),ink=stock(0x31162f),rose=stock(0xf0736e)
  const gold=stock(0xf5b36b,.36)
  const windowMat=new T.MeshBasicMaterial({color:0xe8fdff,transparent:true,opacity:.044,depthWrite:false})
  const rib=new T.LineBasicMaterial({color:0xfffbf5,transparent:true,opacity:.70})
  const side=new T.MeshPhongMaterial({color:0xb6d3ee,transparent:true,opacity:.21,depthWrite:false,
    specular:0xffffff,shininess:50,side:T.DoubleSide})
  const label=document.createElement('canvas')
  label.width=1024
  label.height=144
  const pen=label.getContext('2d')
  pen.fillStyle='#fff1de'
  pen.textAlign='center'
  pen.textBaseline='middle'
  pen.font='900 99px system-ui'
  pen.fillText('MAB MILKTOOTH',512,73)
  const name=new T.CanvasTexture(label)
  name.colorSpace=T.SRGBColorSpace
  const lettering=new T.MeshBasicMaterial({map:name,transparent:true,alphaTest:.35})
  const crest=new T.MeshBasicMaterial({map:coral,transparent:true,alphaTest:.46})
  const cube=new T.BoxGeometry()
  const panel=new T.PlaneGeometry()
  let mark='coral',yaw=24
  function sample(canvas,folded){
    const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
    renderer.setPixelRatio(Math.min(devicePixelRatio,2))
    const camera=new T.OrthographicCamera(-450,450,450,-450,1,4500)
    const scene=new T.Scene()
    const sun=new T.DirectionalLight(0xfff3e0,2.12)
    sun.position.set(-2,4,4)
    const edge=new T.DirectionalLight(0xffc673,1.3)
    edge.position.set(4,1,-2)
    scene.add(new T.HemisphereLight(0xfff5fc,0xffc4ba,1.64),sun,edge)
    const figs={}
    for(const [edition,toy] of Object.entries(toys)){
      const fig=figs[edition]=toy.clone()
      const version=editions.find(r=>r.edition===edition)
      fig.rotation.y=version.yaw
      fig.scale.setScalar(version.size)
      fig.position.set(0,version.base,depth)
      scene.add(fig)
    }
    function put(geo,mat,x,y,z){
      const m=new T.Mesh(geo,mat)
      m.position.set(x,y,z)
      scene.add(m)
      return m
    }
    function box(x,y,z,w,h,d,mat){
      const m=put(cube,mat,x,y,z)
      m.scale.set(w,h,d)
      return m
    }
    const planes=[],walls=[]
    // Move the front piece and stretch the return to its rear datum.
    const back=folded?-392:-336
    function front(mesh){
      const offset=mesh.position.z
      planes.push(z=>mesh.position.z=z+offset)
      return mesh
    }
    function wall(mesh,rear=back,delta=0){
      walls.push(z=>{
        mesh.scale.z=z+delta-rear
        mesh.position.z=(z+delta+rear)/2
      })
      return mesh
    }
    const {width:w,height:h,base}=row
    const card=round(w,h,folded?8:35)
    card.holes.push(round(102,16,8,0,h/2-19))
    put(new T.ExtrudeGeometry(card,{bevelEnabled:false,depth:11}),plum,0,h/2,back-11)
    // The high slot lives inside the backer. A window carton repeats it on the front flap.
    if(folded){
      const top=round(w,102,9)
      top.holes.push(round(102,16,8,0,32))
      front(put(new T.ExtrudeGeometry(top,{bevelEnabled:false,depth:8}),plum,0,h-51,1))
      wall(box(0,674,0,w,22,1,plum))
      for(const sign of [-1,1]){
        // Return the clear window along each side, leaving the rear spine intact.
        box(sign*(w/2-18),393,back+46,37,540,92,plum)
        wall(box(sign*(w/2-18),649,0,37,28,1,plum))
        wall(box(sign*(w/2-3),380,0,3,510,1,windowMat),back+92)
        wall(box(sign*(w/2-2),124,0,4,5,1,gold))
        front(box(sign*(w/2-18),382,-7,37,517,14,berry))
        front(box(sign*(w/2-18),379,6,37,515,10,berry))
        front(box(sign*294,379,13,4,510,3,gold))
        front(box(sign*312,368,13,3,457,3,gold))
      }
      front(put(panel,windowMat,0,378,0)).scale.set(584,510,1)
      wall(box(0,base/2,0,w,base,1,plum))
      front(box(0,base/2,8,w,base,16,plum))
      front(box(0,111,17,w,5,2,gold))
      front(box(0,11,17,w,4,2,rose))
      const tab=front(box(w/2-7,78,0,23,12,46,gold))
      tab.rotation.z=.42
    }else{
      // Formed rear flange and clear returns. Light is kept at the edges.
      const edge=round(616,646,62)
      edge.holes.push(round(558,626,46))
      put(new T.ShapeGeometry(edge),side,0,350,back+1)
      const outline=round(558,626,46)
      const poly=outline.getPoints(10)
      const wallGeo=[]
      for(let i=1;i<poly.length;i++){
        const a=poly[i-1],b=poly[i]
        for(const [p,z] of [[a,-.5],[b,-.5],[b,.5],[a,-.5],[b,.5],[a,.5]])wallGeo.push(p.x,p.y,z)
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(wallGeo,3))
      geo.computeVertexNormals()
      wall(put(geo,side,0,350,0))
      front(put(new T.ShapeGeometry(outline),windowMat,0,350,0))
      for(const dz of [0,-12]){
        const m=new T.LineLoop(new T.BufferGeometry().setFromPoints(poly),rib)
        m.position.set(0,350,dz)
        scene.add(front(m))
      }
      for(const s of [-1,1]){
        front(box(264*s,394,-1,3,358,1,new T.MeshBasicMaterial({color:0xfff9ee})))
      }
      wall(box(0,(base+39)/2,0,495,base-39,1,berry),back,-12)
      wall(box(0,117,0,505,10,1,gold),back,-10)
    }
    const badge=put(panel,crest,0,h-62,folded?11:back+3)
    if(folded)front(badge)
    const text=front(put(panel,lettering,0,folded?59:78,folded?20:-8))
    text.scale.set(434,61,1)
    // Contact pool follows the actual game base, independent of the camera turn.
    const pad=put(new T.CircleGeometry(1,36),new T.MeshBasicMaterial({color:0x2c0e2b,transparent:true,opacity:.35}),0,base+.6,depth)
    pad.scale.set(92,55,1)
    pad.rotation.x=-Math.PI/2
    return ()=>{
      const z=+el('plane').value
      const width=canvas.clientWidth,height=canvas.clientHeight
      if(!width||!height)return
      for(const update of [...planes,...walls])update(z)
      for(const [key,fig] of Object.entries(figs))fig.visible=key===row.edition
      rib.color.set(z<=row.max[2]?0xe93857:0xfffbf5)
      badge.visible=mark!=='none'
      if(badge.visible){
        crest.map=marks[mark]
        badge.scale.set(mark==='aisle'?244:230,75,1)
      }
      const span=Math.max(824,852*height/width)
      camera.top=span/2
      camera.bottom=-span/2
      camera.left=-span*width/height/2
      camera.right=-camera.left
      const a=yaw*Math.PI/180
      const dy=210*Math.sin(2*Math.abs(a))
      camera.position.set(-1800*Math.sin(a),368+dy,1800*Math.cos(a)-200)
      camera.lookAt(0,368,-200)
      camera.updateProjectionMatrix()
      renderer.setSize(width,height,false)
      renderer.render(scene,camera)
    }
  }
  const samples=[...document.querySelectorAll('.sample canvas')]
  const render=samples.map((canvas,i)=>sample(canvas,i===1))
  function redraw(){
    readout()
    el('angle').textContent=Math.round(yaw)+'° · 658.67 × 735 · 123 base · 102 header'
    for(const button of document.querySelectorAll('[data-angle]'))button.setAttribute('aria-pressed',+button.dataset.angle===yaw)
    for(const button of document.querySelectorAll('[data-mark]'))button.setAttribute('aria-pressed',button.dataset.mark===mark)
    for(const draw of render)draw()
  }
  for(const canvas of samples){
    let start=0
    canvas.onpointerdown=e=>{
      canvas.setPointerCapture(e.pointerId)
      start=yaw-e.clientX*.52
    }
    canvas.onpointermove=e=>{
      if(!canvas.hasPointerCapture(e.pointerId))return
      yaw=Math.max(-90,Math.min(90,Math.round(start+e.clientX*.52)))
      redraw()
    }
  }
  el('edition').onchange=()=>{select();redraw()}
  el('plane').oninput=redraw
  for(const button of document.querySelectorAll('[data-angle]'))button.onclick=()=>{yaw=+button.dataset.angle;redraw()}
  for(const button of document.querySelectorAll('[data-mark]'))button.onclick=()=>{mark=button.dataset.mark;redraw()}
  el('gray').onclick=()=>el('gray').setAttribute('aria-pressed',el('board').classList.toggle('gray'))
  el('reset').onclick=()=>{
    yaw=24
    el('plane').value=-68
    el('board').classList.remove('gray')
    el('gray').setAttribute('aria-pressed',false)
    redraw()
  }
  window.addEventListener('resize',redraw)
  redraw()
  document.documentElement.dataset.ready='true'
}
