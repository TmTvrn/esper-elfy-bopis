import {mountZoomkin} from 'floor/zoomkin-game.js'
import {createScanAudio} from 'audio'
const host=document.querySelector('main'),audio=createScanAudio()
let enabled=false
function sound(notes){
  if(!enabled)return
  audio.unlock()
  audio.play(notes)
}
function toggle(){
  audio.setMuted(enabled)
  enabled=!enabled
  button.setAttribute('aria-pressed',String(enabled))
  button.textContent=enabled?'Sound on':'Sound off'
  if(enabled)sound([[2,0,.16,.13,1240],[9,.12,.18,.11,1120]])
  host.querySelector('.zk').focus({preventScroll:true})
}
mountZoomkin(host,{sound,leave:toggle,returnLabel:'Sound off'})
const button=host.querySelector('.zk-back')
button.setAttribute('aria-pressed','false')
button.title='Toggle sound'
