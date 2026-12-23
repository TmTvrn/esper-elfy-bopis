// The park's sound (guide §13): a bed for every land, sounds that come from a place, and the job game's cues.
// Nothing is recorded. Each sound is built from oscillators, noise and envelopes, rendered once into a buffer in an
// offline context, and then only played back, so the live graph stays small.
// The hour changes it: brighter and a little quicker in the morning, lower and slower in the last hour, and in the
// last half hour every land plays the same tune on its own instrument.
//
// wire(button, slider)  the Sound button; nothing is made or heard until it is pressed
// setup({P, spring, count})  the plan, where the spring stands, and count(level,x,z,r) for people walking nearby
// sound({camera:{x,y,z,yaw}, level, cut, focus, night, hour})  call a few times a second, park metres
// cue(name)  the job game's sounds     source(id,x,y,z)  move a sound that travels ('train')

const RATE=24000,FADE=.45,CAP=38,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),hyp=Math.hypot,TAU=Math.PI*2
function rand(seed){let a=(seed*2654435761)>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}
const hash=s=>[...s].reduce((n,c)=>(n*31+c.charCodeAt(0))|0,7)>>>0

// ---- the few tools every recipe is made with ----
function tools(o,seed){
 const rnd=rand(seed),r=(a,b)=>a+(b-a)*rnd(),pick=l=>l[rnd()*l.length|0]
 let buf
 const white=()=>{if(!buf){buf=o.createBuffer(1,RATE*3,RATE);const d=buf.getChannelData(0),g=rand(seed+11);for(let i=0;i<d.length;i++)d[i]=g()*2-1}return buf}
 const out=(node,pan)=>{if(pan&&o.destination.channelCount>1){const p=o.createStereoPanner();p.pan.value=pan;node.connect(p);p.connect(o.destination)}else node.connect(o.destination)}
 // attack, hold, then an exponential fall that ends in true silence, so nothing clicks
 function env(t,a,hold,d,g){const n=o.createGain(),p=n.gain;p.setValueAtTime(0,0);p.setValueAtTime(0,t);p.linearRampToValueAtTime(g,t+a);p.setValueAtTime(g,t+a+hold);p.exponentialRampToValueAtTime(g*.001,t+a+hold+d);p.linearRampToValueAtTime(0,t+a+hold+d+.008);return n}
 const filter=(type,f,q=1)=>{const n=o.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;return n}
 function tone({t=0,f,f2,type='sine',a=.008,hold=0,d=.3,g=.2,pan=0,lp,vib}){
   const s=o.createOscillator();s.type=type;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+a+hold+d)
   if(vib){const l=o.createOscillator(),k=o.createGain();l.frequency.value=vib[0];k.gain.value=vib[1];l.connect(k);k.connect(s.frequency);l.start(t);l.stop(t+a+hold+d+.05)}
   const e=env(t,a,hold,d,g);let n=s;if(lp){const l=filter('lowpass',lp,.7);s.connect(l);n=l}n.connect(e);out(e,pan);s.start(t);s.stop(t+a+hold+d+.05)
 }
 function noise({t=0,type='bandpass',f=1000,f2,q=1,a=.008,hold=0,d=.2,g=.2,pan=0}){
   const s=o.createBufferSource();s.buffer=white();s.loop=true
   const fl=filter(type,f,q);if(f2){fl.frequency.setValueAtTime(f,t);fl.frequency.exponentialRampToValueAtTime(f2,t+a+hold+d)}
   const e=env(t,a,hold,d,g);s.connect(fl);fl.connect(e);out(e,pan);s.start(t,rnd()*2);s.stop(t+a+hold+d+.05)
 }
 // steady noise that swells and sinks; `wave` whole cycles fit the loop
 function bed(dur,{type='lowpass',f,q=.7,g=.1,swell=0,wave=1,phase=0,pan=0,brown=false}){
   const s=o.createBufferSource();s.loop=true
   if(brown){const b=o.createBuffer(1,RATE*3,RATE),d=b.getChannelData(0),gen=rand(seed+29);let v=0;for(let i=0;i<d.length;i++){v=(v+.02*(gen()*2-1))/1.02;d[i]=v*3.5}s.buffer=b}else s.buffer=white()
   const fl=filter(type,f,q),n=o.createGain(),len=dur+1,c=new Float32Array(256)
   for(let i=0;i<256;i++){const x=i/255*len;c[i]=g*(1+swell*Math.sin(TAU*wave*x/dur+phase))}
   n.gain.setValueCurveAtTime(c,0,len);s.connect(fl);fl.connect(n);out(n,pan);s.start(0,rnd()*2);s.stop(len)
 }
 const hum=(dur,f,g,pan=0)=>{const s=o.createOscillator(),n=o.createGain();s.frequency.value=Math.max(1,Math.round(f*dur))/dur;n.gain.value=g;s.connect(n);out(n,pan);s.start(0);s.stop(dur+1)}
 // inharmonic partials make a bell or a clink that belongs to no tune
 const bell=(t,f,g,d,pan=0,ratios=[1,2.76,5.4,8.9])=>ratios.forEach((k,i)=>f*k<RATE*.45&&tone({t,f:f*k,g:g/(1+i*1.7),d:d/(1+i*.8),a:.004,pan}))
 // one syllable of nobody's language: a buzz through two mouth-shaped filters
 function syllable(t,{pitch,g,pan=0,dur=.13,breath=false}){
   const vowel=pick([[730,1150],[520,1700],[330,2100],[460,900],[380,1350],[640,1450]]),e=env(t,.025,dur*.4,dur,g)
   for(const [i,f] of vowel.entries()){const fl=filter('bandpass',f*r(.92,1.08),i?9:6),k=o.createGain();k.gain.value=i?.55:1
     let s;if(breath){s=o.createBufferSource();s.buffer=white();s.loop=true}else{s=o.createOscillator();s.type='sawtooth';s.frequency.setValueAtTime(pitch,t);s.frequency.linearRampToValueAtTime(pitch*r(.85,1.2),t+dur*1.6)}
     s.connect(fl);fl.connect(k);k.connect(e);s.start(t);s.stop(t+dur*2+.1)}
   out(e,pan)
 }
 const chatter=(dur,{voices,g,low=110,high=260,breath=false,gap=[.25,1.6]})=>{for(let v=0;v<voices;v++){const pitch=r(low,high),pan=r(-.8,.8);let t=r(0,1.5)
   while(t<dur-.2){const n=2+(rnd()*6|0);for(let i=0;i<n&&t<dur-.2;i++){syllable(t,{pitch:pitch*r(.9,1.15),g:g*r(.5,1),pan,dur:r(.08,.17),breath});t+=r(.11,.21)}t+=r(...gap)}}}
 const every=(dur,a,b,fn)=>{for(let t=r(0,a);t<dur-.05;t+=r(a,b))fn(t)}
 return {o,rnd,r,pick,tone,noise,bed,hum,bell,syllable,chatter,every}
}

