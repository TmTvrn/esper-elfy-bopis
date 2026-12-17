// The middle of each wipe completely fills the frame, so the change
// from a carton on the tabletop to a miniature pool stays invisible.
import {gates,journey} from './current.mjs'

export const seconds=14
export const target=gates[2]
const ease=(n,lo,hi)=>{
  const a=Math.max(0,Math.min(1,(n-lo)/(hi-lo)))
  return a*a*(3-2*a)
}
export function storyboard(phase){
  const local=phase-Math.floor(phase),t=seconds*local,a=local*Math.PI*2
  const box=t<5.6||t>=12.86
  const wipe=t<9?t-5.6:t-12.86
  const wave=ease(wipe,-.53,.53)
  const opening=ease(t,1.55,4.62)
  const push=ease(t,4.37,5.83)
  const hero=t>=12.86?1:1-ease(t,1.46,2.3)
  const unpack=t>=12.86?0:opening
  const scale=t>=12.86?.82:.82-.15*ease(t,1.92,3.37)+.74*push
  const focus=1-ease(t,7.74,8.36)
  const surge=journey(target.center,t-8)
  const finish=ease(t,9.55,11.78)
  const p=target.center*(ease(t,6.28,7.83)-ease(t,7.97,8.26))
  return {t,a,box,wave,hero,unpack,scale,focus,surge,finish,p,push:t>=12.86?0:push,
    race:ease(t,7.82,8.59),win:ease(t,9.82,10.38),tailout:ease(t,11.58,12.97)}
}
