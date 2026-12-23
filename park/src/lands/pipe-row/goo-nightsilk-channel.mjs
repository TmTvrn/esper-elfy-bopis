// The black goo channel on the east bank of the Goo Sluice: curb, trough, crossing plates, pool and header.
import {L} from './goo-plates.mjs'
import {nightsilk} from './nightsilk-trough.mjs'
import * as T from 'three'
import {ctx} from '../../core/scene-context.mjs'

export function buildNightsilkChannel({put,M,cube,chromeM,G,cyl,gooM}){

  // ======================================================================================================
  // #80 BLACK GOO "Nightsilk": the rework. A second channel on the dry east bank, across the grating from the
  // green tank; the same overhead pipes weep it into a curbed trough that runs into a round glossy pool.
  // Walk clearance: curb x 2.3..3.6 leaves 1.25 m to the shelf runs (plan x -29.0 = local 5.0) and the plates bridge it.
  // ======================================================================================================
  const iron=0x14202e, steel=0x426575, rust=0xbd5738
  const cx=2.95
  // Curb: low iron plinth with a chrome lip, lipped in teal at night.
  const [px,,pz]=L(cx,0,8.75)
  put('box',px,.19,pz,1.3,.38,13.0,iron)                         // plinth z 2.25..15.25
  for(const s of [-1,1]){
    put('box',px+s*.6,.4,pz,.1,.06,13.0,0x2c4256)
    M(cube,chromeM,px+s*.6,.44,pz,.05,.025,13.0)               // chrome lip
  }
  for(const z of [2.3,15.2]){const [,,q]=L(0,0,z);put('box',px,.4,q,1.3,.06,.1,0x2c4256);M(cube,chromeM,px,.44,q,1.2,.025,.05)}
  // The liquid, lamp ports and shop belong to one opaque lit-by-colour mesh.
  nightsilk(G)
  // Crossing plates: three steel plates with amber guides bridge the trough to the shelf runs.
  for(const z of [4.3,9.9,13.6]){
    const [X,,Z]=L(cx,0,z)
    put('box',X,.425,Z,1.8,.05,.9,steel)
    put('box',X,.455,Z-.36,1.8,.012,.06,rust);put('box',X,.455,Z+.36,1.8,.012,.06,rust)
    for(let i=-2;i<=2;i++)put('box',X+i*.36,.455,Z,.1,.012,.7,0x1c2e3e)
  }
  // Pool: a round glossy sump at the end of the trough, with a chrome rim and swirl.
  {
    // Sized to leave 1.2 m to the Mutation Station display on the east wall (plan x -29.0, z 33..36).
    const [X,,Z]=L(2.93,0,16.3)
    put('post',X,.19,Z,1.7,.38,1.7,iron)
    M(cyl,gooM,X,.41,Z,.76,.045,.76)
    M(new T.TorusGeometry(1,.035,8,40),chromeM,X,.44,Z,.8,.8,.8,Math.PI/2)
    for(const [r,a0,arc] of [[.6,.3,2.6],[.42,2.9,2.4],[.25,5.0,3.0]]){
      const m=M(new T.TorusGeometry(r,.022,6,28,arc),chromeM,X,.452,Z,1,1,1,Math.PI/2,0,a0);m.rotation.order='XYZ'
    }
    // The pressure crest and chrome pour share the Mondomold solid batch.
  }
  // Header plate on a short brass post at the head of the trough, facing the entrance.
  {
    const [X,,Z]=L(3.0,0,2.05)
    put('post',X-.62,.45,Z,.05,.9,.05,0xb0743d);put('post',X+.62,.45,Z,.05,.9,.05,0xb0743d)
    ctx.sign('NIGHTSILK',X,.84,Z,1.2,.26,'#05070c',0,'#dff7f5')
  }
 return {cx}
}