// ---- beds. a: the steady layer, b: things that happen. Loop lengths differ so the pair is slow to repeat. ----
const Q={tide:0,star:0,pipe:0,dig:0,yard:0,market:0,clock:0,collect:0,midway:0,paper:0,cloud:-9,orchard:0,crew:0,under:0,out:0,quiet:-13,stage:-8,relay:-2,games:-2,choir:-3,opal:-4}
const BEDS={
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

// ---- the last half hour: one tune, played together, each land on its own instrument ----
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
const tune=name=>(k,D)=>{const play=VOICE[name]||VOICE.tide,step=D/TUNE.length;TUNE.forEach((n,i)=>{if(n===null)return;play(k,i*step,392*Math.pow(2,n/12));if(i%8===0)k.tone({t:i*step,f:196*Math.pow(2,n/12),a:.3,d:3,g:.07})})}

// ---- short sounds: [seconds, recipe] ----
const SHOTS={
 // the job game
 scan:[.22,k=>{k.tone({f:1900,type:'square',d:.07,g:.12,lp:4200});k.tone({t:.07,f:2540,d:.11,g:.16})}],
 wrong:[.5,k=>{for(const t of [0,.19])k.tone({t,f:150,f2:118,type:'sawtooth',hold:.08,d:.09,g:.3,lp:900})}],
 picked:[.45,k=>{k.tone({f:520,f2:1040,d:.11,g:.22});k.bell(.09,1560,.14,.3,0,[1,2.01])}],
 tote:[.4,k=>{k.noise({type:'lowpass',f:520,d:.09,g:.6});k.tone({f:130,f2:80,d:.13,g:.3});k.noise({t:.06,f:2200,q:3,d:.05,g:.12})}],
 bell:[1.6,k=>k.bell(0,880,.3,1.5)],
 order:[.9,k=>{k.bell(0,740,.22,.45,0,[1,2.41]);k.bell(.17,988,.2,.6,0,[1,2.41])}],
 late:[1,k=>{for(let i=0;i<4;i++)k.tone({t:i*.21,f:i%2?587:740,type:'triangle',hold:.07,d:.08,g:.24})}],
 done:[1.3,k=>{[1,1.26,1.68,2.12].forEach((r,i)=>k.bell(i*.085,466*r,.16,.8,(i-1.5)*.3,[1,2.01]));k.noise({t:.3,type:'highpass',f:6000,a:.05,d:.5,g:.06})}],
 // the little things that answer a touch (park/touch.mjs): short, low and soft
 tap_thud:[.5,k=>{k.tone({f:150,f2:70,d:.16,g:.3});k.noise({t:.01,type:'lowpass',f:500,d:.1,g:.25});k.noise({f:2600,q:2,a:.01,d:.07,g:.05})}],
 tap_pour:[3,k=>{k.noise({f:1500,q:1.1,a:.15,hold:2.4,d:.3,g:.16});k.noise({type:'lowpass',f:520,a:.2,hold:2.3,d:.35,g:.14});for(let t=.2;t<2.6;t+=k.r(.07,.16))k.tone({t,f:k.r(420,820),f2:k.r(900,1400),d:.05,g:.05,pan:k.r(-.2,.2)})}],
 tap_foam:[3,k=>{k.noise({type:'lowpass',f:1800,a:.2,hold:2,d:.4,g:.1});for(let t=.1;t<2.6;t+=k.r(.04,.1))k.tone({t,f:k.r(500,1100),f2:k.r(1200,1800),d:.035,g:.06,pan:k.r(-.3,.3)})}],
 tap_slide:[1.3,k=>{k.noise({f:700,f2:1100,q:2,a:.15,hold:.5,d:.2,g:.2});k.tone({t:.95,f:220,f2:120,d:.12,g:.2});k.bell(.97,520,.08,.25,0,[1,2.32])}],
 tap_chime:[1.8,k=>[523,440,494,330].forEach((f,i)=>k.bell(i*.3,f,.16,.8,0,[1,2.01,3.9]))],
 tap_song:[5,k=>{[262,392,523,659,784].forEach((f,i)=>{k.bell(i*.16,f,.13-.015*i,2.6,(i%2?1:-1)*.4,[1,2.01,3.01]);k.tone({t:.1+i*.16,f,a:.5,d:2.6,g:.035})});for(let i=0;i<14;i++)k.bell(.5+i*.17,k.r(1100,2600),.03,.7,k.r(-.8,.8),[1,2.4])}],
 tap_stroke:[1,k=>k.bell(0,294,.24,.9,0,[1,2.01,3.02])],
 tap_paper:[.4,k=>{k.noise({type:'highpass',f:2400,a:.03,d:.16,g:.09});k.noise({t:.12,f:1400,q:1,d:.1,g:.1})}],
 tap_rustle:[1.6,k=>{for(let i=0;i<26;i++)k.noise({t:i*.035+k.r(0,.02),type:'highpass',f:k.r(2200,4600),a:.004,d:.035,g:.09*Math.sin(Math.PI*(i+1)/28),pan:k.r(-.4,.4)});k.tone({t:.95,f:520,f2:760,a:.03,d:.14,g:.12,lp:1600})}],
 tap_hop:[.7,k=>{k.tone({f:260,f2:520,a:.02,d:.16,g:.2,type:'triangle',lp:1400});k.tone({t:.3,f:390,f2:660,a:.02,d:.2,g:.18,type:'triangle',lp:1400})}],
 tap_sit:[.5,k=>{k.noise({type:'lowpass',f:420,a:.03,d:.18,g:.3});k.tone({t:.05,f:190,f2:160,type:'triangle',a:.05,d:.18,g:.07,lp:700})}],
 tap_capsule:[2.6,k=>{for(let i=0;i<6;i++)k.noise({t:i*.14+i*i*.006,f:k.r(900,1400),q:6,d:.04,g:.25*(1-i/9)});k.tone({t:1.55,f:300,f2:900,d:.09,g:.25});[660,880,1100].forEach((f,i)=>k.bell(1.8+i*.11,f,.09,.5,0,[1,2.01]))}],
 tap_click:[.2,k=>{k.noise({f:1700,q:5,a:.002,d:.03,g:.3});k.noise({t:.07,f:1100,q:5,a:.002,d:.04,g:.2})}],
 bin:[.55,k=>{k.noise({f:800,q:1.5,d:.14,g:.45});k.bell(.02,310,.16,.35,0,[1,2.32,3.9]);k.noise({t:.2,type:'lowpass',f:300,d:.12,g:.3})}],
 mop:[1.2,k=>{for(const [t,a,b] of [[0,500,1800],[.52,1900,600]]){k.noise({t,f:a,f2:b,q:1.3,a:.2,d:.3,g:.4});k.noise({t:t+.05,type:'highpass',f:4000,a:.2,d:.25,g:.07})}}],
 wind:[1.65,k=>{let t=0;for(let i=0;i<16;i++){k.noise({t,f:1500+i*60,q:8,a:.002,d:.025,g:.35});t+=.11-i*.0042}k.tone({t,f:300,f2:900,type:'triangle',a:.02,d:.25,g:.12,lp:2000})}],
 // the evening show: a deep thump, a rush of air and a long crackle
 burst:[2.8,k=>{k.tone({f:86,f2:38,d:.5,g:.7});k.noise({type:'lowpass',f:420,f2:120,d:.6,g:.8});k.noise({t:.02,type:'highpass',f:2600,d:.12,g:.12});for(let i=0;i<34;i++)k.noise({t:.35+i*.055+k.r(0,.04),type:'highpass',f:k.r(2600,5200),a:.001,d:.02,g:.16*(1-i/36),pan:k.r(-.8,.8)})}],
 shell:[1.3,k=>{k.noise({f:500,f2:1500,q:4,a:.12,hold:.5,d:.6,g:.2});k.tone({f:900,f2:1700,a:.15,hold:.4,d:.6,g:.035})}],
 // the hourly turn of the tide: the spring draws breath and surges, then five soft bells as the light reaches you
 tide:[7,k=>{k.noise({type:'lowpass',f:160,f2:900,a:2.8,hold:.6,d:3.2,g:.75});k.noise({type:'bandpass',f:500,f2:1800,q:.8,a:3,hold:.4,d:3,g:.3});k.tone({f:55,f2:82,a:2.4,hold:.8,d:3,g:.4});for(let i=0;i<26;i++)k.tone({t:2.6+i*.12+k.r(0,.08),f:k.r(500,1100),f2:k.r(1200,2300),d:k.r(.04,.09),g:.07*(1-i/30),pan:k.r(-.6,.6)})}],
 turned:[4.4,k=>{[1,1.125,1.5,1.875,2.25].forEach((r,i)=>k.bell(i*.19,523*r,.15,2.6,(i-2)*.3,[1,2.01]));k.noise({type:'highpass',f:3200,a:.7,hold:.3,d:1.6,g:.08})}],
 // near sounds of the northern lands (near_) and what each does when the tide passes (act_)
 near_yard:[1.7,k=>{k.noise({f:900,f2:2600,q:.8,a:.04,hold:.12,d:.5,g:.2});k.noise({t:.7,type:'lowpass',f:700,d:.09,g:.3});k.bell(.72,410,.09,.35,.2,[1,2.32,3.9]);k.bell(.95,365,.05,.3,-.2,[1,2.32])}],
 near_dig:[1.8,k=>{for(let i=0;i<4;i++){const f=k.r(1500,2300);k.noise({t:i*.38,f:f*1.3,q:5,a:.002,d:.05,g:.3});k.bell(i*.38,f,.05,.4,(i%2-.5)*.5,[1,2.41])}k.noise({t:1.5,f:1300,q:2,d:.12,g:.08})}],
 near_ink:[2,k=>{for(const t of [0,.9]){k.noise({t,type:'lowpass',f:420,a:.1,hold:.25,d:.2,g:.3});k.tone({t:t+.42,f:120,f2:78,d:.12,g:.2});k.noise({t:t+.5,type:'highpass',f:3000,a:.03,d:.16,g:.08})}}],
 near_tumble:[1.6,k=>{for(const [t,f] of [[0,300],[.32,390],[.8,330]]){k.tone({t,f,f2:f*1.5,type:'triangle',a:.02,d:.14,g:.13,lp:1500});k.noise({t,type:'lowpass',f:380,d:.12,g:.2})}}],
 near_games:[1.5,k=>{let t=0;for(let i=0;i<9;i++){k.noise({t,f:k.r(1100,1900),q:6,a:.001,d:.03,g:.32*(1-i/11),pan:i%2?.2:-.2});t+=.05+i*.016}k.noise({t:1.2,type:'lowpass',f:600,d:.06,g:.25})}],
 near_skiff:[2,k=>{k.tone({f:180,f2:250,type:'triangle',a:.3,hold:.4,d:.5,g:.09,lp:900});for(let i=0;i<9;i++)k.noise({t:.2+i*.13,f:1500,q:9,a:.001,d:.02,g:.18});k.noise({t:1.5,type:'lowpass',f:500,d:.1,g:.3})}],
 act_yard:[5.5,k=>{k.noise({type:'lowpass',f:500,f2:1500,a:.3,hold:.6,d:1.2,g:.3});for(let i=0;i<9;i++){const t=1.1+i*(.62-i*.028);k.noise({t,f:700,f2:1600,q:.9,a:.03,d:.26,g:.26});k.tone({t,f:95,f2:60,d:.13,g:.2})}k.tone({t:.2,f:466,type:'triangle',a:.08,hold:.5,d:.5,g:.08,lp:1500,vib:[5,4]});k.tone({t:.2,f:587,type:'triangle',a:.08,hold:.5,d:.5,g:.06,lp:1500,vib:[5,4]})}],
 act_skiff:[4,k=>{for(const [t,f] of [[0,196],[1.5,262]])for(const m of [1,1.5])k.tone({t,f:f*m,type:'sawtooth',a:.2,hold:.7,d:.6,g:.08,lp:800,vib:[4,2]});for(let i=0;i<16;i++)k.noise({t:.2+i*.2,f:1700,q:9,a:.001,d:.02,g:.12})}],
 act_dig:[4.6,k=>{[523,587,784,880,1175].forEach((f,i)=>k.bell(i*.36,f,.13,2.4,(i-2)*.3,[1,2.41,4.2]));k.tone({t:1.9,f:60,f2:84,a:.7,hold:.6,d:1,g:.25});k.noise({t:2.3,f:240,q:4,a:.2,d:1,g:.12})}],
 act_ink:[4.6,k=>{for(let i=0;i<13;i++){const t=i*.32;k.noise({t,type:'lowpass',f:480,a:.02,d:.14,g:.3});k.tone({t:t+.1,f:130,f2:85,d:.07,g:.16})}for(let i=0;i<34;i++)k.noise({t:.6+i*.1+k.r(0,.05),type:'highpass',f:k.r(2600,4800),a:.004,d:.05,g:.09,pan:k.r(-.7,.7)})}],
 act_tumble:[4.4,k=>{for(let i=0;i<7;i++)k.noise({t:i*.24,f:k.r(900,1500),q:5,a:.002,d:.05,g:.22,pan:i%2?.3:-.3});k.bell(1.8,1320,.08,.5);for(const [t,f] of [[2.3,440],[2.6,620],[3.2,520]])k.tone({t,f,f2:f*1.4,type:'triangle',a:.03,d:.2,g:.14,lp:1800});k.tone({t:2.2,f:95,f2:70,type:'sawtooth',a:.5,hold:.4,d:.9,g:.08,lp:320})}],
 act_games:[3.4,k=>{for(const s of [0,.35]){let t=s;for(const n of [.75,.6,.4]){k.noise({t,f:1300,q:5,a:.001,d:.05,g:.34,pan:s?.25:-.25});k.tone({t,f:210,f2:150,d:.05,g:.16,pan:s?.25:-.25});t+=n}}[660,880,1320].forEach((f,i)=>k.bell(2.35+i*.09,f,.1,.7,0,[1,2.01]))}],
 // the puppets' chatter while they play, the sleeping machine's hum and breath
 near_chat:[2.2,k=>{let t=0;for(const [pitch,n] of[[430,5],[260,4]]){for(let i=0;i<n;i++){k.syllable(t,{pitch:pitch*k.r(.85,1.2),g:.5,dur:k.r(.07,.13),pan:pitch>300?-.2:.2});t+=k.r(.11,.18)}t+=.2}}],
 sleeper:[5,k=>{k.hum(4,55,.16);k.hum(4,82.5,.07);k.hum(4,110.5,.03);k.bed(4,{f:220,g:.09,swell:.5,wave:1,brown:true})},true],
 near_breath:[3,k=>{k.noise({type:'lowpass',f:220,f2:700,a:1,d:.8,g:.3});k.noise({t:1.5,type:'lowpass',f:600,f2:180,a:.2,d:1.1,g:.22})}],
 // sounds that belong to a place
 spring:[5,k=>{k.bed(4,{type:'bandpass',f:1300,q:.8,g:.14,swell:.25,wave:7});k.bed(4,{f:380,g:.16,brown:true});k.every(4,.05,.22,t=>k.tone({t,f:k.r(380,900),f2:k.r(900,1900),d:k.r(.03,.09),g:k.r(.03,.11)}))},true],
 train:[5,k=>{k.bed(4,{f:210,g:.55,brown:true});k.bed(4,{type:'bandpass',f:520,q:2,g:.1,swell:.5,wave:9});k.hum(4,92,.09);k.hum(4,138.5,.05);k.hum(4,277,.015)},true],
 // the Lantern March: two drums walking and a pipe tune over them, eight beats to the loop
 march:[4,k=>{for(let i=0;i<8;i++){const t=i*.5;k.tone({t,f:96,f2:58,d:.18,g:i%2?.22:.4});k.noise({t:t+.25,f:1800,q:1.2,d:.07,g:.14});if(i%4===3)k.noise({t:t+.375,f:1800,q:1.2,d:.06,g:.1})}
  ;[523,659,784,659,880,784,659,587,523,659,784,1046,880,784,587,659].forEach((f,i)=>k.tone({t:i*.25,f,type:'triangle',a:.015,hold:.1,d:.12,g:.13,vib:[6,4]}))},true],
 strike:[3.4,k=>{k.bell(0,523,.34,3.2,0,[1,2.76,5.4]);k.noise({type:'highpass',f:3000,d:.04,g:.2})}],
 // four rising notes, one for each wind-up toy that passes a marble on (chime.mjs)
 ...Object.fromEntries([587,659,784,1047].map((f,i)=>['step'+(i+1),[1.3,k=>{k.bell(0,f,.22,1.1,0,[1,2.76,5.4]);k.noise({t:.02,f:900+i*150,q:6,d:.05,g:.2})}]])),
 marble:[1.8,k=>{let u=0;for(let i=0;i<30;i++){k.noise({t:u,f:400+i*16,q:9,d:.04,g:.34});u+=.055-i*.0008}}],
 growl:[2.6,k=>{for(const [f,g] of [[52,.3],[55.5,.25]])k.tone({f:f*1.3,f2:f*.8,type:'sawtooth',a:.5,hold:.7,d:1,g,lp:340,vib:[11,7]});k.noise({type:'lowpass',f:500,f2:180,a:.6,hold:.5,d:1.1,g:.3});for(let i=0;i<12;i++)k.noise({t:.5+i*.1,f:300,q:4,d:.05,g:.18})}],
 till:[.3,k=>{k.tone({f:2100,d:.06,g:.16});k.tone({t:.09,f:2100,d:.09,g:.14})}],
 lift:[1.9,k=>{k.bell(0,1046,.2,1.2,0,[1,2.01]);k.bell(.32,784,.18,1.4,0,[1,2.01])}],
 drip:[.6,k=>{const f=k.r(800,1400);k.tone({f,f2:f*1.9,d:.08,g:.3});k.tone({t:.2,f:f*.96,f2:f*1.7,d:.07,g:.1})}]
}
// footsteps by floor
const STEPS={stone:[900,2,.05,.5,2600],wood:[420,5,.07,.6,0],metal:[1500,9,.11,.4,2900],gravel:[2300,.9,.09,.45,900],soft:[300,.8,.06,.5,0],rubber:[520,1.5,.05,.55,0],wet:[1100,1.4,.13,.5,4200]}
for(const [m,[f,q,d,g,ring]] of Object.entries(STEPS))SHOTS['step_'+m]=[.3,k=>{k.noise({f,q,a:.004,d,g});k.tone({f:110,f2:70,d:.06,g:.22});if(ring)m==='metal'?k.bell(.005,ring*.4,.05,.14,0,[1,2.7]):k.noise({t:.03,type:'highpass',f:ring,a:.01,d:d*.9,g:g*.25})}]
export const CUES=['scan','wrong','picked','tote','bell','order','late','done','bin','mop','wind','shell','burst','tide','turned','tap_thud','tap_pour','tap_foam','tap_slide','tap_chime','tap_stroke','tap_song','tap_paper','tap_rustle','tap_hop','tap_sit','tap_capsule','tap_click']
export const BED_NAMES=Object.keys(BEDS).filter(n=>n!=='murmur')
const FLOOR_OF={tide:'stone',star:'stone',pipe:'metal',dig:'gravel',yard:'metal',market:'stone',clock:'wood',collect:'stone',midway:'wood',paper:'wood',relay:'wood',games:'wood',choir:'soft',opal:'soft',cloud:'soft',orchard:'gravel',crew:'rubber',under:'rubber',out:'gravel',quiet:'soft',stage:'soft'}
// which sound each room has; rooms not listed take their plan colour (CREW, WORK ...), else the street around them
const ROOM={S1:'star',S1F:'collect',HELP:'star',S3:'pipe',S7:'tide',S2:'paper',S4:'collect',S5:'dig',SD:'dig',G1:'relay',GX:'games',R1:'yard',R2:'yard',R3:'yard',S6:'orchard',S8:'yard',L1:'stage',
 L4:'market',DIN:'market',L2:'quiet',L3:'clock',L5:'paper',L6:'collect',SHOW:'midway',REST1:'quiet',REST:'quiet',HUSH:'quiet',A3S:'paper',A3:'cloud',A2:'choir',A1:'opal',A4:'orchard'}

// ---- loudness: K-weighted, gated mean in dB, the measure the lands are matched by ----
function biquad(type,f,q,gain,fs){const A=Math.pow(10,gain/40),w=TAU*f/fs,c=Math.cos(w),al=Math.sin(w)/(2*q),s=2*Math.sqrt(A)*al
 const [b0,b1,b2,a0,a1,a2]=type==='high'?[A*(A+1+(A-1)*c+s),-2*A*(A-1+(A+1)*c),A*(A+1+(A-1)*c-s),A+1-(A-1)*c+s,2*(A-1-(A+1)*c),A+1-(A-1)*c-s]:[(1+c)/2,-(1+c),(1+c)/2,1+al,-2*c,1-al]
 return [b0/a0,b1/a0,b2/a0,a1/a0,a2/a0]}
export function loudness(channels,fs){
 const win=Math.round(fs*.4),hop=win>>2,n=channels[0].length,power=new Float64Array(Math.max(1,Math.floor((n-win)/hop)+1))
 for(const data of channels){const y=Float64Array.from(data)
   for(const [b0,b1,b2,a1,a2] of [biquad('high',1682,.707,4,fs),biquad('pass',38,.5,0,fs)]){let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<n;i++){const x=y[i],v=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=v;y[i]=v}}
   for(let j=0;j<power.length;j++){let s=0;const a=j*hop,e=Math.min(n,a+win);for(let i=a;i<e;i++)s+=y[i]*y[i];power[j]+=s/(e-a)}}
 const L=p=>-.691+10*Math.log10(p+1e-12),mean=l=>l.reduce((a,b)=>a+b,0)/(l.length||1)
 let kept=[...power].filter(p=>L(p)>-70);const gate=L(mean(kept))-10;kept=kept.filter(p=>L(p)>gate)
 return L(mean(kept))
}

