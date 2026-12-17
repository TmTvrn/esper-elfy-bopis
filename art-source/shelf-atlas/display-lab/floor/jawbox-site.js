import { STEP } from './curve.js'

// The native GLB origin is at floor level on the back wall. The whole
// shutter cycle stays behind the lip on local +Z. Across the aisle is
// Cabinet 13's Court of Fools, just beyond the end of the Loop runner.
export const jawbox = {
  key:'jawbox', name:'Cabinet 13 • Jawbox Theater', ref:44,
  level:1, x:-16.8, y:STEP, z:29.35, ry:0, scale:1,
  width:3.8, height:4.543, depth:1.478
}

// The tour and collision plan must agree with the renderer on selective
// Git LFS checkouts. Offline plan tools always verify the full installation.
export const stageFile='round-2/jawbox-theater/jawbox_theater_r2.glb'
export const hasStage=typeof document==='undefined'||!!document.querySelector('meta[name="lab-jawbox"]')
