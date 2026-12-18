import {shelfTrial} from './shelf-trial.js'

export const openRoom=shelfTrial({
  id:'reelroom-trial',title:'Rooms on a Reel',
  css:new URL('./reelroom.css',import.meta.url),
  load:async()=>(await import('./reelroom-game.js')).mountRoom
})
