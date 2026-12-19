// Explore owns these keys. Keep the location first and the contextual
// train or lift instructions last so play.js can update them in place.
const sections=[
  ['Find your way',[
    ['WASD','Walk'],['Mouse / IJKL','Look around'],['Shift / Z','Run / precision'],['Tab','Store map'],
    ['1–3','Floors'],['O','Lantern Lift'],['F','Ride or leave train'],['N','Next tour stop']
  ]],
  ['Browse the toys',[
    ['[ ]','Previous / next shelf'],['G','Next display'],['8 / 9','Walls / islands'],
    ['Shift + G / 8 / 9','Previous display'],['H','Reference image'],['E','Inspect or interact'],
    [', .','Turn a figure'],['C','Cart or eye height']
  ]],
  ['Visit a place',[
    ['4','Wander Stage'],['5','Parking lot'],['6','Crew lockers'],['7','Shipping dock'],
    ['Q','Checkout / snack shelf'],['Shift + Q','Shop guide'],['Backspace','Put last item back'],
    ['U','Pickup room'],['X','Snack Express'],['0','Show or hide shoppers']
  ]],
  ['View and sound',[
    ['V','Color / grayscale'],['B','Fronts / cartons'],['R','Level the view'],
    ['− +','Look speed'],['P','Retry mouse capture'],['M','Mute sound'],['Enter','Fullscreen'],['Esc','Pause']
  ]]
]

export function visitorHelp(browse,bus,cameras){
  browse.innerHTML='<strong></strong><div class="visitor-keys">'+
    '<span><kbd>G</kbd> Displays</span><span><kbd>Tab</kbd> Map</span>'+
    '<button type="button" aria-controls="visitor-help" aria-keyshortcuts="/ Shift+/" aria-expanded="false">'+
    '<kbd>?</kbd> Keys</button>'+
    '<button type="button" aria-controls="product-guide" aria-keyshortcuts="Shift+Q" aria-haspopup="dialog">'+
    '<kbd>⇧ Q</kbd> Guide</button></div><span></span>'
  const button=browse.querySelector('button')
  const panel=document.createElement('aside')
  panel.id='visitor-help'
  panel.hidden=true
  panel.tabIndex=-1
  panel.setAttribute('aria-labelledby','visitor-title')
  const available=([key])=>key!=='Enter'||document.fullscreenEnabled&&document.documentElement.requestFullscreen
  panel.innerHTML='<header><h2 id="visitor-title">Explore controls</h2><span>PgUp / PgDn</span>'+
    '<button type="button"><kbd>?</kbd> Close</button></header>'+
    '<div>'+sections.map(([heading,rows])=>'<section><h3>'+heading+'</h3><dl>'+
      rows.filter(available).map(([key,name])=>'<dt><kbd>'+key+'</kbd></dt><dd>'+name+'</dd>').join('')+
    '</dl></section>').join('')+'</div>'
  document.body.append(panel)
  const scrollHint=panel.querySelector('header span')
  new ResizeObserver(()=>{
    if(!panel.hidden)scrollHint.hidden=panel.scrollHeight<=panel.clientHeight
  }).observe(panel)
  let previous
  function show(open){
    if(open!==panel.hidden)return
    if(open)previous=document.activeElement
    panel.hidden=!open
    button.setAttribute('aria-expanded',String(open))
    if(open){
      panel.scrollTop=0
      panel.focus({preventScroll:true})
    }else if(!browse.hidden)previous?.focus({preventScroll:true})
  }
  button.addEventListener('click',()=>show(panel.hidden))
  panel.querySelector('button').addEventListener('click',()=>show(false))
  bus.on('control:active',on=>{if(!on)show(false)})
  bus.on('action',action=>{if(action==='toggleView'||action==='scan')show(false)})
  // Pointer lock directs wheel events to the canvas even over the guide.
  window.addEventListener('wheel',e=>{
    if(panel.hidden||e.ctrlKey||e.metaKey||e.altKey||panel.contains(e.target))return
    e.preventDefault()
    e.stopPropagation()
    panel.scrollTop+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?panel.clientHeight:1)
  },{capture:true,passive:false})
  window.addEventListener('keydown',e=>{
    if(browse.hidden||cameras.active===cameras.overview||e.ctrlKey||e.metaKey||e.altKey)return
    if(e.code==='Slash'||e.key==='?'){
      e.preventDefault()
      if(!e.repeat)show(panel.hidden)
      return
    }
    if(panel.hidden||e.key==='Shift')return
    // Keys pressed while help is open belong to help, not to the floor.
    e.stopPropagation()
    if(e.code==='PageUp'||e.code==='PageDown'){
      e.preventDefault()
      panel.scrollTop+=(e.code==='PageUp'?-1:1)*panel.clientHeight*.75
    }else show(false)
  },true)
  // The regular shortcut strip has its own keycaps. Leave the last
  // text node empty until a ride or a lift needs instructions.
  return ''
}
