import {mountCalyx} from 'floor/calyx-game.js'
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
  button.textContent=enabled?'Sound on':'Sound off'
  button.setAttribute('aria-pressed',String(enabled))
  if(enabled)sound([[3,0,.48,.34,2300],[10,.18,.62,.31,2700]])
}
mountCalyx(host,{sound,leave:toggle,returnLabel:'Sound off'})
const button=host.querySelector('.cx-back')
button.setAttribute('aria-pressed','false')
button.title='Toggle sound'
