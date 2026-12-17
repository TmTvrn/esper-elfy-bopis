// Shared by the real reticle and the offline roster. A cast with motion
// contributes to the tableau, but has no static instance to take home.
const bullies=new Set(['pincer','rotor','wizard','stepper','poles','mimic','die','bonk'])
export const inRoster=id=>!!id&&!bullies.has(id)
export const canInspect=(placement,id=placement.model)=>inRoster(id)&&!placement.motion&&!placement.logo
