// Grass tufts, single flowers and hanging vines, added to a builder wherever a top-floor scene needs some green.
import {tau,sin,cos} from '../core/prop-kit.mjs'
import {randomAt2Offset} from '../core/random.mjs'
import {leafBlade} from '../building/spring/plants.mjs'
export const TRAIL_GREENS=['#1f7f5c','#2f9a68','#5fbf6e','#23705c']
export function grassTuft(b,x,y,z,s,seed,n=6){for(let i=0;i<n;i++)leafBlade(b,[x+(randomAt2Offset(seed,i)-.5)*.2*s,y,z+(randomAt2Offset(seed,i+7)-.5)*.2*s],randomAt2Offset(seed,i+3)*tau,(.38+.3*randomAt2Offset(seed,i+20))*s,.085*s,TRAIL_GREENS[i%4],.7)}
export function addFlower(b,x,y,z,s,c){b.bar([[x,y,z],[x+.03*s,y+.2*s,z]],.012*s,{c:'#3f8f5a',n:4,seg:2});for(let j=0;j<5;j++){const a=tau*j/5;b.ball(.055*s,x+.03*s+.055*s*cos(a),y+.22*s,z+.055*s*sin(a),{c,s:[1.15,.6,1.15],gem:true})}b.ball(.035*s,x+.03*s,y+.24*s,z,{c:'#ffe28a',glow:true,detail:0})}
export function hangingVine(b,x,y,z,l,seed,dx=0,dz=0){const n=Math.ceil(l/.16);for(let i=0;i<n;i++){const u=i/n;b.ball(.085-.045*u,x+.04*sin(i*1.9+seed)+dx*u,y-i*.16,z+.04*cos(i*1.3+seed)+dz*u,{c:i%4===3?'#ff93c0':TRAIL_GREENS[(i+Math.floor(seed))%4],s:[1.15,1.5,.7],gem:true})}}
