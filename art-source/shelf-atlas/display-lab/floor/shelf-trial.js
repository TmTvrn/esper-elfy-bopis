// Each mini-game supplies its own UI and imports only on first use.
// The shop keeps the current player, basket and exact place in the aisle.
export function shelfTrial({id,title,css,load}){
  let style
  function stylesheet(){
    if(!style)style=new Promise((resolve,reject)=>{
      const link=document.createElement('link')
      link.rel='stylesheet'
      link.href=css.href
      link.onload=resolve
      link.onerror=()=>{style=null;link.remove();reject(Error('Missing styles for '+title))}
      document.head.append(link)
    })
    return style
  }

  return function open({controls,bus,reduced,player},options={}){
    const pointer=controls?.pointerLook
    if(!pointer||typeof document==='undefined'||document.getElementById(id))return
    const dialog=document.createElement('dialog')
    dialog.id=id
    dialog.setAttribute('aria-label',title)
    const wait=document.createElement('p'),back=document.createElement('button')
    wait.textContent='Opening '+title+'…'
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
      if(e.key==='Escape'&&!e.isComposing){e.preventDefault();leave()}
    })
    player?.stop()
    pointer.release()
    dialog.showModal()
    Promise.all([load(),stylesheet()]).then(([mount])=>{
      if(dialog.open)destroy=mount(dialog,{...options,reduced,leave,sound:notes=>bus.emit('sound',notes)})
    }).catch(error=>{
      if(!dialog.open)return
      wait.textContent='Could not open '+title+'. Please try the shelf again.'
      dialog.replaceChildren(wait,back)
      console.error(error)
    })
  }
}
