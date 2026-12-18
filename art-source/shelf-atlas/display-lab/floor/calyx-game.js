import {stage} from './calyx-stage.js'
import {families,initial,matches} from './calyx-score.js'

const icon=(path,size=24)=>'<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>'
const petal='<path d="M12 11Q8.3 7.8 12 2Q15.7 7.8 12 11Z"/>'
const mark=icon(Array.from({length:6},(_,k)=>'<g transform="rotate('+60*k+' 12 12)">'+petal+'</g>').join('')+'<circle cx="12" cy="12" r="3.4" fill="currentColor"/>',39)
const arrow=icon('<path d="M5 9a8 8 0 1 1-.34 5M5 3v6h6"/>',26)
const band=icon('<circle cx="12" cy="14" r="7.4"/><path d="M8 4l2-2h4l2 2-4 4z"/>')
const bell=icon('<path d="M10 18V5l10-2v13M10 9l10-2"/><ellipse cx="6.5" cy="18" rx="3.5" ry="3"/><ellipse cx="16.5" cy="16" rx="3.5" ry="3"/>',21)
function stone({label},i){
  return `<button type="button" class="cx-stone cx-${i}" title="${i+1} · ${label} petals"><svg viewBox="-14 -18 28 36" aria-hidden="true">
    <path d="M0-16 9-9 13 1 7 11 0 16-7 11-13 1-9-9Z" fill="currentColor"/>
    <path d="M0-16 9-9 4-5-9-9Z" fill="#fff" opacity=".59"/>
    <path d="M4-5 9-9 13 1Z M-13 1-9-9 4-5-4 5Z" fill="#fff" opacity=".29"/>
    <path d="M-4 5 4-5 13 1 7 11Z M-4 5-7 11 0 16Z" fill="#2b092c" opacity=".43"/>
    <path d="M-13 1-4 5 7 11 0 16-7 11Z" fill="#39062a" opacity=".24"/>
    <path d="M0-16 9-9 13 1 7 11 0 16-7 11-13 1-9-9Z" stroke="#ffdfac" stroke-width=".95" fill="none"/>
    </svg><span>${label}</span></button>`
}
export function mountCalyx(host,{start=initial(),sound=()=>{},change=()=>{},
  reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,leave,returnLabel='Return to shelf'}={}){
  const root=document.createElement('div')
  root.className='cx'
  root.tabIndex=-1
  root.setAttribute('role','group')
  root.setAttribute('aria-label','Calyx Orbit jewel box')
  root.innerHTML=`
    <div class="cx-nav">
      <div class="cx-word">${mark}<span>Calyx <i>Orbit</i></span></div>
      <button class="cx-reset" title="Start again">Reset</button>
      <button class="cx-back"></button>
    </div>
    <div class="cx-stage">
      <canvas aria-label="Moonstone flower on its velvet stand. Drag to look around. Tap a petal to play its note."></canvas>
      <div class="cx-help">Drag to look around <span>✦</span> Tap petals to play</div>
    </div>
    <div class="cx-rail">
      <div class="cx-choose" role="group" aria-label="Choose a set of petals">${families.map(stone).join('')}</div>
      <div class="cx-turn">
        <button class="cx-left" aria-label="Turn left" title="Turn left · ←">${arrow}</button>
        <div class="cx-count" role="status"><b></b><small></small></div>
        <button class="cx-right" aria-label="Turn right" title="Turn right · →">${arrow}</button>
      </div>
      <div class="cx-line" aria-live="polite"></div>
      <div class="cx-options">
        <button class="cx-listen" title="Play the flower · P">${bell} Chime</button>
        <button class="cx-wear" title="Lift the ring · R">${band}<span></span></button>
      </div>
    </div>`
  host.replaceChildren(root)
  const get=s=>root.querySelector('.cx-'+s)
  const stones=[...root.querySelectorAll('.cx-stone')]
  const left=get('left'),right=get('right'),toggle=get('wear'),back=get('back')
  back.textContent=returnLabel
  back.onclick=leave
  function show(s){
    const count=matches(s),f=families[s.edition],solved=count===3
    root.classList.toggle('cx-ring',s.ring)
    root.classList.toggle('cx-aligned',solved)
    root.dataset.edition=f.label
    for(const [i,b] of stones.entries()){
      b.setAttribute('aria-pressed',String(i===s.edition))
      b.classList.toggle('cx-found',s.found[i])
      b.setAttribute('aria-label',families[i].label+(s.found[i]?' · secret found':''))
    }
    get('count').querySelector('b').textContent=s.ring?f.label+' ring':solved?f.name:count+' of 3'
    get('count').querySelector('small').textContent=s.ring?'Lifted from the case':solved?'Secret found':'Moons aligned'
    get('line').textContent=s.ring?'Turn the ring to see the copper veins beneath each petal.':
      solved?f.secret+(s.found.every(Boolean)?' All three chimes are yours.':''):
      'Turn the flower until its three gems point at the bright moons.'
    left.disabled=right.disabled=s.ring
    toggle.querySelector('span').textContent=s.ring?'Set down':'Wear ring'
    toggle.title=s.ring?'Set down the ring · R':'Lift the ring · R'
  }
  const toy=stage(root.querySelector('canvas'),{start,sound,reduced,change:s=>{show(s);change(s)}})
  for(const [i,b] of stones.entries())b.onclick=()=>toy.play('choose',i)
  left.onclick=()=>toy.play('turn',1)
  right.onclick=()=>toy.play('turn',-1)
  toggle.onclick=()=>toy.play('wear')
  get('reset').onclick=()=>toy.play('reset')
  get('listen').onclick=()=>toy.play('listen')
  const actions={ArrowLeft:left,ArrowRight:right,KeyR:toggle,KeyP:get('listen'),
    Digit1:stones[0],Digit2:stones[1],Digit3:stones[2]}
  root.onkeydown=e=>{
    if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
    if(Object.hasOwn(actions,e.code)){
      e.preventDefault()
      actions[e.code].click()
    }
  }
  show(start)
  root.focus({preventScroll:true})
  return ()=>{toy.dispose();root.remove()}
}
