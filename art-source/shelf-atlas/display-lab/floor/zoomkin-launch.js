import {shelfTrial} from './shelf-trial.js'

export const openZoomkin=shelfTrial({
  id:'zoomkin-trial',title:'Zoomkin Kickturn Circuit',
  css:new URL('./zoomkin.css',import.meta.url),
  load:async()=>(await import('./zoomkin-game.js')).mountZoomkin
})
