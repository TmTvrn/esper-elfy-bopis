import {shelfTrial} from './shelf-trial.js'

export const openRiftwick=shelfTrial({
  id:'riftwick-trial',title:'Riftwick and the four catches',
  css:new URL('./riftwick.css',import.meta.url),
  load:async()=>(await import('./riftwick-game.js')).mountRiftwick
})