// ---- rendering recipes into buffers ----
const cache=new Map()
const Offline=()=>globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext
async function render(dur,recipe,seed,channels){const o=new(Offline())(channels,Math.ceil(dur*RATE),RATE);recipe(tools(o,seed),dur);return o.startRendering()}
// A loop: render past the end, then fold the tail back over the start (cross-faded for the steady layer).
async function loop(dur,recipe,seed,steady){
 const X=steady?.8:4.5,raw=await render(dur+X,(k)=>recipe(k,dur),seed,2),n=Math.round(dur*RATE),out=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:RATE})
 for(let c=0;c<2;c++){const s=raw.getChannelData(c),d=out.getChannelData(c);d.set(s.subarray(0,n))
   for(let i=0;i<s.length-n;i++){if(steady){const u=i/(s.length-n);d[i]=s[n+i]*Math.cos(u*Math.PI/2)+d[i]*Math.sin(u*Math.PI/2)}else d[i]+=s[n+i]}}
 return out
}
// Bring a buffer to a loudness without letting its peak pass `peak`.
function level(buf,target,peak){
 const ch=Array.from({length:buf.numberOfChannels},(_,c)=>buf.getChannelData(c));let top=0;for(const d of ch)for(const v of d)top=Math.max(top,Math.abs(v))
 if(top<1e-5)return buf
 let g=Math.pow(10,(target-loudness(ch,buf.sampleRate))/20)
 // peaks above the ceiling are rounded off, not allowed to hold the whole layer down
 g=Math.min(g,peak*2.2/top)
 for(const d of ch)for(let i=0;i<d.length;i++){const v=d[i]*g,a=Math.abs(v),knee=peak*.6;d[i]=a<=knee?v:Math.sign(v)*(knee+(peak-knee)*Math.tanh((a-knee)/(peak-knee)))}
 return buf
}
const TARGET=-24
export function bedBuffers(name){
 let p=cache.get('bed:'+name)
 if(!p){const last=name.startsWith('last_'),B=BEDS[name],t=TARGET+(Q[last?name.slice(5):name]||0),s=hash(name)
   p=last?loop(16,tune(name.slice(5)),s,false).then(a=>[level(a,t-1,.45)]):Promise.all([loop(name==='midway'?11:13,B.a,s,true),loop(name==='midway'?28.8:29,B.b,s+1,false)])
     .then(([a,b])=>[level(a,t-2.6,.42),level(b,t-3.4,.42)])
   cache.set('bed:'+name,p)}
 return p
}
export function shotBuffer(name){
 let p=cache.get(name)
 if(!p){const [dur,recipe,looped]=SHOTS[name]
   p=(looped?loop(4,recipe,hash(name),true):render(dur,recipe,hash(name),1)).then(b=>level(b,looped?-22:name.startsWith('step')?-30:/^(tap|near|act)_/.test(name)?-24:-18,.5))
   cache.set(name,p)}
 return p
}

