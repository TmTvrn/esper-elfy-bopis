import {mountFinders} from 'floor/finders-game.js'
import {createScanAudio} from 'audio'

const audio=createScanAudio(),host=document.querySelector('main')
let enabled=false
function sound(notes){
  if(!enabled)return
  audio.unlock()
  audio.play(notes)
}
function toggle(){
  audio.setMuted(enabled)
  enabled=!enabled
  b.setAttribute('aria-pressed',String(enabled))
  b.textContent=enabled?'Sound on':'Sound off'
  if(enabled)sound([[4,0,.23,.17,1450],[7,.11,.26,.15,1520]])
}
mountFinders(host,{returnLabel:'Sound off',sound,leave:toggle})
const b=host.querySelector('.ff-back')
b.setAttribute('aria-pressed','false')
