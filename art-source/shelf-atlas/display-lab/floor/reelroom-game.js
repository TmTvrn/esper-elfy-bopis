import {makeStage} from './reelroom-stage.js'
import {cards} from './reelroom-cards.js'
import {editions} from './reelroom-edition.js'
import {initial,same} from './reelroom-state.js'

function controls(axis,title){
  const dial=axis?'window':'furniture'
  return '<div class="rr-dial"><button type="button" aria-label="Previous '+dial+'">‹</button>'+
    '<div><small>'+title+'</small><b></b></div>'+
    '<button type="button" aria-label="Next '+dial+'">›</button></div>'
}
const keys={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowDown:[1,-1],ArrowUp:[1,1]}
export function mountRoom(host,{start=initial(),reduced=false,change=()=>{},sound=()=>{},
  leave=()=>{},returnLabel='Return to shelf'}={}){
  const root=document.createElement('div')
  root.className='rr'
  root.tabIndex=-1
  root.setAttribute('role','group')
  root.setAttribute('aria-label','Rooms on a Reel')
  root.innerHTML=`
    <div class="rr-head">
      <div class="rr-title"><small>Pillow Forts</small><b>Rooms <i>on a</i> Reel</b></div>
      <button class="rr-look" title="Change view (C)">See fabric</button>
      <button class="rr-help" title="Show a clue (H)">Hint</button>
      <button class="rr-return"></button>
    </div>
    <div class="rr-floor"><canvas aria-label="A copper miniature room. Drag to look around, or turn a wheel."></canvas></div>
    <div class="rr-play">
      ${controls(0,'Furniture')}
      <div class="rr-progress" role="status" aria-live="polite">
        <small></small><div class="rr-story"></div>
      </div>
      ${controls(1,'Window')}
    </div>
    <div class="rr-foot"><span>Drag to look around</span>
    <span>← → &nbsp; Furniture &nbsp; · &nbsp; ↑ ↓ &nbsp; Window</span></div>`
  host.replaceChildren(root)
  const find=selector=>root.querySelector(selector)
  const help=find('.rr-help'),back=find('.rr-return'),look=find('.rr-look')
  let current=start,hint=false,index=0
  back.textContent=returnLabel
  back.onclick=leave
  function show(s){
    const match=same(s)
    const a=cards[s.furniture],b=cards[s.window],n=s.found.length
    current=s
    root.classList.toggle('rr-pair',match)
    find('.rr-dial b').textContent=a.name
    find('.rr-dial:last-child b').textContent=b.view
    find('.rr-progress small').textContent=n===editions?'All '+n+' residents awake':n+' / '+editions+' residents awake'
    find('.rr-story').textContent=match?a.story:hint?a.hint:'Match the fabric to the view.'
    if(match&&document.activeElement===help)root.focus({preventScroll:true})
    help.disabled=match
    help.textContent=!match&&hint?'Hide hint':'Hint'
  }
  const room=makeStage(find('canvas'),{start,sound,reduced,change(s,earned){
    hint=false
    show(s)
    change(s,earned)
  }})
  help.onclick=()=>{hint=!hint;show(current)}
  look.onclick=()=>{
    index=(index+1)%3
    room.detail(index)
    look.textContent=['See fabric','See view','Whole room'][index]
  }
  for(const [i,row] of root.querySelectorAll('.rr-dial').entries()){
    const [prev,next]=row.querySelectorAll('button')
    prev.onclick=()=>room.turn(i,-1)
    next.onclick=()=>room.turn(i,1)
  }
  root.onkeydown=e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return
    if(e.code in keys)room.turn(...keys[e.code])
    else if(e.code==='KeyC')look.click()
    else if(e.code==='KeyH')help.click()
    else return
    e.preventDefault()
  }
  show(start)
  root.focus({preventScroll:true})
  return ()=>{room.dispose();root.remove()}
}
