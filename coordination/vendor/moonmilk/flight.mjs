// Absolute time, including the pour, drives both live playback and the film.
// The first and last views coincide, even after scrubbing between scenes.
export const seconds=16
export const tau=Math.PI*2
export function fade(t,start,end){
  const u=Math.min(1,Math.max(0,(t-start)/(end-start)))
  return u*u*(3-2*u)
}
export function between(t,a,b,c,d){
  return fade(t,a,b)*(1-fade(t,c,d))
}
export const mix=(a,b,t)=>a+(b-a)*t

export function flight(phase){
  const f=phase-Math.floor(phase),t=f*seconds,beat=tau*f
  const turn=fade(t,11.3,14.95)
  const close=between(t,4.03,6.6,9.39,11.36)
  const follow=between(t,3.91,5.39,9.39,11.36)
  const push=between(t,1.24,3.2,4.1,6.16)
  const rise=between(t,7.59,9.45,11.65,14.42)
  return {
    t,beat,turn,close,push,rise,
    // The folds reset while the camera is looking above the cup.
    age:t<1.61||t>10.5?-1:t-1.61,
    clock:6.1+Math.sin(beat-.616)*2.65,
    halo:1-close,
    sky:between(t,7.8,10,11.95,14.4),
    title:1-between(t,1.62,2.29,13.66,14.61),
    line:between(t,2.23,2.88,4.25,4.91),
    message:between(t,9.12,9.92,11.98,12.75),
    // Use a physical anchor in the sculpt, then place it in the frame.
    focus:[mix(55,-311,follow),mix(635,139,follow),129*follow],
    x:mix(1014-59*push,720,close),
    y:mix(439,459,follow)+1220*rise,
    size:mix(.576+.046*push,2.895,close),
    yaw:mix(-.165+.311*Math.sin(beat),0,close)+turn*tau,
    pitch:mix(.126+.06*Math.sin(beat),-.144,close)
  }
}

// For each leaf the UV print covers one third of the full sleeve.
export function leafAt([x,y]){
  const page=Math.min(2,Math.floor(x*3))
  return [page,(3*x-page-.5)*123,(.5-y)*91,1]
}

export function starTrip(s,idx,[u,v],from,dest){
  const {t,beat}=s
  const leave=fade(t,6.54+idx*.257,8.92+idx*.214)
  const home=fade(t,11.89+idx*.147,13.95+idx*.126)
  const a=Math.PI*leave,b=Math.PI*home
  const skyX=89+u*1262,skyY=108+v*605+9*Math.sin(beat*5+idx)
  const x=mix(from[0],skyX,leave)+Math.sin(a)*(91-idx*42)
  const y=mix(from[1],skyY,leave)-159*Math.sin(a)
  return {
    x:mix(x,dest[0],home)+Math.sin(b)*(161-idx*67),
    y:mix(y,dest[1],home)-Math.sin(b)*282,
    leave,home,alpha:fade(leave,0,.1)*(1-fade(home,.79,1)),
    size:(24+leave*21+6*Math.sin(beat*9-idx*1.16))*(1-.78*home)
  }
}
