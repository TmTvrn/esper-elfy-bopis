import {writeFileSync,readFileSync} from 'node:fs'
const rate=48000
const len=rate*33, song=new Float32Array(len)
const tones=[
 [0.22,55,.158],[0.42,62,.078],[1.3,71,.115],[2.17,74,.11],[3.14,81,.113],[4.27,78,.057],
 [5.07,52,.156],[5.31,59,.072],[6.15,67,.11],[7.07,69,.094],[8.23,71,.098],[9.16,78,.136],[9.84,83,.077],[10.35,85,.051],
 [11.03,57,.158],[11.18,64,.123],[11.5,69,.141],[12.18,73,.113],[13.18,76,.116],[13.55,81,.089],[14.17,85,.086],
 [15.08,54,.163],[15.32,61,.126],[16.18,69,.093],[16.85,71,.112],[17.5,73,.14],[18.16,76,.122],[19.12,81,.124],[19.46,85,.063],
 [20.02,55,.192],[20.16,62,.134],[21.15,71,.102],[21.66,78,.096],[22.24,81,.08],[22.63,83,.08],
 [23.04,52,.176],[23.35,59,.117],[24.18,66,.09],[25.11,69,.105],[26.01,71,.089],[26.98,74,.091],[27.82,78,.073],[28.6,81,.082],
 [29.09,57,.15],[29.33,64,.116],[30.04,69,.113],[30.57,76,.116],[31.08,81,.113],[31.45,85,.076],
]
function note([start,midi,level]){
 const omega=2*Math.PI*440*2**((midi-69)/12), delay=Math.floor(.196*rate)
 const elevated=midi>66
 for(let i=0,n=Math.round(start*rate);i<rate*5&&n<len;i++,n++){
  const t=i/rate,p=t*omega
  const bell=Math.sin(p)+.255*Math.sin(2.003*p)*Math.exp(-t*3)+.12*Math.sin(3.026*p)*Math.exp(-t*6)+.052*Math.sin(4.064*p)*Math.exp(-t*10)
  const wood=Math.sin(p)*.68+Math.sin(p*.5)*.27+Math.sin(p*1.996)*.187*Math.exp(-t*2.33)
  const env=(1-Math.exp(-t*(elevated?96:20)))*Math.exp(-t/(1.295-(midi-50)*.019))*Math.min(1,(5-t)*2)
  const value=(elevated?bell:wood)*level*env
  song[n]+=value
  if(n+delay<len)song[n+delay]+=.184*value
  if(n+delay*2<len)song[n+delay*2]+=.065*value
 }
}
for(const tone of tones)note(tone)
let sd=44,soft=0,verySoft=0
for(let i=0;i<len;i++){
 sd=(1664525*sd+1013904223)>>>0
 const t=i/rate,s=(sd/0x80000000)-1
 soft+=(s-soft)*.048
 verySoft+=(soft-verySoft)*.014
 const air=(t0,span)=>Math.exp(-(((t-t0)/span)**2))
 song[i]+=(soft-verySoft)*(.019+.077*air(4.93,.8)+.19*air(12.5,1.5)+.124*air(18.7,.97)+.02*air(22.66,.89))
 song[i]*=Math.min(1,t*5,(33-t)*2.25)
}
const bytes=Buffer.from(song.buffer)
const last=readFileSync('tidekeeper-score.f32')
if(last.length!==31*4*rate)throw Error('bad length')
for(const b of [bytes,last]){
 let p=0,rms=0
 const x=new Float32Array(b.buffer,b.byteOffset,b.length/4)
 for(const v of x){p=Math.max(Math.abs(v),p);rms+=v*v}
 console.log(x.length/rate,p,Math.sqrt(rms/x.length),x[0],x.at(-1))
}
writeFileSync('crossing-score.f32',bytes)
writeFileSync('score64.f32',Buffer.concat([bytes,last]))