// near sounds set down with source(): how far they carry in metres, seconds between them, loudness beside them
const SPOTS={near_yard:[13,6,.5],near_dig:[11,5,.45],near_ink:[11,4,.45],near_tumble:[11,6,.4],near_games:[11,7,.45],near_skiff:[12,8,.4]}
// ---- the plan: where each sound lives ----
let plan={P:null,regions:[],lifts:[],wet:[],spring:[0,8,20],count:null}
const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [ax,az]=P[i],[bx,bz]=P[j];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)c=!c}return c}
function edge(P,x,z){let d=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const [ax,az]=P[i],[bx,bz]=P[j],dx=bx-ax,dz=bz-az,u=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1));d=Math.min(d,hyp(x-ax-u*dx,z-az-u*dz))}return d}
const area=P=>Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1]},0))/2
export function setup({P,spring,count}={}){
 const regions=[],add=(land,level,outline)=>regions.push({land,level:String(level),outline,area:area(outline)})
 const box=([x,z,w,d])=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]],rooms={}
 for(const l of P?.lands||[])if(BEDS[l.land]&&l.outline)add(l.land,l.level,l.outline)
 for(const [id,r] of Object.entries(P?.rooms||{})){
   rooms[id]=r
   const land=String(r.level)==='B'?'under':ROOM[id]||(/CREW|WORK|BRIEF|CAFE|PLAY|PERF/.test(r.p)?'crew':null)
   if(land)add(land,r.level,box(r.b))
 }
 const mid=(id,h)=>{const r=rooms[id];return r?[r.b[0]+r.b[2]/2,(P.levels[r.level]||0)+h,r.b[1]+r.b[3]/2,String(r.level)]:null}
 const lifts=(P?.items||[]).filter(i=>i.k==='lift'&&/^PL-/.test(i.tag||'')).map(i=>[i.b[0]+i.b[2]/2,(P.levels[i.l]||0)+2,i.b[1]+i.b[3]/2,String(i.l)])
 const wet=(P?.props||[]).filter(p=>/wet|puddle|spill/i.test(p[0])).map(p=>[p[2],0,p[3],String(p[1])])
 for(const id of ['S3','S7','REED0','REED1','REED2','WET','GOO']){const m=mid(id,0);if(m)wet.push(m)}
 plan={P,regions,lifts,wet,count,spring:spring||[0,8,20],clock:mid('L3',2.5),grin:mid('L1',3),till:mid('S1',1.2),groups:P?.groups||[],crowds:P?.crowds||[],levels:P?.levels||{}}
}
// Share of each bed at a point: the nearest region wins, with a cross-fade about 4 m wide (equal power).
export function mix(x,z,lv){
 const here=plan.regions.filter(r=>r.level===lv).map(r=>{const inn=inside(r.outline,x,z),e=edge(r.outline,x,z);return {r,d:inn?0:e,depth:inn?e:-1}})
 // where areas overlap, the smaller one takes over as you walk into it
 for(const a of here){let extra=0;for(const b of here)if(b!==a&&b.depth>0&&b.r.area<a.r.area&&b.r.land!==a.r.land)extra=Math.max(extra,Math.min(b.depth,2));a.d+=extra}
 const near=Math.min(...here.map(h=>h.d),lv==='B'?0:6),w={}
 for(const h of here){const v=clamp(1-(h.d-near)/2);if(v>0)w[h.r.land]=Math.max(w[h.r.land]||0,v)}
 if(lv==='B'){if(!here.some(h=>h.d<near+2))w.under=1}else{const v=clamp(1-(6-near)/2);if(v>0)w.out=v}
 const sum=Object.values(w).reduce((a,b)=>a+b,0)||1
 return Object.fromEntries(Object.entries(w).map(([k,v])=>[k,Math.sqrt(v/sum)]))
}
// which corridor of the Underway: each hums in its own key
const corridor=(x,z)=>x<-36?(z>26&&x<-44?3:0):z<18?1:z>45?2:0,KEYS=[1,1.122,.891,1.26]
function headcount(x,z,lv){
 let n=0
 for(const g of plan.groups)if(String(g[0])===lv&&hyp(g[1]-x,g[2]-z)<9)n+=4
 for(const c of plan.crowds)if(String(c.level)===lv)for(const s of c.spots)if(hyp(s.x-x,s.z-z)<9)n++
 return n+(plan.count?.(lv,x,z,9)||0)
}

