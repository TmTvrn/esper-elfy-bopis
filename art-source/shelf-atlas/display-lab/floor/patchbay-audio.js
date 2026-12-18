import {rate,sound} from './patchbay-wave.js'

// A single sample-clocked loop is independent of the drawing frame rate.
// Edits crossfade to a replacement buffer at the same place in the bar.
export function deck({muted=false,fail=()=>{},create=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)()}={}){
  let context,output,current,pluck,held=0,dead=false
  function ready(){
    if(dead)return false
    try{
      if(!context){
        context=create()
        output=context.createGain()
        output.gain.value=muted?0:.79
        output.connect(context.destination)
      }
      if(context.state==='suspended')context.resume().catch(()=>{if(!dead)fail()})
      return true
    }catch{
      fail()
      return false
    }
  }
  function source(channels,loop,at,start){
    const node=context.createBufferSource(),volume=context.createGain()
    const data=context.createBuffer(channels.length,channels[0].length,rate)
    channels.forEach((a,i)=>data.copyToChannel(a,i))
    node.buffer=data
    node.loop=loop
    volume.gain.setValueAtTime(0,at)
    volume.gain.linearRampToValueAtTime(loop?1:.52,at+.009)
    node.connect(volume).connect(output)
    node.onended=()=>{
      node.disconnect()
      volume.disconnect()
      if(pluck?.node===node)pluck=null
    }
    node.start(at,start*data.duration)
    return {node,volume,at,start,duration:data.duration}
  }
  function cut(item,at){
    if(!item)return
    const gain=item.volume.gain
    gain.cancelScheduledValues(at)
    gain.setValueAtTime(gain.value,at)
    gain.linearRampToValueAtTime(0,at+.011)
    item.node.stop(at+.012)
  }
  function phase(at=context?.currentTime){
    if(!current)return held
    const time=Math.max(0,at-current.at)
    return (current.start+time/current.duration)%1
  }
  function run(wave){
    if(!ready())return false
    const at=context.currentTime+.009
    const start=phase(at)
    cut(pluck,at)
    pluck=null
    cut(current,at)
    current=source([wave.left,wave.right],true,at,start)
    return true
  }
  function stop(pause=false){
    held=pause?phase():0
    if(context){
      cut(current,context.currentTime)
      cut(pluck,context.currentTime)
      current=pluck=null
    }
  }
  function audition(voice,note){
    if(current||muted||!ready())return
    const sample=sound(voice,note)
    cut(pluck,context.currentTime)
    pluck=source([sample],false,context.currentTime+.006,0)
  }
  function mute(value){
    muted=value
    if(output)output.gain.setTargetAtTime(value?0:.79,context.currentTime,.01)
  }
  return {run,phase,stop,audition,mute,playing:()=>!!current,muted:()=>muted,dispose(){
    if(dead)return
    dead=true
    stop()
    context?.close().catch(()=>{})
  }}
}
