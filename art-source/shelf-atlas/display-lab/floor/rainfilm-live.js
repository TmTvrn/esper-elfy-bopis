import {
  BoxGeometry,CatmullRomCurve3,CylinderGeometry,Group,Mesh,MeshBasicMaterial,MeshPhongMaterial,
  PlaneGeometry,SphereGeometry,SRGBColorSpace,TextureLoader,TorusGeometry,TubeGeometry,Vector3,VideoTexture
} from 'three'
import {bake,part} from './wonder.js'
import {marquee} from './rainfilm-feature.js'

const {PI}=Math
const {x,y,z,w,h}=marquee
const ink=0x1d153b,black=0x15152d,pool=0x006492,sky=0x16d5f1,foam=0xabfcff
const gold=0xffb53c,pearl=0xfff1c1,rose=0xf82c73,grape=0x822892

// The two arms continue the curved drinking tube in the packaging.
// Their ends are open under the enamel couplings.
export function cinemaFrame(){
  const frame=new Group(),block=new BoxGeometry(),post=new CylinderGeometry(1,1,1,16)
  const ball=new SphereGeometry(1,12,9)
  const box=(x,y,z,W,H,D,c)=>part(frame,block,c,x,y,z,W,H,D)
  const drop=(x,y,z,d,c)=>part(frame,ball,c,x,y,z,d,d,d)
  const rail=(x,y,z,d,H,c)=>part(frame,post,c,x,y,z,d,H,d)
  box(0,0,0,w+.16,h+.182,.149,ink)
  box(0,0,0,w+.205,h+.077,.117,pool)
  for(const s of [-1,1]){
    const hinge=s*(w/2+.079)
    const clamp=s*.91
    box(0,s*(h/2+.066),0,w+.1,.081,.188,pool)
    box(0,s*(h/2+.039),0,w+.132,.021,.196,sky)
    box(0,s*(h/2+.015),0,w+.058,.028,.19,black)
    box(hinge,0,0,.078,h+.134,.196,pool)
    box(hinge-s*.048,0,0,.013,h+.04,.19,gold)
    rail(clamp,1.03,0,.035,.502,black)
    for(const [v,r,t,c] of [[1.261,.118,.04,ink],[1.222,.069,.059,gold],[1.05,.042,.31,grape],
        [.973,.066,.148,ink],[.987,.071,.05,rose],[.92,.097,.048,gold]])
      rail(clamp,v,0,r,t,c)
    const line=[[-.02,-.729],[.127,-.55],[.185,-.276],[.139,-.091],
      [.074,.082],[.139,.273],[.227,.398],[.243,.538],[.191,.612],[.105,.602],[.074,.55]]
    const pipe=new CatmullRomCurve3(line.map(([u,v])=>new Vector3(hinge+s*u,v,0)))
    part(frame,new TubeGeometry(pipe,44,.058,12),sky,0,0,0)
    for(const face of [-1,1]){
      part(frame,new TubeGeometry(pipe,36,.011,6),foam,0,.013,face*.05)
      for(const v of [-.801,.805])
        drop(hinge,v,.079*face,.061,gold)
      for(const v of [-.619,-.465,-.311]){
        const a=s*(w/2+.09)
        drop(a,v,.097*face,.024,foam)
      }
      for(let i=0;i<5;i++)drop(s*(.325+i*.105),-.875,.095*face,.021,i%2?pearl:gold)
      for(const k of [-1,1]){
        const u=s*(w/2+.016)
        box(u,.721*k,.102*face,.044,.199,.014,rose)
      }
    }
    for(const [u,v,k] of [[.114,.337,.026],[.33,.628,.057],[.319,.767,.024]])
      drop(hinge+u*s,v,0,k,foam)
    const plug=rail(hinge+.074*s,.539,0,.081,.069,rose)
    plug.rotation.z=-s*.374
  }
  // A small porthole at the foot of the sign, held by two metal webs.
  box(0,-.867,0,.522,.069,.208,ink)
  const badge=new TorusGeometry(.102,.02,8,24)
  for(const face of [-1,1]){
    const cap=rail(0,-.901,.109*face,.107,.029,ink)
    cap.rotation.x=PI/2
    part(frame,badge,gold,0,-.901,.122*face)
    const bead=drop(0,-.915,.134*face,.048,sky)
    bead.scale.y=.055
    const point=part(frame,new CylinderGeometry(.002,.042,.068,8),sky,0,-.864,.133*face)
    point.rotation.z=face*.13
    drop(-face*.02,-.905,.18*face,.011,pearl)
  }
  const surround=bake(frame,new MeshPhongMaterial({vertexColors:true,shininess:37}))
  surround.name='Twin siphons • Enamel and brass'
  return surround
}

