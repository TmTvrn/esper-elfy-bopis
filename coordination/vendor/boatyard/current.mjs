// A one-dimensional sailing challenge. The guide and result use the same
// continuous-time drag law, including when animation frames are dropped.
export const start=-.648
export const span=1.296
export const gates=[
  {name:'Sunbeam',center:.642,band:.134,seconds:1.64},
  {name:'Reef',center:.478,band:.112,seconds:1.55},
  {name:'Trade winds',center:.836,band:.096,seconds:1.41},
  {name:'Eddy',center:.564,band:.083,seconds:1.29},
  {name:'Deep blue',center:.766,band:.07,seconds:1.18}
]
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x))
export const distance=p=>start+span*(.18+.82*clamp(p))
export function pressure(elapsed,gate){
  // Refill on a long hold, so a player can pick the next pass.
  const t=Math.max(0,elapsed/gate.seconds)%2
  return t<1?t:2-t
}
export function judge(gate,p){
  const offset=clamp(p)-gate.center,error=Math.abs(offset)
  const exact=error<=gate.band*.33+1e-9
  const win=error<=gate.band+1e-9
  const points=exact?100:win?Math.max(50,Math.round(100-50*error/gate.band+1e-9)):0
  return {points,label:exact?'Bullseye!':win?'In the ring!':offset<0?'A little short':'Past the ring',offset}
}
export function journey(pressure,time){
  const p=clamp(pressure)
  const x=distance(p),duration=1.32+.72*p
  const t=clamp(time/duration)
  // A short impulse with a soft start, then a decaying wake. Normalize the
  // integral of t*exp(-6t)*(1-t), which reaches zero speed at both ends.
  const drag=6
  const delta=(1-Math.exp(-drag*t)*(1+drag*t))*(drag-2)+Math.exp(-drag*t)*(drag*t)**2
  const total=drag-2+Math.exp(-drag)*(drag+2)
  const factor=drag**3*t*(1-t)*Math.exp(-drag*t)/total
  const v=factor*(x-start)/duration
  return {x:t===1?x:start+(x-start)*delta/total,v,t,done:t>=1}
}
