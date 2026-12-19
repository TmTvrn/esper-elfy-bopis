// Original glass and wooden bell cues, generated locally on the first request.
// Times follow the show clock. A soft delayed pair puts the reply in the gallery.
export const notes=[
  [3,62,.16],[5,69,.11],[10,73,.15],[18,81,.11],[21,78,.10],[26,71,.12],
  [34.23,50,.22],[34.39,57,.13],[36.18,62,.20],[38.04,69,.17],[39.94,74,.19],
  [41.05,76,.14],[42.31,81,.13],[42.71,86,.08],[44.04,59,.23],[44.12,66,.10],
  [45.09,71,.145],[45.92,74,.14],[47.61,78,.17],[48.05,81,.10],
  [49.99,86,.16],[50.21,88,.09],
  [55.07,55,.16],[55.26,62,.11],[56.11,69,.085],[57.64,71,.09],
  [59.1,76,.225],[60.84,81,.18],[62.61,86,.16],
  [65.03,50,.16],[65.22,57,.12],[65.4,62,.12],[65.67,74,.16],[66.5,78,.096],
  [72.5,73,.12],[76,69,.11],[79,62,.09],[83.4,57,.1]
]
export function score(rate=24000){
  const samples=new Float32Array(90*rate)
  for(const [start,midi,level] of notes){
    const pitch=440*2**((midi-69)/12),speed=2*Math.PI*pitch
    const from=Math.round(start*rate),delay=Math.round(rate*.196)
    const ring=1.15-(midi-50)*.014
    for(let i=0;i<rate*4;i++){
      const t=i/rate,p=t*speed
      const bell=Math.sin(p)+.27*Math.sin(p*2.002)*Math.exp(-3*t)+.113*Math.sin(p*3.026)*Math.exp(-6*t)
      const envelope=(1-Math.exp(-t*113))*Math.exp(-t/ring)*Math.min(1,(4-t)*3)
      const value=level*bell*envelope
      samples[from+i]+=value
      samples[from+i+delay]+=.172*value
      samples[from+i+delay*2]+=.071*value
    }
  }
  return samples
}
export function chimes(button){
  let context,buffer,playing,enabled=false,origin
  button.hidden=!window.AudioContext
  function stop(){
    if(playing){playing.stop();playing.disconnect();playing=null}
  }
  button.onclick=()=>{
    if(!buffer){
      context=new AudioContext()
      const rate=24000
      buffer=context.createBuffer(1,rate*90,rate)
      buffer.copyToChannel(score(rate),0)
    }
    enabled=!enabled
    if(enabled)context.resume()
    else stop()
    button.setAttribute('aria-pressed',String(enabled))
  }
  return (time,running)=>{
    if(!enabled||!running||document.hidden){stop();return}
    if(playing&&Math.abs(context.currentTime-origin-time)<.12)return
    stop()
    playing=context.createBufferSource()
    playing.buffer=buffer
    playing.connect(context.destination)
    origin=context.currentTime-time
    playing.start(0,time)
  }
}
