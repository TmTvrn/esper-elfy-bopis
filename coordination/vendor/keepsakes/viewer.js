import {createScanAudio} from 'audio'
import {mountBook} from 'floor/keepsake-book.js'
import {collection} from 'floor/keepsake-stories.js'

const main=document.querySelector('main'),album=collection()
const audio=createScanAudio()
let audible=false
function toggle(){
  audible=!audible
  audio.setMuted(!audible)
  button.textContent=audible?'Sound on':'Sound off'
  button.setAttribute('aria-pressed',String(audible))
  sound([[10,0,.2,.15,1840],[17,.11,.24,.115,1820]])
}
function sound(notes){
  if(!audible)return
  audio.unlock()
  audio.play(notes)
}
mountBook(main,{album,table:true,sound,leave:toggle,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches})
const button=main.querySelector('.kb-close')
button.setAttribute('aria-pressed','false')
