import {mountRoom} from 'floor/reelroom-game.js'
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
  if(enabled)sound([[5,0,.14,.13,1240],[12,.12,.16,.11,1120]])
  host.querySelector('.rr').focus({preventScroll:true})
}
mountRoom(host,{sound,leave:toggle,returnLabel:'Sound off',reduced:matchMedia('(prefers-reduced-motion: reduce)').matches})
const button=host.querySelector('.rr-return')
button.setAttribute('aria-pressed','false')
button.title='Toggle sound'
