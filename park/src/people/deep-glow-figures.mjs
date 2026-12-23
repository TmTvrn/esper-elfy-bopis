// Deep Glow mineral creatures as display figures: Shardling and Vug.
import {PI,crystal} from './figure-frame.mjs'

// #8 Shardling: crouching amethyst sprite, four bent legs ending in diamond points, an asymmetric backswept prism crest with
// one very tall spike, a pitch-black geode face ringed in honey quartz with two floating fiery diamond eyes.
export function shardling(f){
 const {B,R,S,L,C,K}=f
 C(0,0,0,.4,.025,'#243a78'); for(let i=0;i<14;i++){const a=i*PI*2/14;B(-.1+.15*Math.cos(a),.03,.19*Math.sin(a),.02,.008,.02,'#ffd45a',true)} // golden ripple
 for(const z of [-1,1]){L([.05,.14,z*.1],[-.08,.2,z*.2],.032,'#7a34c0');L([-.08,.2,z*.2],[-.18,.05,z*.22],.028,'#7a34c0');K('spire',-.18,.03,z*.22,.025,.06,.025,'#e6c6ff',0,0,PI)
  L([.12,.14,z*.1],[.2,.2,z*.2],.032,'#7a34c0');L([.2,.2,z*.2],[.24,.04,z*.22],.028,'#7a34c0');K('spire',.24,.02,z*.22,.025,.06,.025,'#e6c6ff',0,0,PI)}
 K('stone',.02,.2,0,.2,.12,.18,'#8a3fd1')
 K('stone',.0,.24,0,.13,.1,.12,'#a45be8')
 const spikes=[[.1,0,.3,.07],[.06,.1,.18,.05],[.08,-.1,.22,.05],[.0,.14,.14,.045],[.02,-.15,.12,.045],[.14,.05,.46,.06]]
 for(const [x,z,h,r] of spikes) crystal(f,x,.26,z,h,r,'#8f45d8','#ff7fe0',.3)
 R(-.2,.22,0,.04,.1,.12,'#0d0818')                                                // black geode cavity
 for(let i=0;i<11;i++){const a=i*PI*2/11;K('spire',-.215,.22+.1*Math.sin(a),.12*Math.cos(a),.014,.04,.014,'#e8b43a',0,0,PI/2)}
 for(const z of [-1,1]) K('stone',-.235,.225,z*.04,.02,.026,.02,'#ffd23a',0,0,0,true)
}
// #10 Vug: squat boulder of dark speckled granite split by a vertical amethyst vein, iron staples across the seam, two tiny
// lavender eyes and a worried frown on the left half, orange lichen, a ragged navy cloak, chain belt with an iron hook,
// sneezing a jet of violet shards up from the crack.
export function vug(f){
 const {B,R,S,L,C,K}=f
 const granite='#4a4c52'
 for(const z of [-1,1]){C(0,.04,z*.12,.075,.12,'#3a3a42');B(-.05,.03,z*.12,.17,.06,.14,'#2a2a30')}   // heavy booted legs
 K('box',.12,.38,0,.05,.5,.6,'#243060',0,0,-.1)                                    // ragged navy cloak behind
 for(const z of [-1,1]){K('tri',.0,.14,z*.32,.1,.3,.1,'#243060',0,0,PI+z*.2);K('tri',-.14,.2,z*.33,.12,.28,.1,'#243060',0,0,PI)}
 R(0,.38,0,.26,.3,.28,granite)
 for(let i=0;i<9;i++){const a=i*2.1;R(-.2*Math.cos(a*.4),.28+.22*Math.abs(Math.sin(a)),.25*Math.sin(a*1.3),.022,.02,.022,'#6a6c74')}
 B(-.258,.45,0,.025,.5,.045,'#9c4ee0')                                              // amethyst vein
 for(const y of [.28,.4,.52]) B(-.268,y,0,.012,.02,.1,'#8a5a3a')                    // rusty staples
 for(const z of [.07,.15]) S(-.262,.5,z,.022,'#cdb0ff',true)                        // two tiny lavender eyes, left half
 B(-.262,.43,.1,.012,.012,.1,'#17121f',false,.3)                                     // worried frown
 for(const z of [.05,.12,.17]) S(-.255,.56,z,.016,'#d9722a')
 for(let i=0;i<14;i++){const a=i*PI*2/14;S(-.02+.29*Math.cos(a)*.95,.22,.3*Math.sin(a),.01,'#7a7a82')}  // chain belt
 K('spire',-.27,.15,-.1,.014,.07,.014,'#8a8a92',0,0,PI)
 for(const z of [-1,1]){L([0,.34,z*.27],[-.12,.3,z*.2],.04,'#5c5e66')}              // arms clutching the cloak
 for(let i=0;i<7;i++){const t=i/6;K('spire',-.2-.02*t,.7+.28*t-.2*t*t,-.02-.34*t,.022-.003*i,.12,.022-.003*i,'#b46cff',0,0,-.8*t+(i%2?.2:-.2),false)}
 for(let i=0;i<6;i++){const t=i/5;S(-.22,.75+.25*t-.15*t*t+.01,-.04-.38*t,.014,'#ff9fff',true)}
}
