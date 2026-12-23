// The last half hour: one tune, played together, each land on its own instrument.
const TUNE=[0,4,7,4,9,7,4,2, 0,4,7,12,11,7,9,null, 5,9,12,9,7,4,0,4, 2,5,9,7,4,2,0,null]
const pluck=(k,t,f,type,a,d,g,o={})=>k.tone({t,f,type,a,d,g,...o})
const VOICE={
 tide:(k,t,f)=>pluck(k,t,f,'sine',.08,.7,.2,{vib:[5,f*.008]}),star:(k,t,f)=>k.bell(t,f*2,.14,.9,0,[1,2.01]),pipe:(k,t,f)=>pluck(k,t,f/2,'triangle',.03,.6,.24,{lp:900}),
 dig:(k,t,f)=>{pluck(k,t,f,'sine',.003,.25,.24);k.noise({t,f:f*4,q:9,a:.001,d:.03,g:.12})},yard:(k,t,f)=>pluck(k,t,f/2,'square',.09,.5,.09,{lp:1100}),
 market:(k,t,f)=>k.bell(t,f,.16,.6,0,[1,2.76]),clock:(k,t,f)=>{k.bell(t,f*2,.1,.25,0,[1,3]);k.noise({t:t+.25,f:2600,q:9,a:.001,d:.02,g:.2})},collect:(k,t,f)=>pluck(k,t,f,'triangle',.004,1.1,.17,{lp:1800}),
 midway:(k,t,f)=>{pluck(k,t,f,'square',.02,.42,.07,{lp:2000,vib:[6,f*.006]});pluck(k,t,f*2,'triangle',.02,.3,.05)},paper:(k,t,f)=>{pluck(k,t,f*2,'sine',.07,.4,.13);k.noise({t,f:f*2,q:14,a:.05,d:.2,g:.1})},
 cloud:(k,t,f)=>pluck(k,t,f,'sine',.3,1.1,.17),orchard:(k,t,f)=>pluck(k,t,f,'triangle',.06,.55,.19,{vib:[6,f*.01]}),relay:(k,t,f)=>pluck(k,t,f,'square',.004,.16,.09,{lp:2600}),
 games:(k,t,f)=>pluck(k,t,f/2,'triangle',.003,.45,.24),choir:(k,t,f)=>{for(const d of[1,1.005])pluck(k,t,f*d,'triangle',.2,.8,.09,{lp:1400,vib:[4.6,f*.007]})},opal:(k,t,f)=>k.bell(t,f*2,.12,.8,0,[1,2,4.1]),
}
export const closingTune=name=>(k,D)=>{const play=VOICE[name]||VOICE.tide,step=D/TUNE.length;TUNE.forEach((n,i)=>{if(n===null)return;play(k,i*step,392*Math.pow(2,n/12));if(i%8===0)k.tone({t:i*step,f:196*Math.pow(2,n/12),a:.3,d:3,g:.07})})}
