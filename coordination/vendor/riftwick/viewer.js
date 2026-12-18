import {createScanAudio} from 'audio'
import {mountRiftwick} from 'floor/riftwick-game.js'

const player=createScanAudio()
let audible=false
mountRiftwick(document.querySelector('main'),{
  reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
  audio(on){
    audible=on
    player.setMuted(!on)
    if(on)player.unlock()
  },
  sound(sequence){if(audible)player.play(sequence)}
})
