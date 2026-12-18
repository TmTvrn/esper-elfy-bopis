import {colors,lanes,voices} from './patchbay-notes.js'

// Resolve both ends against the actual jacks. The phone layout puts
// the four inputs below the sound bank instead of beside it.
export function cables(root,{select,connect}){
  const board=root.querySelector('.pb-routing'),scope=board.querySelector('svg')
  const leads=Array.from(scope.querySelectorAll('g'),g=>({
    paths:g.querySelectorAll('path'),dot:g.querySelector('circle'),length:0
  }))
  const plugs=[...board.querySelectorAll('.pb-plug')]
  const sockets=[...board.querySelectorAll('.pb-voice')]
  let routes,drag,skip
  function layout(){
    if(!routes)return
    const rect=scope.getBoundingClientRect()
    if(!rect.width)return
    const across=getComputedStyle(board).flexDirection!=='column'
    const point=b=>{
      const r=b.querySelector('i').getBoundingClientRect()
      return [r.left+r.width/2-rect.left,r.top+r.height/2-rect.top]
    }
    for(const [i,tone] of routes.entries()){
      const [x,y]=point(plugs[i]),[u,v]=drag?.moved&&drag.i===i?drag.to:point(sockets[tone])
      const slack=across?Math.max(35,.62*Math.abs(x-u)):Math.max(21,.61*Math.abs(y-v))
      const d=across?`M${x} ${y} C${x-slack} ${y+17}, ${u+slack} ${v-15}, ${u} ${v}`:
        `M${x} ${y} C${x+12} ${y-slack}, ${u-12} ${v+slack}, ${u} ${v}`
      const lead=leads[i]
      for(const path of lead.paths)path.setAttribute('d',d)
      lead.length=lead.paths[0].getTotalLength()
    }
  }
  function set(song,lane){
    const update=song.route!==routes
    routes=song.route
    for(const [i,b] of plugs.entries()){
      b.setAttribute('aria-pressed',String(i===lane))
      b.title='Lane '+lanes[i]+' · '+voices[routes[i]]+' · Drag to rewire'
    }
    for(const [i,s] of sockets.entries()){
      const j=routes.indexOf(i)
      s.classList.toggle('pb-connected',j>=0)
      s.style.setProperty('--led',colors[j]??'#aca9c9')
      s.setAttribute('aria-pressed',String(j===lane))
      s.title=j===lane?'Hear '+voices[i]:j<0?'Plug '+lanes[lane]+' into '+voices[i]:
        'Swap '+lanes[lane]+' and '+lanes[j]
    }
    if(update)layout()
  }
  function flash(i,t){
    const lead=leads[i]
    if(t==null||!lead.length){lead.dot.style.display='none';return}
    const p=lead.paths[0].getPointAtLength(lead.length*t)
    lead.dot.style.display='block'
    lead.dot.setAttribute('cx',p.x)
    lead.dot.setAttribute('cy',p.y)
  }
  for(const [i,plug] of plugs.entries()){
    plug.onclick=()=>{
      if(skip===i){skip=null;return}
      select(i)
    }
    plug.onpointerdown=e=>{
      if(drag||e.button!==0)return
      skip=null
      drag={i,id:e.pointerId,x:e.clientX,y:e.clientY}
      plug.setPointerCapture(e.pointerId)
    }
    plug.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return
      if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return
      const r=scope.getBoundingClientRect()
      drag.moved=true
      drag.to=[e.clientX-r.left,e.clientY-r.top]
      layout()
    }
    plug.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return
      if(drag.moved){
        const tip=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pb-voice')
        skip=i
        if(tip)connect(+tip.dataset.tone,i)
      }
      drag=null
      layout()
    }
    plug.onpointercancel=plug.onlostpointercapture=()=>{
      if(drag){drag=null;layout()}
    }
  }
  for(const [i,voice] of sockets.entries())voice.onclick=()=>connect(i)
  const observer=new ResizeObserver(layout)
  observer.observe(board)
  return {set,flash,dispose:()=>observer.disconnect()}
}
