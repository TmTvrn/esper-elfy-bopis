import {shelfTrial} from './shelf-trial.js'

export const openCalyx=shelfTrial({
  id:'calyx-trial',title:'Calyx Orbit',
  css:new URL('./calyx.css',import.meta.url),
  load:async()=>(await import('./calyx-game.js')).mountCalyx
})
