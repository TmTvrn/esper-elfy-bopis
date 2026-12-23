// The bed of sound under every land. a: the steady layer, b: things that happen. Loop lengths differ so the pair is slow to repeat.
// The tools a recipe is given (k) are in synth.mjs.

// louder or quieter than the common level, in dB
export const BED_LEVEL={tide:0,star:0,pipe:0,dig:0,yard:0,market:0,clock:0,collect:0,midway:0,paper:0,cloud:-9,orchard:0,crew:0,under:0,out:0,quiet:-13,stage:-8,relay:-2,games:-2,choir:-3,opal:-4}
export const BEDS={
 tide:{a:(k,D)=>{k.bed(D,{f:520,g:.2,swell:.5,wave:3,brown:true});k.bed(D,{type:'bandpass',f:900,q:1.4,g:.06,swell:.8,wave:5,phase:2,pan:-.4});k.bed(D,{type:'bandpass',f:1600,q:2,g:.03,swell:.9,wave:4,pan:.5})},
   b:(k,D)=>{k.every(D,.5,1.6,t=>k.tone({t,f:k.r(260,600),f2:k.r(700,1300),d:k.r(.05,.12),g:.09,pan:k.r(-.8,.8)}))
     k.every(D,4,8,t=>{const f=k.r(70,120),p=k.r(-.7,.7);for(let i=0;i<9;i++)k.noise({t:t+i*k.r(.05,.08),f:f*k.r(3,5),q:18,d:.08,g:.5*(1-i/11),pan:p});k.tone({t,f,f2:f*1.3,type:'sawtooth',lp:500,a:.2,d:.7,g:.07,pan:p})})}},
 star:{a:(k,D)=>{k.bed(D,{f:700,g:.07,swell:.25,wave:2,brown:true});k.hum(D,147,.012)},
   b:(k,D)=>{k.every(D,1.4,3.4,t=>{const f=k.pick([1180,1330,1520,1760,2090]),p=k.r(-.8,.8);k.bell(t,f,.1,.5,p,[1,2.01]);if(k.rnd()<.6)k.bell(t+.11,f*k.pick([1.19,1.41]),.08,.6,p,[1,2.01])})
     k.every(D,3,6,t=>{const p=k.r(-1,1),d=k.r(.6,1.1);k.noise({t,f:300,f2:k.r(1800,2800),q:3,a:d*.7,d:d*.4,g:.22,pan:p});k.tone({t:t+d,f:160,f2:70,d:.12,g:.22,pan:-p})})}},
 pipe:{a:(k,D)=>{k.bed(D,{f:150,g:.34,swell:.3,wave:2,brown:true});k.hum(D,49,.07);k.hum(D,98.4,.025);k.bed(D,{type:'bandpass',f:420,q:5,g:.04,swell:.6,wave:3})},
   b:(k,D)=>{k.every(D,.5,1.5,t=>{const f=k.r(700,1500),p=k.r(-.9,.9);for(let i=0;i<3;i++)k.tone({t:t+i*.17,f:f,f2:f*1.8,d:.07,g:.13*Math.pow(.4,i),pan:i%2?-p:p})})
     k.every(D,4,7,t=>{const p=k.r(-.8,.8);k.noise({t,type:'highpass',f:2600,a:.05,hold:k.r(.2,.7),d:.3,g:.1,pan:p});k.tone({t:t-.0,f:k.r(500,800),f2:k.r(850,1100),type:'triangle',a:.05,d:.25,g:.035,pan:p})})}},
 dig:{a:(k,D)=>{k.bed(D,{f:380,g:.11,swell:.4,wave:2,brown:true});k.bed(D,{type:'bandpass',f:2400,q:.8,g:.006,swell:.7,wave:3})},
   b:(k,D)=>{k.every(D,.8,2.2,t=>{const f=k.r(1400,3200),p=k.r(-.8,.8),n=1+(k.rnd()*3|0);for(let j=0;j<n;j++)for(let i=0;i<4;i++)k.noise({t:t+j*.21+i*.13,f:f*(1-i*.08),q:5,a:.003,d:.05,g:.55*Math.pow(.42,i),pan:p*(i%2?-1:1)})})
     k.every(D,5,9,t=>{for(let i=0;i<14;i++)k.noise({t:t+i*k.r(.03,.09),f:k.r(600,1800),q:3,d:.04,g:.2*(1-i/16),pan:.4})})}},
 yard:{a:(k,D)=>{k.bed(D,{f:600,g:.09,swell:.5,wave:2,brown:true});k.hum(D,82,.018);k.bed(D,{type:'bandpass',f:1100,q:1.5,g:.012,swell:.6,wave:3})},
   b:(k,D)=>{k.every(D,.6,1.7,t=>{const f=k.r(90,160),p=k.r(-.9,.9),n=1+(k.rnd()*3|0);for(let i=0;i<n;i++){const u=t+i*k.r(.26,.34);k.tone({t:u,f:f*1.7,f2:f*.7,d:.16,g:.2*(1-i*.22),pan:p});k.noise({t:u,type:'lowpass',f:700,d:.07,g:.14,pan:p});k.tone({t:u+.05,f:f*3,f2:f*4.6,type:'triangle',d:.1,g:.03,pan:p})}})}},
 market:{a:(k,D)=>{k.bed(D,{type:'highpass',f:3600,g:.025,swell:.35,wave:3,pan:-.35});k.every(D,.015,.11,t=>k.noise({t,type:'highpass',f:k.r(2500,6000),a:.002,d:k.r(.008,.03),g:k.r(.02,.09),pan:-.35}));k.chatter(D,{voices:5,g:.16,low:110,high:240});k.bed(D,{f:400,g:.06,brown:true})},
   b:(k,D)=>{k.every(D,.7,1.9,t=>{const f=k.r(2200,4200),p=k.r(-.8,.8);k.bell(t,f,.07,.16,p,[1,1.53,2.4]);if(k.rnd()<.5)k.bell(t+k.r(.05,.16),f*k.r(.8,1.2),.05,.12,p,[1,1.53])})
     k.every(D,3,7,t=>k.tone({t,f:k.r(160,240),f2:90,d:.1,g:.14,pan:k.r(-.5,.5)}))}},
 clock:{a:(k,D)=>{const beat=D/Math.round(D/.5);for(let i=0;i*beat<D-.05;i++){k.noise({t:i*beat,f:i%2?2100:3000,q:9,a:.002,d:.03,g:.34,pan:.25});k.noise({t:i*beat+.012,f:i%2?900:1200,q:14,a:.002,d:.05,g:.2,pan:.25})}
     k.every(D,.09,.14,t=>k.noise({t,f:5200,q:6,a:.001,d:.01,g:.045,pan:-.5}));k.bed(D,{f:500,g:.05,brown:true})},
   b:(k,D)=>{k.every(D,4,7,t=>{const p=k.r(-.8,.8);let u=t;for(let i=0;i<26;i++){k.noise({t:u,f:420+i*14,q:9,a:.006,d:.045,g:.26,pan:p*(1-i/13)});u+=.055-i*.0009}k.bell(u+.06,k.pick([1560,1870,2240]),.09,.7,-p)})
     k.every(D,2.5,5,t=>{for(let i=0;i<7;i++)k.noise({t:t+i*.045,f:3400,q:12,a:.001,d:.015,g:.14,pan:-.3})})}},
 collect:{a:(k,D)=>{k.bed(D,{f:520,g:.08,swell:.3,wave:2,brown:true});for(const [f,g] of [[110,.012],[164.5,.008],[247,.004]])k.hum(D,f,g,f>200?.4:-.4)},
   // distant plucked strings: notes drawn one at a time from an odd five-step scale, never a phrase
   b:(k,D)=>{const scale=[1,1.0909,1.3125,1.5,1.7143],pluck=(t,f,g,pan)=>{for(const [h,m] of [[1,1],[2.003,.5],[3.01,.24],[4.02,.1]])k.tone({t,f:f*h,type:'triangle',a:.004,d:1.5/h,g:g*m,pan,lp:1800})}
     let last=0;k.every(D,.55,1.7,t=>{let i;do i=k.rnd()*10|0;while(i===last);last=i;const f=196*scale[i%5]*(i>4?2:1),p=k.r(-.7,.7);pluck(t,f,.11,p);pluck(t+.34,f,.035,-p);if(k.rnd()<.25)pluck(t+.07,f*1.5,.05,p)})}},
 // fairground organ: its own waltz, made here from a seeded walk over its own chords
 midway:{a:(k,D)=>{k.bed(D,{f:900,g:.025,swell:.3,wave:2,brown:true});k.chatter(D,{voices:2,g:.04,low:160,high:330})},
   b:(k,D)=>{const BARS=16,bar=D/BARS,beat=bar/3,hz=s=>233*Math.pow(2,s/12),mode=[0,2,4,6,7,9,11],chords=[0,3,1,4,0,5,3,4,2,3,1,4,5,1,4,0]
     const note=i=>mode[((i%7)+7)%7]+12*Math.floor(i/7)
     const organ=(t,s,len,g,pan)=>{for(const [h,m,type] of [[1,1,'square'],[2.004,.45,'triangle'],[.5,.35,'triangle']])k.tone({t,f:hz(s)*h,type,a:.025,hold:Math.max(0,len-.09),d:.07,g:g*m,pan,lp:2100,vib:[6.3,hz(s)*h*.006]})}
     let at=4
     for(let b=0;b<BARS;b++){const c=chords[b],t=b*bar
       organ(t,note(c)-24,beat*.7,.085,-.35);for(const j of [1,2])for(const n of [2,4])organ(t+j*beat,note(c+n)-12,beat*.35,.032,.35)
       const shape=k.pick([[2,1],[1,1,1],[1.5,.5,1],[3],[1,2],[.5,.5,1,1]]);let u=t
       for(const [i,len] of shape.entries()){if(i===0)at=c+k.pick([0,2,4,7])+(at>8?0:0);else at+=k.pick([-2,-1,-1,1,1,2]);at=Math.max(0,Math.min(11,at))
         organ(u,note(at),len*beat*.92,.075,.1);u+=len*beat}
       k.noise({t,type:'lowpass',f:180,d:.16,g:.28});for(const j of [1,2])k.noise({t:t+j*beat,type:'highpass',f:5000,d:.05,g:.05,pan:.4})}}},
 // dry and close: hardly any air, folded sheets, and a row of hollow wooden clappers that answer each other down the lane
 paper:{a:(k,D)=>{k.bed(D,{f:900,g:.024,swell:.35,wave:2,brown:true});k.bed(D,{type:'highpass',f:5200,g:.0044,swell:.9,wave:5})},
   b:(k,D)=>{k.every(D,2.2,4.4,t=>{const f=k.pick([740,880,990]),p=k.r(-.8,.8),n=2+(k.rnd()*3|0);for(let i=0;i<n;i++)for(const [h,d,g] of [[1,.11,.2],[2.62,.05,.09]])k.tone({t:t+i*.19,f:f*h,f2:f*h*.94,type:'triangle',a:.002,d,g:g*(1-i*.16),pan:i%2?-p:p})
       k.tone({t:t+n*.19+.3,f:f*.75,f2:f*.71,type:'triangle',a:.002,d:.14,g:.1,pan:-p})})
     k.every(D,.8,2.1,t=>{const p=k.r(-.8,.8),n=8+(k.rnd()*16|0);let u=t;for(let i=0;i<n;i++){k.noise({t:u,type:'highpass',f:k.r(2600,5200),a:.002,d:k.r(.01,.035),g:k.r(.06,.2),pan:p});u+=k.r(.008,.04)}})
     k.every(D,1.8,3.6,t=>{const p=k.r(-.6,.6),d=k.r(.25,.6);k.noise({t,f:k.r(900,1500),f2:k.r(2400,3800),q:1.2,a:d*.5,d:d*.6,g:.18,pan:p})})}},
 cloud:{a:(k,D)=>{k.bed(D,{f:420,g:.13,swell:.45,wave:2,brown:true});k.hum(D,220.2,.006,-.5);k.hum(D,330.7,.004,.5)},
   b:(k,D)=>{k.every(D,3.5,6,t=>k.bell(t,k.pick([392,466,554,622]),.1,3.2,k.r(-.7,.7),[1,2.41,4.3]))}},
 orchard:{a:(k,D)=>{k.bed(D,{f:300,g:.2,swell:.7,wave:2,brown:true});k.bed(D,{type:'bandpass',f:4200,q:.9,g:.03,swell:.8,wave:3,pan:-.5});k.bed(D,{type:'bandpass',f:5600,q:.9,g:.024,swell:.85,wave:5,phase:2,pan:.5});k.bed(D,{type:'bandpass',f:640,q:7,g:.035,swell:.9,wave:2,phase:1})},
   b:(k,D)=>{k.every(D,1.6,3.8,t=>{const p=k.r(-.9,.9);for(let i=0;i<22;i++)k.noise({t:t+i*.03+k.r(0,.02),type:'highpass',f:k.r(2800,5500),a:.003,d:.03,g:.09*Math.sin(Math.PI*(i+1)/24),pan:p})})
     k.every(D,4,8,t=>{for(let i=0;i<6;i++)k.tone({t:t+i*.06,f:k.r(380,520),d:.04,g:.07,pan:.3})})
     // something round and shy calls from one tree, two notes up; another answers lower from across the path
     k.every(D,3.4,6.5,t=>{const f=k.pick([262,294,330]),p=k.r(.3,.9)*(k.rnd()<.5?-1:1);k.tone({t,f:f*.98,f2:f,a:.07,hold:.1,d:.28,g:.12,pan:p,vib:[5.5,f*.012]});k.tone({t:t+.34,f:f*1.26,f2:f*1.33,a:.06,hold:.14,d:.5,g:.13,pan:p,vib:[6.5,f*.02]})
       if(k.rnd()<.7)k.tone({t:t+1.35,f:f*.84,f2:f*.75,a:.09,hold:.16,d:.6,g:.07,pan:-p,vib:[5,f*.015]})})}},
 crew:{a:(k,D)=>{const step=D/Math.round(D/.42);for(let i=0;i*step<D-.1;i++){k.noise({t:i*step,f:i%3?520:760,q:6,a:.004,d:.07,g:.2,pan:-.45});k.noise({t:i*step+step*.5,type:'lowpass',f:300,d:.06,g:.12,pan:-.45})}
     k.hum(D,100,.03,-.4);k.bed(D,{type:'bandpass',f:300,q:1,g:.06,swell:.15,wave:4,pan:-.4});k.bed(D,{f:700,g:.05,brown:true})},
   b:(k,D)=>{k.every(D,4,8,t=>{const p=k.r(.2,.8),pitch=k.r(130,220),n=5+(k.rnd()*9|0);k.noise({t,f:2000,q:2,d:.05,g:.18,pan:p});let u=t+.09
       for(let i=0;i<n;i++){k.syllable(u,{pitch:pitch*k.r(.9,1.15),g:.2,pan:p,dur:.09});k.noise({t:u,f:1800,q:1.5,hold:.08,d:.05,g:.02,pan:p});u+=k.r(.1,.18)}k.noise({t:u+.06,f:2600,q:2,d:.06,g:.18,pan:p})})
     k.every(D,2,5,t=>{k.tone({t,f:k.r(130,200),f2:80,d:.1,g:.2,pan:-.5});k.noise({t:t+.02,type:'lowpass',f:900,d:.09,g:.14,pan:-.5})})}},
 under:{a:(k,D)=>{for(const [f,g] of [[55,.11],[110,.06],[165,.028],[220.6,.012]])k.hum(D,f,g);k.bed(D,{f:240,g:.13,swell:.2,wave:2,brown:true})},
   b:(k,D)=>{k.every(D,3,7,t=>k.bell(t,k.r(240,420),.07,.9,k.r(-.9,.9),[1,2.32,3.9]));k.every(D,1.2,3,t=>k.tone({t,f:k.r(900,1400),f2:1900,d:.06,g:.04,pan:k.r(-.8,.8)}))}},
 out:{a:(k,D)=>{k.bed(D,{f:480,g:.2,swell:.6,wave:2,brown:true});k.bed(D,{type:'bandpass',f:700,q:4,g:.04,swell:.9,wave:3,pan:-.5});k.bed(D,{type:'lowpass',f:2600,g:.035,pan:.6})/* the falls */},
   b:(k,D)=>{k.every(D,8,15,t=>{k.noise({t,type:'lowpass',f:200,f2:520,a:2,hold:1,d:2.5,g:.3,pan:-.6});k.tone({t:t+1,f:180,f2:150,type:'triangle',a:1,d:1.6,g:.035,lp:600,pan:.2})});k.every(D,2,5,t=>k.noise({t,f:k.r(1800,3200),q:2,a:.3,d:.6,g:.03,pan:.6}))}},
 quiet:{a:(k,D)=>{k.bed(D,{f:300,g:.12,swell:.25,wave:2,brown:true})},b:(k,D)=>{k.every(D,6,10,t=>k.bell(t,294,.04,2.5,k.r(-.4,.4),[1,2.41]))}},
 stage:{a:(k,D)=>{k.bed(D,{f:180,g:.2,swell:.5,wave:2,brown:true});k.hum(D,43,.06);k.hum(D,43.9,.05)},b:(k,D)=>{k.every(D,4,9,t=>k.tone({t,f:k.r(60,90),f2:45,type:'sawtooth',lp:260,a:.6,d:1.6,g:.09,pan:k.r(-.6,.6)}))}},
 // four rooms with a sound of their own
 relay:{a:(k,D)=>{k.bed(D,{f:420,g:.07,brown:true});k.hum(D,120,.02);k.hum(D,180.2,.008)},
   b:(k,D)=>{k.every(D,1.6,3.2,t=>{const p=k.r(-.7,.7),n=3+(k.rnd()*4|0),base=k.pick([330,392,440]);for(let i=0;i<n;i++){k.noise({t:t+i*.14,f:2400,q:8,a:.001,d:.02,g:.3,pan:p});k.tone({t:t+i*.14+.02,f:base*[1,1.25,1.5,2,2.5,3,4][i],type:'square',d:.08,g:.05,lp:2600,pan:p})}})
     k.every(D,4,7,t=>{for(let i=0;i<14;i++)k.noise({t:t+i*.06,f:900+i*90,q:10,a:.002,d:.025,g:.18,pan:-.4})})}},
 games:{a:(k,D)=>{k.bed(D,{f:520,g:.06,swell:.3,wave:2,brown:true});k.chatter(D,{voices:3,g:.05,low:150,high:320,gap:[.5,2]})},
   b:(k,D)=>{k.every(D,1.2,2.8,t=>{const p=k.r(-.8,.8);let u=t;for(let i=0;i<8;i++){k.noise({t:u,f:k.r(900,2000),q:6,a:.001,d:.03,g:.3*(1-i/10),pan:p});u+=.04+i*.014}})
     k.every(D,3,5,t=>{for(let i=0;i<12;i++)k.noise({t:t+i*.035,type:'highpass',f:3200,a:.002,d:.02,g:.09,pan:.3})});k.every(D,5,9,t=>[523,659,784,1046].forEach((f,i)=>k.bell(t+i*.1,f,.09,.5,-.3,[1,2.01])))}},
 choir:{a:(k,D)=>{k.bed(D,{f:600,g:.035,swell:.4,wave:2,brown:true});const C=[[262,330,392],[220,330,440],[294,349,440],[247,330,392]],len=D/C.length
     C.forEach((c,j)=>c.forEach((f,i)=>{for(const d of[1,1.004])k.tone({t:j*len,f:f*d,type:i?'sine':'triangle',a:1.6,hold:len-1.6,d:1.8,g:.035,pan:(i-1)*.5,lp:1500,vib:[4.6+i*.4,f*.006]})}))},
   b:(k,D)=>{k.every(D,1.5,3.5,t=>k.bell(t,k.pick([1046,1318,1568,2093]),.055,2.2,k.r(-.8,.8),[1,2.41,4.3]))}},
 opal:{a:(k,D)=>{k.bed(D,{f:700,g:.05,swell:.3,wave:2,brown:true});const s=[0,4,7,11,12,7,4,2],beat=D/Math.round(D/.36);for(let i=0;i*beat<D-.05;i++)k.bell(i*beat,587*Math.pow(2,s[i%8]/12),.05,.7,i%2?.4:-.4,[1,2,4.1])},
   b:(k,D)=>{k.every(D,3,6,t=>{const p=k.r(-.6,.6),n=16+(k.rnd()*18|0);for(let i=0;i<n;i++)k.noise({t:t+i*.055,f:1900,q:4,a:.001,d:.022,g:.22,pan:p})})
     k.every(D,2,4.5,t=>k.noise({t,f:700,f2:3200,q:.9,a:.18,d:.3,g:.14,pan:k.r(-.8,.8)}))}},
 murmur:{a:(k,D)=>k.chatter(D,{voices:9,g:.12,low:120,high:320,gap:[.15,1.1]}),b:(k,D)=>k.chatter(D,{voices:5,g:.1,breath:true})}
}
