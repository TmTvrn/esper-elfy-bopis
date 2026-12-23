import {shardling} from '../../../../art-source/shelf-atlas/display-lab/floor/shardling.js'
import {T,Facets,V,cos,sin,tau,random} from '../study/facets.mjs'
import {GLTFLoader} from '../../../../archive/gray-store/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
export {T,V,Facets,tau,sin,cos}
export const {rows,assets}=window.park
export const ticks=[],videos=[],solids=[],work=[]
export const scene=new T.Scene(), decks=Array.from({length:4},()=>new T.Group())
scene.add(...decks)
export const ink='#15142c',cream='#fff3c9',gold='#ffaf44',aqua='#71f5fc',pink='#ff5c9c',violet='#7d51ce',steel='#46516b',rng=random(138)
export const palette=[pink,gold,aqua,'#a6ec55','#9474ff','#fd6540']
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
export function solid(l,x,z,w,d){
  solids.push([l,x-w/2,x+w/2,z-d/2,z+d/2])
}
export function block(g,x,z,w,d){
  const pos=g.localToWorld(V(x,0,z))
  solid(g.userData.deck,pos.x,pos.z,g.userData.side?d:w,g.userData.side?w:d)
}
export function finish(g,b,name){const obj=b.mesh(name);g.add(obj);return obj}
export const line=(b,points,r,c)=>b.line(points.map(p=>V(...p)),r,c,1,6)
export function hoop(b,x,y,z,rx,ry,r,c,angle=0){
  b.line(t=>V(x+rx*cos(t*tau)*cos(angle),y+ry*sin(t*tau),z+rx*cos(t*tau)*sin(angle)),r,c,24,6)
}
export function arch(b,z,w,h,c,t=.36,base=2.9){
  b.line(a=>V(w*cos(a*Math.PI),base+(h-base)*sin(a*Math.PI),z),t,c,18,7)
  for(const s of [-1,1])b.drum(w*s,0,z,t*1.25,t,base,c,8)
}
export function face(b,x,y,z,r,c){
  b.ball(x,y,z,r,r*.83,r*.85,c,9,6)
  for(const s of [-1,1]){
    b.ball(x+s*r*.38,y+.06*r,z+.73*r,r*.22,r*.29,r*.13,ink,7,4)
    b.ball(x+s*r*.38-.04*r,y+.14*r,z+.85*r,r*.09,r*.11,r*.054,cream,6,3)
  }
}
export function flat(g,x,y,z,w,h,map,rot=0){
  const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.36,side:T.DoubleSide}))
  p.position.set(x,y,z);p.rotation.y=rot;g.add(p);return p
}
export function canvas(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  return [ctx,tex]
}
const signs=new Map()
export function sign(g,msg,x,y,z,w,h,fg=cream,bg=ink,rot=0){
  const key=[msg,fg,bg,w/h].join('~')
  if(!signs.has(key)){
    const a=768,b=Math.min(400,Math.round(a*h/w)),[ctx,tex]=canvas(a,b)
    ctx.fillStyle=bg;ctx.fillRect(0,0,a,b);ctx.strokeStyle=fg;ctx.lineWidth=4;ctx.strokeRect(7,7,a-14,b-14)
    ctx.fillStyle=fg;ctx.font='900 '+Math.round(b*.61)+'px sans-serif'
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(msg,a/2,b*.54,a-35)
    signs.set(key,tex)
  }
  return flat(g,x,y,z,w,h,signs.get(key),rot)
}
const images=new Map()
function image(id){
  if(!images.has(id)){
    const i=new Image();i.src=assets[id]
    images.set(id,i.decode().then(()=>i))
  }
  return images.get(id)
}
export function print(g,id,x,y,z,w,h,rot=0){
  if(!assets[id])throw Error(id)
  const tex=new T.Texture();tex.colorSpace=T.SRGBColorSpace
  const p=flat(g,x,y,z,w,h,tex,rot)
  work.push(image(id).then(i=>{
    const ratio=Math.min(w/i.width,h/i.height)
    p.scale.set(ratio*i.width/w,ratio*i.height/h,1)
    tex.image=i;tex.needsUpdate=true
  }))
}
export function cinema(g,id,x,y,z,w){
  const v=document.createElement('video')
  v.muted=true;v.loop=true;v.playsInline=true;v.src=assets[id];v.preload='auto'
  const tex=new T.VideoTexture(v);tex.colorSpace=T.SRGBColorSpace
  const screen=flat(g,x,y,z,w,w*.58,tex)
  v.onloadedmetadata=()=>screen.scale.y=Math.min(1,(v.videoHeight/v.videoWidth)/.58)
  videos.push({v,screen});v.load()
}
const gltfs=new Map(),loader=new GLTFLoader()
export function model(g,id,x,y,z,width,height,angle=0){
  const mount=group(g,x,y,z);mount.rotation.y=angle
  if(!gltfs.has(id))gltfs.set(id,loader.loadAsync(assets['model-'+id]))
  work.push(gltfs.get(id).then(({scene:proto})=>{
    const obj=proto.clone()
    const bounds=new T.Box3().setFromObject(obj),size=bounds.getSize(V()),center=bounds.getCenter(V())
    const k=Math.min(width/Math.max(size.x,size.z),height/size.y)
    obj.scale.multiplyScalar(k)
    obj.position.sub(V(center.x,bounds.min.y,center.z).multiplyScalar(k))
    mount.add(obj)
  }))
  return mount
}
export function rack(g,b,r){
  const list=rows.filter(row=>row.id===r.id&&row.slot)
  const n=Math.max(1,Math.ceil(list.length/12)),h=.68*n
  const z=-6.8
  b.box(0,2.8,z-.35,15,5.6,.5,r.base)
  b.box(0,h/2+.28,z,13.2,h+.38,.4,ink)
  for(let i=0;i<=n;i++){
    b.box(0,.28+.68*i,z+.25,13.55,.09,.86,steel)
    b.box(0,.31+.68*i,z+.7,13.55,.045,.05,r.accent)
  }
  block(g,0,z,15,1.5)
  if(list.length){
    const [c,tex]=canvas(12*208,n*128)
    flat(g,0,h/2+.3,z+.46,13.2,h,tex)
    const art={cookies:'quantum-cookies',crisps:'chromabyte','gunkworks-kit':'gunkworks-kit','patchbay':'patchbay-mini-synth','grins-mab_milktooth':'milktooth-ring'}
    work.push((async()=>{
      for(const [i,item] of list.entries()){
        const xx=i%12*208,yy=Math.floor(i/12)*128
        c.fillStyle=palette[(i+3)%6];c.fillRect(xx+5,yy+8,198,113)
        c.fillStyle=ink;c.fillRect(xx+10,yy+12,188,105)
        const id=art[item.key]?'vendor-'+art[item.key]:'face-'+item.key
        if(assets[id]){
          const pic=await image(id)
          c.drawImage(pic,xx+13,yy+16,96,96)
        }else{
          c.fillStyle=palette[(i+4)%6];c.beginPath();c.arc(xx+62,yy+62,41,0,tau);c.fill()
          c.fillStyle=ink;c.font='bold 34px sans-serif';c.fillText(item.name.slice(0,2),xx+36,yy+74)
        }
        c.fillStyle=cream;c.font='bold 20px sans-serif'
        const words=item.name.split(' ')
        c.fillText(words[0],xx+114,yy+41,80);c.fillText(words.slice(1).join(' '),xx+114,yy+63,80)
        c.fillStyle=r.accent;c.fillText(item.slot,xx+114,yy+97)
      }
      tex.needsUpdate=true
    })())
  }
  if(r.logo)print(g,r.id,0,5.27,z+.53,8.4,1.68)
  if(!list.length)sign(g,r.name.toUpperCase(),0,2.9,z+.37,7,.85,r.accent)
  for(const s of [-1,1]){
    b.box(s*7.28,2.9,z+.22,.22,5.8,.4,r.accent)
    b.ball(s*7.28,5.85,z+.22,.37,.46,.37,gold,7,4)
  }
}

