// Both Noise Parade benches share the last phrase played in this visit.
// One cue can carry many voices. Sending a new cue for each instrument
// would cut off the previous one in the shop's audio mixer.
import {waveBeat,waveHit,wavePhrase} from './echo-pulse.js'

const bands=new WeakMap()
export const effects=['Clean','Blue echo','Amber stretch','Echo + stretch']
export const scale=[0,2,4,5,9,11,12,14,-12,-10,-8,-7,-5,-3,-1,7]
export const chimeNotes=[0,2,4,7,9],pluckNotes=[7,12,16]
export const beatNotes=[12,7,4,9]
export const drumNotes=[-5,-17,2,-24]
export const beats=[.34,.257,.42]

function clean(){
  return {sockets:[0,15],end:0,bend:0,mode:0,wave:[0,1,2],synth:0,playback:0,
    crown:[2,3,1],pods:[0,1,2],strings:[0,1,2],rift:1,speed:0}
}
function push(line,key,count=3){
  line.push(key)
  if(line.length>count)line.shift()
}
export function stroke(pad,at=0){
  const note=drumNotes[pad]
  return [[note,at,.323,.349,1020],[note+12,at+.019,.147,.12,2080],
    [note+7,at+.13,.202,.144,1330],[note+12,at+.248,.179,.093,1450]]
}
export function chime(key,at=0){
  return [[chimeNotes[key],at,.622,.32,2440],[chimeNotes[key]+19,at+.013,.146,.081,3290]]
}
export function pluck(key,at=0){
  return [[pluckNotes[key],at,.435,.243,1830],[pluckNotes[key]+12,at+.019,.208,.114,2970]]
}
export function beat(key,at=0){
  return [[beatNotes[key],at,.166,.324,2790],[beatNotes[key]-12,at+.055,.125,.108,1770]]
}
function voice(b,at=0){
  const [a,z]=b.sockets.map(i=>scale[i]),note=z+b.bend
  const long=b.mode>=2,echo=b.mode%2
  const notes=[[a,at,long?.945:.62,.357,1900],[note,at+.012,long?.846:.54,.35,2800],
    [note+12,at+(long?.385:.21),.36,.159,3200]]
  if(echo)for(const [s,t,r,v,c] of notes.slice(0,2))
    notes.push([s,t+waveBeat,.61*r,.48*v,.76*c],[s,t+2*waveBeat,.57*r,.23*v,.54*c])
  return notes
}
export function patchChord(b,socket,bend){
  if(socket!=null){
    const i=b.sockets.indexOf(socket)
    if(i<0)b.sockets[b.end]=socket
    b.end=1-(i<0?b.end:i)
  }
  b.bend=bend
  b.synth++
  return voice(b)
}
export function tapWave(b,zone){
  push(b.wave,zone)
  return waveHit(zone)
}
export function turnMix(b){
  b.mode=(b.mode+1)%effects.length
  b.synth++
  return voice(b)
}
// The three-beat call uses the drummer's last three hits. The answer
// shifts the chord onto the final beat, with the selected echo and decay.
export function playWave(b){
  b.playback++
  b.synth++
  return [...wavePhrase(b.wave),...voice(b,2*waveBeat)]
}
export function playBand(b){
  b.playback++
  b.synth++
  const d=beats[b.speed],notes=[...voice(b),...stroke(b.rift,4*d)]
  for(let i=0;i<3;i++)notes.push(...waveHit(b.wave[i],i*d),...chime(b.crown[i],(1+i)*d),
    ...pluck(b.strings[i],(5+i)*d))
  for(const [i,key] of b.pods.entries())notes.push(...beat(key,(i+4)*d))
  return notes.map(([pitch,onset,ring,gain,filter])=>[pitch,onset,ring,gain*.685,filter])
}
export function noiseBand(bus){
  if(!bus)return clean()
  if(!bands.has(bus)){
    const b=clean()
    bands.set(bus,b)
    bus.on?.('start',()=>Object.assign(b,clean()))
  }
  return bands.get(bus)
}
