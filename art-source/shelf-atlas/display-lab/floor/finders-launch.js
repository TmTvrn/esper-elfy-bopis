import {shelfTrial} from './shelf-trial.js'

export const openFinders=shelfTrial({
  id:'finders-trial',title:'Finders and Keepers',
  css:new URL('./finders.css',import.meta.url),
  load:async()=>(await import('./finders-game.js')).mountFinders
})