// A pack can contain several meshes with the same model key (glass etc).
// Keep the first complete rendition when two packs contain the same toy.
export const displays=[]
const sculpts=new Map()
export async function populate(){
  for(const src of ['station','loop','attic','collectibles']){
    const raw=assets['model-'+src].split(',')[1]
    const binary=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),c=>c.charCodeAt(0))
    const pack=await loader.parseAsync(binary.buffer,'')
    const found=new Map()
    for(const part of [...pack.scene.children]){
      const id=part.userData.model
      if(!found.has(id))found.set(id,new T.Group())
      found.get(id).add(part)
    }
    for(const [id,m] of found)if(!sculpts.has(id))sculpts.set(id,m)
  }
  sculpts.set('shardling',shardling())
  let count=0
  for(const {g,list} of displays){
    for(const [i,r] of list.entries()){
      const obj=sculpts.get(r.key==='amethyst_crawler'?'shardling':r.key)
      if(!obj)throw Error('No packed figure for '+r.key)
      const bounds=new T.Box3().setFromObject(obj),size=bounds.getSize(V()),center=bounds.getCenter(V())
      const k=Math.min(.85/Math.max(size.x,size.z),.88/size.y)
      const m=group(g,(i%10-4.5)*1.06,.39+Math.floor(i/10)*1.01,-5.96)
      obj.position.set(-center.x*k,-bounds.min.y*k,-center.z*k)
      obj.scale.setScalar(k);m.add(obj);count++
    }
  }
  return count
}
export function showcase(g,b,r){
  const list=rows.filter(row=>row.id===r.id&&row.kind==='cast'&&row.state.startsWith('active'))
  if(!list.length)return
  const caseGroup=group(g)
  displays.push({g:caseGroup,list})
  for(let row=0;row<Math.ceil(list.length/10);row++){
    b.box(0,.31+row*1.01,-5.96,10.8,.15,1.04,r.base)
    b.box(0,.36+row*1.01,-5.44,10.8,.04,.06,r.accent)
  }
  block(g,0,-5.96,10.8,1.06)
}