// ---- playing ----
export function engine(ac,dest=ac.destination){
 const master=ac.createGain();master.gain.value=1
 const tone=ac.createBiquadFilter();tone.type='highshelf';tone.frequency.value=1500;master.connect(tone);tone.connect(dest)
 const beds=new Map(),moving={},pos={},due={},rnd=rand(5)
 let live=1,last=null,walked=0,foot=0,dead=false
 const aim=(p,v,snap)=>{if(snap){p.cancelScheduledValues(0);p.setValueAtTime(v,ac.currentTime)}else p.setTargetAtTime(v,ac.currentTime,FADE)}
 const gainNode=(v=0)=>{const g=ac.createGain();g.gain.value=v;live++;return g}
 function start(buf,node,{loop=false,when=0,rate=1,offset=0}={}){const s=ac.createBufferSource();s.buffer=buf;s.loop=loop;s.playbackRate.value=rate;s.connect(node);s.start(ac.currentTime+when,offset);live++;return s}
 // a bed: two loops into one gain, built when first wanted and dropped once silent
 function bed(name,target,snap){
   let b=beds.get(name)
   if(!b){if(!target||live+3>CAP)return
     b={g:gainNode(),src:[],quiet:0};b.g.connect(master);beds.set(name,b)
     b.ready=bedBuffers(name).then(bufs=>{if(dead||beds.get(name)!==b)return;b.src=bufs.map(x=>start(x,b.g,{loop:true,offset:snap?0:name.startsWith('last_')?ac.currentTime%x.duration:rnd()*x.duration}))})}
   aim(b.g.gain,target,snap)
   if(!target){if(!b.quiet)b.quiet=ac.currentTime+FADE*7;else if(ac.currentTime>b.quiet){for(const s of b.src){s.stop();s.disconnect();live--}b.g.disconnect();live--;beds.delete(name)}}else b.quiet=0
 }
 // one short sound at a gain and a side
 function shot(name,gain=1,pan=0,when=0,rate=1){
   if(gain<.004||live+3>CAP)return
   return shotBuffer(name).then(buf=>{if(dead||live+3>CAP)return
     const g=gainNode(gain),p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1);live++;g.connect(p);p.connect(master)
     const s=start(buf,g,{when,rate});s.onended=()=>{s.disconnect();g.disconnect();p.disconnect();live-=3}})
 }
 // a looping sound at a place
 function place(id,name,gain,pan,snap){
   let m=moving[id]
   if(!m){if(gain<.004||live+3>CAP)return
     m=moving[id]={g:gainNode(),p:ac.createStereoPanner(),quiet:0};live++;m.g.connect(m.p);m.p.connect(master)
     shotBuffer(name).then(buf=>{if(!dead&&moving[id]===m)m.s=start(buf,m.g,{loop:true})})}
   aim(m.g.gain,gain<.004?0:gain,snap);aim(m.p.pan,clamp(pan,-1,1),snap)
   if(gain<.004){if(!m.quiet)m.quiet=ac.currentTime+FADE*7;else if(ac.currentTime>m.quiet){if(m.s){m.s.stop();m.s.disconnect();live--}m.g.disconnect();m.p.disconnect();live-=2;delete moving[id]}}else m.quiet=0
 }
 function update({camera,level:lv='0',cut=false,focus,night=false,hour=night?22:14.5}={},snap=false){
   if(dead||!camera)return
   const over=cut||lv==='all',x=over?focus?.x??camera.x:camera.x,z=over?focus?.z??camera.z:camera.z,y=camera.y,now=ac.currentTime
   lv=String(lv)
   // from far above only the mountain is heard, softly
   const w=lv==='all'?{out:1}:mix(x,z,lv),all=over?.4:1
   // the hour: morning quicker and brighter, the last hour slower and softer, then the tune they all share
   const when=hour>=21.75||hour<5?'last':hour>=18.8?'late':hour<11.5?'morning':'day',[pace,shine]={morning:[1.09,3.5],day:[1,0],late:[.86,-6],last:[.8,-4]}[when]
   aim(tone.gain,shine,snap)
   const want=Object.entries(w);if(when==='last')for(const [k,v] of Object.entries(w))want.push(['last_'+k,v])
   const share=Object.fromEntries(want)
   for(const name of new Set([...Object.keys(share),...beds.keys()]))if(name!=='murmur'){
     const own=!name.startsWith('last_')
     const b=bed(name,(share[name]||0)*all*(night&&(name==='midway'||name==='market'||name==='collect')?.65:1)*(own&&when==='last'?.3:1),snap)
     if(own)for(const s of beds.get(name)?.src.slice(1)||[])aim(s.playbackRate,pace,snap)
     if(name==='under')for(const s of beds.get(name)?.src.slice(0,1)||[])aim(s.playbackRate,KEYS[corridor(x,z)],snap)
   }
   const people=over||lv==='all'?0:headcount(x,z,lv)
   // places: nearer is louder, and to the side you turn from it
   const yaw=camera.yaw||0,hear=(p,reach,floor=true)=>{
     if(!p||over||(floor&&p[3]!==undefined&&p[3]!==lv))return [0,0]
     const dx=p[0]-x,dz=p[2]-z,d=hyp(dx,dz,(p[1]-y)*1.5),g=clamp(1-d/reach)
     return [g*g,d<.5?0:(dx*Math.cos(yaw)-dz*Math.sin(yaw))/hyp(dx,dz||1e-3)*clamp(d/4)*.9]
   }
   // The falls cover the crowd (guide, section 11): by the ring and along both railings the water is the louder of the two.
   const [fall,side]=hear(plan.spring,34,false);place('spring','spring',fall*1.7,side,snap)
   bed('murmur',people?clamp(Math.sqrt(people/30))*(night?.55:.8)*(1-Math.min(.45,fall*1.3)):0,snap)
   place('train','train',...(([g,p])=>[g*.9,p])(hear(pos.train,45,false)),snap)
   place('march','march',...(([g,p])=>[g,p])(hear(pos.march,40,false)),snap)
   // things that happen now and then, only when near enough to be heard
   const often=(id,p,reach,gap,fn)=>{const [g,pan]=hear(p,reach);if(g<.004){delete due[id];return}
     due[id]??=now+rnd()*gap*.5;if(now>=due[id]){due[id]=now+gap*(.7+rnd()*.6);fn(g,pan)}}
   // the Clock Garden's strike is rung by chime.mjs, together with its marbles
   often('growl',plan.grin,24,11,(g,p)=>shot('growl',g*1.1,p))
   often('till',plan.till,17,2.6,(g,p)=>shot('till',g*.7,p+(rnd()-.5)*.4,0,.92+rnd()*.16))
   often('puppets',[38.75,7.3,15.3,'1'],9,3.4,(g,p)=>shot('near_chat',g*.4,p,0,.9+rnd()*.3))
   const sleeper=[4.9,2.5,66.5,'0'];place('sleeper','sleeper',...(([g,p])=>[g*.35,p])(hear(sleeper,10)),snap)
   often('breath',sleeper,10,8,(g,p)=>shot('near_breath',g*.45,p))
   for(const [id,[reach,gap,loud]] of Object.entries(SPOTS))often(id,pos[id],reach,gap,(g,p)=>shot(id,g*loud,p,0,.94+rnd()*.12))
   const lift=plan.lifts.filter(l=>l[3]===lv).sort((a,b)=>hyp(a[0]-x,a[2]-z)-hyp(b[0]-x,b[2]-z))[0]
   often('lift',lift,13,12,(g,p)=>shot('lift',g*.8,p))
   const wet=plan.wet.filter(l=>l[3]===lv).sort((a,b)=>hyp(a[0]-x,a[2]-z)-hyp(b[0]-x,b[2]-z))[0]
   often('drip',wet,12,1.7,(g,p)=>shot('drip',g*.7,p+(rnd()-.5)*.6,0,.85+rnd()*.3))
   // footsteps: one every 0.72 m walked; jumps between views are not walking
   if(last&&!over&&last.lv===lv){
     const d=hyp(x-last.x,z-last.z),dt=now-last.now
     if(d>.02&&d<Math.max(1.5,dt*12)&&dt>0&&Math.abs(y-last.y)<1){
       walked+=d
       let n=0
       const wetfoot=wet&&hyp(wet[0]-x,wet[2]-z)<3,land=Object.entries(w).sort((a,b)=>b[1]-a[1])[0]?.[0]||'out',m=wetfoot?'wet':FLOOR_OF[land]||'stone'
       while(walked>.72&&n<3){walked-=.72;foot^=1;shot('step_'+m,.5+rnd()*.15,foot?.12:-.12,n*Math.min(.3,.72/(d/dt)),.92+rnd()*.16);n++}
       if(walked>.72)walked=0
     }else if(d>=1.5)walked=0
   }
   last={x,y,z,lv,now,hear}
 }
 // one sound at a place, once: silent when nobody stands within reach
 const at=(name,p,reach,loud)=>{if(!last?.hear)return;const [g,pan]=last.hear(p,reach);shot(name,g*loud,pan)}
 const stop=()=>{dead=true;for(const b of beds.values())for(const s of b.src)s.stop();for(const m of Object.values(moving))m.s?.stop();master.disconnect()}
 return {update,shot,at,stop,master,source:(id,x,y,z)=>{pos[id]=x==null?null:[x,y,z]},live:()=>live,ready:()=>Promise.all([...beds.values()].map(b=>b.ready))}
}