export function cinema(material){
  const assembly=new Group(),face=new PlaneGeometry(w,h)
  assembly.name='Splashworks • The Rain Catcher'
  assembly.add(cinemaFrame())
  assembly.position.set(x,y,z)
  for(const side of [-1,1]){
    const panel=new Mesh(face,material)
    panel.position.z=.101*side
    panel.rotation.y=side<0?PI:0
    panel.name=side<0?'SipZip • Entry screen':'SipZip • Return screen'
    assembly.add(panel)
  }
  return assembly
}

// One silent decoder feeds both faces. Avoid loading any frames when the
// player cannot see the sign or has requested still art. A blocked codec
// or missing optional media leaves the original printed poster in place.
export function filmPlayer({clip,still,material,texture,regatta=false,
  first=new URL('../prints/motion/sipzip.webm',import.meta.url).href}){
  const second=new URL('../prints/motion/blueberry.webm',import.meta.url).href
  clip.loop=!regatta
  let attempted=false,live=false,failed=false,sequence=0
  // Three decodes a VideoTexture in the shader. Recompile when changing
  // between still and video, otherwise the film receives gamma twice.
  function display(map){
    if(map===material.map)return
    material.map=map
    material.needsUpdate=true
  }
  const poster=()=>display(still)
  function fail(){
    if(failed)return
    clip.pause()
    poster()
    // A damaged second reel should never take the primary film offline.
    if(regatta&&clip.src===second){
      regatta=false
      clip.loop=true
      sequence++
      clip.src=first
      play()
      return
    }
    failed=true
  }
  const play=()=>{
    if(!live||failed)return
    const request=sequence
    // A delayed rejection may belong to an earlier trip down the aisle.
    // Keep a new, successful request playing even if that rejection arrives last.
    try{
      Promise.resolve(clip.play()).catch(()=>{if(request===sequence)fail()})
    }catch{fail()}
  }
  clip.addEventListener('error',fail)
  clip.addEventListener('ended',()=>{
    if(!regatta||failed||!live)return
    sequence++
    poster()
    clip.src=clip.src===first?second:first
    play()
  })
  clip.addEventListener('playing',()=>{if(live&&!failed)display(texture)})
  return function frame(visible){
    if(live===visible||failed)return
    sequence++
    live=visible
    if(!live){
      clip.pause()
      return
    }
    if(!attempted){
      attempted=true
      clip.src=first
    }
    play()
  }
}

// Each screen belongs to a single floor. Distant screens use their print
// until the visitor reaches that level and can see the frame.
export function projector({scene,track,cameras,reduced,controls},
  {paint,frame,installed,inView,first,regatta=false}){
  if(typeof document==='undefined')return
  const still=new TextureLoader().load(paint)
  still.colorSpace=SRGBColorSpace
  const material=new MeshBasicMaterial({map:still,toneMapped:false})
  const sign=frame(material)
  scene.add(sign)
  track(sign,28,.02)
  sign.visible=false
  if(reduced||!document.querySelector('meta[name="'+installed+'"]'))return
  const clip=document.createElement('video')
  if(!clip.canPlayType('video/webm; codecs="vp9"'))return
  clip.preload='none'
  clip.muted=clip.defaultMuted=clip.playsInline=true
  const texture=new VideoTexture(clip)
  texture.colorSpace=SRGBColorSpace
  const tick=filmPlayer({clip,still,material,texture,regatta,first})
  const eye=new Vector3()
  const pause=()=>tick(false)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  window.addEventListener('pagehide',pause)
  return ()=>{
    if(document.hidden||!sign.visible||(!cameras.fixed&&!controls.active)||cameras.active===cameras.overview)return pause()
    cameras.active.getWorldPosition(eye)
    tick(inView(eye)&&eye.distanceToSquared(sign.position)<17**2)
  }
}

export default function rainfilm(ctx){
  return projector(ctx,{
    paint:new URL('../prints/vendors/rain-sign.webp',import.meta.url).href,
    installed:'lab-rainfilm',frame:cinema,
    regatta:typeof document!=='undefined'&&!ctx.reduced&&!!document.querySelector('meta[name="lab-sailfilm"]'),
    inView:eye=>eye.y<5&&Math.abs(eye.z-z)>.38
  })
}
