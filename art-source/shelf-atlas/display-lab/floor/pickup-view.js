import { Vector3 } from 'three'
import { assetUrl } from '../lab/api.js'
import { items } from './pickup-route.js'
import { bearing, distance } from './pickup-walk.js'

function thumbnail(item,canvas){
  const photo=new Image()
  photo.onload=()=>{
    const [u,v,r,t]=item.uv,w=photo.width,h=photo.height
    const width=w*(r-u),height=h*(t-v),scale=180/Math.max(width,height)
    canvas.getContext('2d').drawImage(photo,w*u,h*(1-t),width,height,
      96-width*scale/2,96-height*scale/2,width*scale,height*scale)
  }
  photo.src=assetUrl(item.source)
}

const set=(node,text)=>{if(node.textContent!==text)node.textContent=text}
function task(o,near){
  const digits=n=>o.entry.padEnd(n,'_').split('').join(' ')
  switch(o.phase){
    case 'cart':return ['Rill’s pickup','Three toys · One tote','Link tote 03']
    case 'item':return [o.item.label,o.item.section,'Scan this package']
    case 'tote':return [o.item.label,'Item matched · Place in tote 03','Scan tote 03']
    case 'count':return ['Pack the order','All three fit in one bag','Bag count   '+digits(1)+'    ·    Type a digit']
    case 'tag':return ['Bag 1 of 1','All three toys · Tote 03','Attach the printed label']
    case 'stage':return ['Stage 03','Front desk · Scan location first','Store the bag']
    case 'retrieve':return ['Rill has arrived!','Rack 03 · Take bag 1 on the right','Scan bag 1']
    case 'verify':return ['Bay 03 · Gold car','Enter the driver’s code',near?'Code   '+digits(4)+'    ·    Verify':'Find the gold car']
    case 'handoff':return ['Rill verified','Bay 03 · One bag','Hand over the order']
  }
}

export function addSlip(){
  const root=document.createElement('aside')
  root.id='pickup'
  root.hidden=true
  root.innerHTML='<div class="slip"><div class="pics"></div><div><small></small><strong></strong><span></span></div></div>'+
    '<div class="crate"><b>TOTE 03</b><div></div></div><i class="bead"></i><i class="match"></i>'+
    '<div class="ping" role="status"></div><div class="ask"><i>↑</i><kbd>E</kbd><b></b></div><div class="handset"></div>'
  document.body.append(root)
  const el=s=>root.querySelector(s)
  const title=el('strong'),line=el('.slip span'),stage=el('small'),notice=el('.ping')
  const container=el('.crate b'),meter=el('.crate div')
  const action=el('.ask b'),arrow=el('.ask i'),key=el('kbd'),keys=el('.handset'),mark=el('.match')
  title.setAttribute('aria-live','polite')
  const pics=items.map(item=>{
    const c=document.createElement('canvas')
    c.width=c.height=192
    thumbnail(item,c)
    el('.pics').append(c)
    const slot=document.createElement('i')
    el('.crate div').append(slot)
    return {c,slot}
  })
  const v=new Vector3()
  return {
    hide(){root.hidden=true},
    show(order,p,target,path,auto,ready,message,camera){
      const {phase,picked,index}=order
      root.hidden=false
      const [name,sub,prompt]=task(order,ready)
      set(title,name)
      set(line,sub)
      const staged=phase==='retrieve'
      const carried=phase==='verify'||phase==='handoff'
      const packed=carried||phase==='tag'||phase==='stage'
      set(stage,'PICKUP    /    '+picked+' OF 3 COLLECTED')
      set(container,staged?'BAG 1  ·  ON RACK':carried?'BAG 1  ·  IN HAND':packed?'1 BAG  ·  PACKED':'TOTE 03')
      meter.hidden=packed||staged
      for(const [i,{c,slot}] of pics.entries()){
        c.hidden=(phase==='item'||phase==='tote')&&index!==i
        slot.classList.toggle('filled',i<picked)
      }
      const here=target&&distance(p,target)<2.55
      mark.hidden=true
      if(here&&phase==='item'){
        camera.updateWorldMatrix(true,false)
        v.copy(order.item.print).project(camera)
        if(v.z>0&&v.z<1&&Math.abs(v.x)<.95&&Math.abs(v.y)<.95){
          mark.style.left=(v.x+1)*50+'%'
          mark.style.top=(1-v.y)*50+'%'
          mark.hidden=false
        }
      }
      set(notice,message)
      root.classList.toggle('matched',ready)
      const direction=here&&path.length<=1?target:path[0]
      arrow.hidden=ready||!direction
      if(!arrow.hidden)arrow.style.transform='rotate('+(p.yaw-bearing(p,direction))+'rad)'
      key.hidden=!ready
      const meters=path.reduce((m,next,i)=>m+distance(i?path[i-1]:p,next),0)
      set(action,ready?prompt:!target?'Raising tote…':!direction?'Step clear of the display':here&&path.length<=1?
        (phase==='item'?'Aim at the marked box':'Face the label'):Math.ceil(meters)+' m    ·    '+(phase==='item'?order.item.section:target.label))
      set(keys,(auto?'F  Stop guide':target&&!ready?'F  Guide me':phase==='verify'||phase==='count'?'⌫  Correct':'E  Confirm')+'     /     Tab  Map     /     Esc  Pause')
    }
  }
}