// ---- the visitor's side: one button, one slider, remembered ----
const KEY='wonder-wheel-sound'
let ac=null,eng=null,vol=.7,on=false,travel={},button=null,slider=null
const recall=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s.vol==='number')vol=clamp(s.vol)}catch{}}
const remember=()=>{try{localStorage.setItem(KEY,JSON.stringify({vol,muted:!on}))}catch{}}
const loudnessOf=v=>v*v*1.6
export function volume(v){vol=clamp(v);if(eng)eng.master.gain.setTargetAtTime(on?loudnessOf(vol):0,ac.currentTime,.05);remember()}
export function toggle(want=!on){
 const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return false
 on=!!want
 if(on){
   if(!ac){ac=new AC();const limit=ac.createDynamicsCompressor();limit.threshold.value=-9;limit.ratio.value=8;limit.connect(ac.destination);eng=engine(ac,limit);eng.master.gain.value=0
     for(const [id,p] of Object.entries(travel))eng.source(id,...p)
     for(const c of CUES)shotBuffer(c)}
   ac.resume();eng.master.gain.setTargetAtTime(loudnessOf(vol),ac.currentTime,.12)
 }else if(ac){eng.master.gain.setTargetAtTime(0,ac.currentTime,.05);setTimeout(()=>{if(!on)ac.suspend()},450)}
 remember()
 button?.classList.toggle('active',on);button?.setAttribute('aria-pressed',String(on));if(slider)slider.hidden=!on
 return on
}
export function wire(btn,range){
 button=btn;slider=range;recall()
 btn?.addEventListener('click',()=>toggle())
 if(range){range.value=vol;range.hidden=true;range.addEventListener('input',()=>volume(+range.value))}
}
export function sound(state){if(on&&eng)eng.update(state)}
export function cue(name,loud=.9){const ok=!!(on&&eng&&CUES.includes(name));if(ok)eng.shot(name,loud);return ok} // false when the park is silent
export function source(id,x,y,z){travel[id]=[x,y,z];eng?.source(id,x,y,z)}
export function cueAt(name,x,y,z,reach=24,loud=.6){if(on&&eng&&SHOTS[name])eng.at(name,[x,y,z],reach,loud)} // a cue that comes from a place
