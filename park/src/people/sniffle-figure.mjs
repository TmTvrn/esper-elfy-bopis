// Sniffle as a display figure.
import {GOLD,PI,INK} from './figure-frame.mjs'

// #17 Sniffle: small blue glass-jelly figure floating off a lilac cushion, soft transparent drip lobes under a cream pointed
// shawl, dusky pink gauze skirt, grey felt boots, big black watery eyes, trembling zigzag mouth, fists at the cheeks. Three
// clear tears fly UP into a floating pool of polished silver and act as magnifying lenses.
export function sniffle(f){
 const {B,R,S,L,C,K}=f
 const blue='#9fa6f2'
 R(0,.07,0,.17,.05,.15,'#9f78c9'); for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]]) S(x*.16,.1,z*.14,.022,GOLD)  // lilac velvet cushion with gold tassels
 for(const z of [-1,1]) B(-.02,.15,z*.04,.07,.07,.045,'#8d8d96')                     // grey felt boots
 K('flute',0,.24,0,.1,.12,.1,'#e8a6b8')                                              // gauze skirt
 K('flute',0,.31,0,.07,.08,.07,'#e8a6b8')
 R(0,.37,0,.075,.06,.075,blue)                                                       // body
 R(0,.46,0,.11,.095,.11,blue)                                                        // round glass-jelly head
 for(let i=0;i<8;i++){const a=i*PI*2/8;R(.105*Math.cos(a),.4-.01*(i%2),.105*Math.sin(a),.03,.04+.02*(i%3),.03,'#b6bcff')} // soft transparent drip lobes
 K('spire',-.02,.33,0,.1,.09,.1,'#f3e6c8',0,0,PI)                                    // cream pointed shawl
 for(let i=0;i<5;i++) K('tri',-.075,.3,(i-2)*.035,.04,.035,.03,'#f3e6c8',0,0,PI)     // sawtooth edge
 S(-.085,.37,0,.016,'#fff6e0')                                                       // pale round button
 for(const z of [-1,1]){S(-.1,.48,z*.04,.025,INK);R(-.1,.5,z*.045,.007,.012,.007,'#fff',true);R(-.095,.43,z*.07,.025,.015,.018,'#c493e0')
  S(-.07,.42,z*.1,.022,blue); L([0,.36,z*.07],[-.07,.42,z*.1],.01,blue)}             // fists touching the cheeks
 for(let i=0;i<4;i++) B(-.105,.4+.004*(i%2),-.025+i*.017,.008,.012,.016,INK,false,i%2?.4:-.4)  // zigzag mouth
 // floating pool of polished silver, and three tears rising into it
 R(0,.95,0,.2,.025,.15,'#d8dde6'); R(0,.97,0,.13,.012,.1,'#f4f6fb',true)
 for(const [z,y,c] of [[-.05,.58,'#ffd0f0'],[.0,.72,'#d0fff0'],[.05,.84,'#fff2c0']]) {S(-.1,y,z,.022,'#eaffff',true);S(-.1,y,z,.012,c,true)}
}
