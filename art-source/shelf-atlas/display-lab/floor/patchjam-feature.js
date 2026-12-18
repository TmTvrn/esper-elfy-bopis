// The front of the existing Patchbay console. Keep the full synth above
// the bench and the poster, six display packs and grille on the reverse.
import {waveColors} from './echo-pulse.js'

export const desk={x:10.9,z:31.76}
export const packs=[
  {id:'echo-pulse',name:'Echo Pulse',price:18,keywords:'wave drum red striker rhythm',
    source:'retail__echo-pulse-makers',w:420,h:420,d:160,ox:0,oy:1024,
    u:-1.12,width:.443,base:.176,capacity:2,color:'#ffbf42',
    left:[8,8,320,840],front:[344,8,840,840],right:[1200,8,320,840],
    back:[8,864,840,840],top:[864,864,840,320],bottom:[8,1720,840,320]},
  {id:'fix-flow',name:'Echo Mix',price:12,keywords:'Fix&Flow Fix Flow effects dial echo stretch',
    source:'gear__fix-flow-effects-dial',w:300,h:300,d:120,ox:1024,oy:0,
    u:-.15,width:.32,base:.211,capacity:3,color:'#38b7ff',
    front:[8,8,1008,1008],back:[8,1032,1008,1008],slot:[115,11,72,15]},
  {id:'patchbay',name:'Patchbay',price:24,keywords:'pocket mini synthesizer patch cord chord',
    source:'gear__patchbay-mini-synth',w:360,h:300,d:120,ox:0,oy:0,
    u:1.124,width:.423,base:.211,capacity:3,color:'#bafa58',
    left:[8,8,333,833],front:[357,8,1000,833],right:[1373,8,333,833],
    back:[8,857,1000,833],top:[1024,857,1000,333],bottom:[8,1706,1000,333]}
]
for(const p of packs){
  const {u,slot,h,d,base,capacity}=p
  p.copies=Array.from({length:capacity},(_,i)=>[
    u,base,.583-(d/2+(capacity-i-1)*(d+12))*.001
  ])
  if(slot){
    p.peg=base+(h-slot[1]-slot[3]/2)*.001
    p.cols=1
  }
}
export const stamps={wave:[1040,1030,468,243],mix:[1040,1291,472,84],patch:[1040,1392,465,91]}
export const drum=-.604,dial=.358
const tap=['Tick','Boom','Chime'].map((tone,i)=>({
  label:tone+' · Echo Pulse',u:drum+.145*(i-1),h:.389,w:.143,height:.395
}))
export const bank={...desk,y:0,yaw:Math.PI,front:.614,reach:2.715,slots:[
  ...tap,
  {label:'Turn the effects dial',u:.214,h:.388,w:.379,height:.38},
  {label:'Play back the wave',u:.557,h:.388,w:.286,height:.38},
  {label:'Patch a socket · Step to bend',u:.661,h:1.447,w:1.161,height:1.134},
  ...packs.map(({id,u,width})=>({id,u,h:.388,w:width,height:.422}))
]}
const stop={name:'Noise Parade • Wave studio',x:10.686,y:0,z:29.23,yaw:Math.PI,
  pitch:Math.atan2(.386-1.65,desk.z-29.23-bank.front)}
const view={from:[10.947,1.037,29.612],to:[10.912,1.051,31.568]}
export default {stop,view,brief:'Choose Explore store. Tap three wave colors with E. Pick two sockets above, turn the blue dial and press the amber switch to hear your mix. E below the poster opens Patchbay Loop. Q visits Star Post.'}

export function mixerRail(slab,disc,label){
  const ink='#151029',violet='#592597',cream='#fff3d2',deep='#2b204a'
  const sign=(title,u,h,w,H,color)=>label(title,desk.x-u,h,desk.z-.638,Math.PI,w,H,ink,color)
  for(const p of packs){
    const {u,width,base,color,name,price,peg}=p
    slab(u,.082,.588,width,.139,.072,ink)
    slab(u,.143,.627,width,.012,.009,color)
    sign(name.toUpperCase()+'  $'+price,u,.081,width-.008,.063,cream)
    if(base>.18)slab(u,.19,.379,width,.042,.423,deep)
    if(peg)slab(u,peg,.178,width,.025,.022,violet)
    slab(u,.622,.627,width,.021,.022,ink)
  }
  for(const [x,w,words] of [[drum,.538,'TAP  3'],[dial,.652,'MIX       PLAY']]){
    slab(x,.082,.588,w,.139,.073,ink)
    sign(words,x,.08,w-.095,.067,x===drum?cream:'#ffbf42')
    slab(x,.387,.217,w,.423,.103,deep)
    slab(x,.188,.388,w,.028,.456,violet)
    for(const s of [-1,1])slab(x+s*w/2,.387,.38,.014,.425,.444,deep)
  }
  for(const [i,c] of waveColors.entries())disc(drum+.145*(i-1),.147,.626,.024,.012,c)
  slab(.795,.385,.413,.187,.422,.332,ink)
  for(let j=0;j<3;j++)disc(.795,.5-.111*j,.578,.089,.029,violet)
}
