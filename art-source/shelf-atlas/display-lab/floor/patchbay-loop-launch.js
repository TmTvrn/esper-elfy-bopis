import {shelfTrial} from './shelf-trial.js'

export const openLoop=shelfTrial({
  id:'patchbay-trial',title:'Patchbay Loop',
  css:new URL('./patchbay-loop.css',import.meta.url),
  load:async()=>(await import('./patchbay-loop-game.js')).mountLoop
})
