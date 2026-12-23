// Short sounds: [seconds, recipe, loops]. The recipe's tools (k) are in synth.mjs.
export const SHOTS={
 // the job game
 scan:[.22,k=>{k.tone({f:1900,type:'square',d:.07,g:.12,lp:4200});k.tone({t:.07,f:2540,d:.11,g:.16})}],
 wrong:[.5,k=>{for(const t of [0,.19])k.tone({t,f:150,f2:118,type:'sawtooth',hold:.08,d:.09,g:.3,lp:900})}],
 picked:[.45,k=>{k.tone({f:520,f2:1040,d:.11,g:.22});k.bell(.09,1560,.14,.3,0,[1,2.01])}],
 tote:[.4,k=>{k.noise({type:'lowpass',f:520,d:.09,g:.6});k.tone({f:130,f2:80,d:.13,g:.3});k.noise({t:.06,f:2200,q:3,d:.05,g:.12})}],
 bell:[1.6,k=>k.bell(0,880,.3,1.5)],
 order:[.9,k=>{k.bell(0,740,.22,.45,0,[1,2.41]);k.bell(.17,988,.2,.6,0,[1,2.41])}],
 late:[1,k=>{for(let i=0;i<4;i++)k.tone({t:i*.21,f:i%2?587:740,type:'triangle',hold:.07,d:.08,g:.24})}],
 done:[1.3,k=>{[1,1.26,1.68,2.12].forEach((r,i)=>k.bell(i*.085,466*r,.16,.8,(i-1.5)*.3,[1,2.01]));k.noise({t:.3,type:'highpass',f:6000,a:.05,d:.5,g:.06})}],
 // the little things that answer a touch (guest/touch.mjs): short, low and soft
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
 // four rising notes, one for each wind-up toy that passes a marble on (lands/clockwork-garden/clock-machines.mjs)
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
// what cue() may play
export const CUES=['scan','wrong','picked','tote','bell','order','late','done','bin','mop','wind','shell','burst','tide','turned','tap_thud','tap_pour','tap_foam','tap_slide','tap_chime','tap_stroke','tap_song','tap_paper','tap_rustle','tap_hop','tap_sit','tap_capsule','tap_click']
