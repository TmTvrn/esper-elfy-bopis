// The store owns pointer lock and the basket. The circuit never moves
// the visitor, registers another product or starts a pickup timer.
let style
function stylesheet(){
  if(!style)style=new Promise((resolve,reject)=>{
    const link=document.createElement('link')
    link.rel='stylesheet'
    link.href=new URL('./zoomkin.css',import.meta.url).href
    link.onload=resolve
    link.onerror=()=>{style=null;link.remove();reject(Error('Missing circuit styles'))}
    document.head.append(link)
  })
  return style
}

export function openZoomkin({controls,bus,reduced,player}){
  const pointer=controls?.pointerLook
  if(!pointer||typeof document==='undefined')return
  const dialog=document.createElement('dialog')
  dialog.id='zoomkin-trial'
  dialog.setAttribute('aria-label','Zoomkin Kickturn Circuit')
  const wait=document.createElement('p'),back=document.createElement('button')
  wait.textContent='Opening Kickturn Circuit…'
  back.textContent='Return to shelf'
  dialog.append(wait,back)
  document.body.append(dialog)
  let destroy
  function leave(){
    if(!dialog.open)return
    destroy?.()
    dialog.close()
    dialog.remove()
    pointer.capture()
  }
  back.onclick=leave
  dialog.addEventListener('cancel',e=>{e.preventDefault();leave()})
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation()
    if(e.key==='Escape'){e.preventDefault();leave()}
  })
  player?.stop()
  pointer.release()
  dialog.showModal()
  Promise.all([import('./zoomkin-game.js'),stylesheet()]).then(([{mountZoomkin}])=>{
    if(dialog.open)destroy=mountZoomkin(dialog,{reduced,leave,sound:notes=>bus.emit('sound',notes)})
  }).catch(error=>{
    if(!dialog.open)return
    wait.textContent='Could not open the circuit. Please try the scooter again.'
    dialog.replaceChildren(wait,back)
    console.error(error)
  })
}
