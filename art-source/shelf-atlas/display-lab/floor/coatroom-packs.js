// Every sale removes its paper sleeve and the contents of the die-cut
// window. Opening dimensions are offsets from the front's top left.
import {
  BoxGeometry,CanvasTexture,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,Path,
  PlaneGeometry,Shape,ShapeGeometry,SRGBColorSpace
} from 'three'
import {box,merge,post,rounded} from './gearbench-parts.js'
import {wire} from './sproutlab-parts.js'

const W=1536,H=768
const fronts={
  'coat-field-folding-room':[0,86,512,338],
  'precision-finish-craft-paints':[8,88,496,333],
  'kiln-and-line-light-tiles':[0,0,512,479],
  'doodlevolt-stroke-kit':[0,76,512,352],
  'paintpuddle-studio-roller-pods':[2,2,508,508],
  'scribblepop-star-stamps':[0,0,512,512]
}
const logos={
  'coat-field-folding-room':[2,188,287,76],
  'precision-finish-craft-paints':[38,204,438,89],
  'kiln-and-line-light-tiles':[1,68,123,371],
  'doodlevolt-stroke-kit':[60,47,402,162],
  'paintpuddle-studio-roller-pods':[68,2,389,220],
  'scribblepop-star-stamps':[65,156,387,150]
}
const face=[5,5,502,502],heading=[5,518,502,166],fold=[6,697,500,62]
function paint(kits){
  const art=new MeshBasicMaterial()
  if(typeof document==='undefined')return art
  const canvas=document.createElement('canvas')
  canvas.width=W
  canvas.height=H
  const c=canvas.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  function draw({name,tone,id},i,img,alt){
    c.save()
    c.translate(i*512,0)
    c.fillStyle=id==='scribblepop-star-stamps'?'#36134b':'#171731'
    c.fillRect(0,0,512,H)
    c.fillStyle=tone
    c.fillRect(0,693,512,71)
    c.fillStyle='#131832'
    c.fillRect(0,700,512,57)
    for(let j=0;j<12;j++){
      c.fillStyle=['#ff4762',tone,'#57dacc','#fff0c5'][j%4]
      c.fillRect(24+j*40,713,24,31)
    }
    if(img){
      if(id==='kiln-and-line-light-tiles'){
        // Pack the long vertical plaque sideways so its thin black
        // lettering retains the same texel density as the horizontal tabs.
        c.save();c.translate(256,601);c.rotate(Math.PI/2)
        c.drawImage(img,...logos[id],-83,-251,166,502)
        c.restore()
      }else c.drawImage(img,...logos[id],...heading)
      if(id==='doodlevolt-stroke-kit'&&alt){
        c.drawImage(alt,...fronts[id],7,85,498,342)
      }else if(id==='scribblepop-star-stamps'&&alt){
        c.drawImage(img,...fronts[id],128,7,256,235)
        c.drawImage(alt,0,99,512,313,37,240,438,268)
      }else c.drawImage(img,...fronts[id],...face)
    }else{
      c.fillStyle=tone
      c.font='900 72px system-ui,sans-serif'
      for(const y of [256,603])c.fillText(name,256,y,470)
    }
    c.restore()
  }
  kits.forEach((k,i)=>draw(k,i))
  art.map=new CanvasTexture(canvas)
  art.map.colorSpace=SRGBColorSpace
  art.map.anisotropy=4
  async function load(folder,suffix=''){
    const img=new Image()
    img.src=new URL('../studies/claude/vendor-production/derivatives/game/faces/'+folder+'/face'+suffix+'-512.webp',import.meta.url).href
    return img.decode().then(()=>img,()=>null)
  }
  Promise.all(kits.map(async(k,i)=>{
    const plates=await Promise.all([load(k.folder),k.second&&load(k.folder,'-2')])
    draw(k,i,...plates)
  })).then(()=>art.map.needsUpdate=true)
  return art
}
function frontPaper({window:[left,top,w,h],w:W,h:H,d}){
  const path=new Shape()
  path.moveTo(-W/2,0);path.lineTo(W/2,0);path.lineTo(W/2,H);path.lineTo(-W/2,H);path.closePath()
  const hole=new Path(),x=left-W/2,y=H-top-h,r=Math.min(w,h)*.06
  hole.moveTo(x+r,y)
  hole.lineTo(x+w-r,y);hole.quadraticCurveTo(x+w,y,x+w,y+r)
  hole.lineTo(x+w,y+h-r);hole.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
  hole.lineTo(x+r,y+h);hole.quadraticCurveTo(x,y+h,x,y+h-r)
  hole.lineTo(x,y+r);hole.quadraticCurveTo(x,y,x+r,y)
  path.holes.push(hole)
  const g=new ShapeGeometry(path,6).translate(0,0,d/2)
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/W,uv.getY(i)/H)
  return g
}
const navy=0x121527,teal=0x114342,amber=0xe88a25,cream=0xffe7ac
export const jars=[0x24236a,0x0077ee,0xd41126,0xf06417,0xffb326,0xaab8cf]
function insert({id,w,h,d,window:[x,y,a,b]}){
  const g=new Group(),inside=new Group(),v=d/2
  // Recess the coloured lining behind the actual miniatures.
  box(g,navy,0,h/2,-v+2,w-2,h-2,3)
  inside.position.set(x+a/2-w/2,h-y-b/2,v)
  g.add(inside)
  box(inside,navy,0,0,-54,a+8,b+2,4)
  if(id==='precision-finish-craft-paints'){
    for(const [j,tint] of jars.entries()){
      const u=(j-2.5)*42
      post(inside,tint,u,-6,-23,17,31)
      post(inside,cream,u,9,-23,17.3,3)
      post(inside,tint,u,16,-23,18,11)
    }
  }else if(id==='coat-field-folding-room'){
    box(inside,0xa23e1b,0,0,-41,a+14,b+8,9)
    box(inside,teal,-11,-16,-33,63,142,7)
    rounded(inside,amber,55,-7,-18,66,172,8,3).rotation.y=-.277
    for(let i=0;i<5;i++)box(inside,cream,55,i*25-53,-5,47,3,2).rotation.z=.289
    box(inside,cream,-51,-58,-16,37,49,18)
  }else{
    for(const s of [-1,1]){
      const c=s<0?0x1849be:amber
      rounded(inside,c,s*42,0,s<0?-12:-31,98,126,14,6).rotation.z=-s*.169
      wire(inside,cream,5,[[-25+s*41,41,-5],[12+s*41,14,-5],[s*41,-34,-5]])
    }
    rounded(inside,amber,0,-81,-22,179,27,26,9)
  }
  return merge('Box insert',g,15)
}
export function artStock(group,kits){
  const mat=paint(kits),stock=new Map()
  function printed(i,g,pane){
    const t=g.attributes.uv
    for(let j=0;j<t.count;j++){
      const side=!pane&&j<8
      const [x,y,a,b]=pane??(j<16?fold:face),u=t.getX(j),v=t.getY(j)
      t.setXY(j,(i*512+x+a*(side?v:u))/W,1-(y+b*(side?u:1-v))/H)
    }
    return new Mesh(g,mat)
  }
  for(const [i,k] of kits.entries()){
    const {w,h,d,name,id,copies,capacity}=k,layers=[]
    function layer(tag,source){
      const mesh=new InstancedMesh(source.geometry,source.material,capacity)
      mesh.name=name+' '+tag
      const m=new Matrix4().makeScale(.001,.001,.001)
      for(const [j,p] of copies.entries())mesh.setMatrixAt(j,m.setPosition(...p))
      layers.push(mesh)
      group.add(mesh)
    }
    const cube=new BoxGeometry(w,h,d).translate(0,h/2,0)
    if(k.window){
      // Replace the forward rectangle with the pierced paper face.
      const indices=cube.index.array
      cube.setIndex([...indices.slice(0,24),...indices.slice(30)])
      layer('window',printed(i,frontPaper(k),face))
      layer('insert',insert(k))
    }
    layer('carton',printed(i,cube))
    stock.set(id,n=>{for(const m of layers)m.count=n})
  }
  function logo(i,w,h){
    const g=new PlaneGeometry(w,h),uv=g.attributes.uv
    if(kits[i].id==='kiln-and-line-light-tiles')
      for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getY(j),1-uv.getX(j))
    return printed(i,g,heading)
  }
  return {show:(id,n)=>stock.get(id)(n),logo}
}
