// Twenty-four tiny prizes, about 12 cm, standing on y=0. The passport remembers them by their place in this list: add at the end only.
import * as T from 'three'
import {P,INK} from './touch-models.mjs'

const ring=(b,r,t,y,c,o={})=>b.ring(r,t,0,y,0,{c,m:4,n:10,...o})
export const PRIZES=[
 ['Tin moon',b=>{for(let i=0;i<7;i++){const a=.8+i*.68;b.ball(.018+.012*Math.sin(i/6*Math.PI),.045*Math.cos(a),.06+.045*Math.sin(a),0,{c:P[1],detail:0})}}],
 ['Ring of rings',b=>{ring(b,.045,.01,.055,P[2]);ring(b,.03,.008,.055,P[4],{ry:1.57})}],
 ['Spinning top',b=>{b.lathe([[.001,0],[.05,.055],[.012,.075],[.01,.11],[.001,.112]],0,0,0,{c:P[4],n:10});ring(b,.05,.006,.055,P[1],{rx:Math.PI/2})}],
 ['Lucky cube',b=>{b.chamfer(.08,.08,.08,0,.04,0,{c:P[7],r:.014});for(const [x,y] of[[-.02,.06],[0,.04],[.02,.02]])b.ball(.008,x,y,-.042,{c:INK,detail:0})}],
 ['Pocket bell',b=>{b.lathe([[.05,0],[.04,.02],[.03,.065],[.001,.085]],0,0,0,{c:P[1],n:10});b.ball(.014,0,.095,0,{c:P[0],detail:0})}],
 ['Marble world',b=>{b.cyl(.035,.015,0,.008,0,{c:INK,n:8});b.ball(.045,0,.06,0,{c:P[6],detail:1});ring(b,.065,.006,.06,P[1],{rx:1.25})}],
 ['Pop rocket',b=>{b.lathe([[.02,.02],[.032,.05],[.025,.1],[.001,.13]],0,0,0,{c:P[7],n:8});for(const s of[-1,1])b.box(.02,.04,.01,s*.035,.025,0,{c:P[0],rz:s*.5});b.ball(.012,0,.075,-.03,{c:P[6],detail:0})}],
 ['Paper skiff',b=>{b.chamfer(.11,.03,.045,0,.015,0,{c:P[0],r:.01});b.box(.006,.09,.006,0,.07,0,{c:INK});b.tri([.004,.11,0],[.05,.05,0],[.004,.045,0],{c:P[7]});b.tri([.004,.11,0],[.004,.045,0],[.05,.05,0],{c:P[7]})}],
 ['Dot cap',b=>{b.cyl(.02,.05,0,.025,0,{c:P[7],n:8});b.lathe([[.055,.045],[.045,.075],[.001,.095]],0,0,0,{c:P[4],n:10});for(const x of[-.02,.022])b.ball(.01,x,.082,-.022,{c:P[7],detail:0})}],
 ['Sea gem',b=>{b.lathe([[.001,0],[.05,.06],[.03,.095],[.001,.1]],0,0,0,{c:P[2],n:6})}],
 ['Tiny key',b=>{ring(b,.025,.009,.095,P[1]);b.box(.014,.07,.012,0,.035,0,{c:P[1]});for(const y of[.008,.03])b.box(.026,.012,.012,.018,y,0,{c:P[1]})}],
 ['Three-note whistle',b=>{for(let i=0;i<3;i++)b.cyl(.014,.055+i*.025,-.03+i*.03,(.055+i*.025)/2,0,{c:P[[2,6,3][i]],n:7})}],
 ['Little cup',b=>{b.lathe([[.001,0],[.03,.005],[.012,.02],[.012,.045],[.045,.06],[.05,.1],[.043,.1]],0,0,0,{c:P[1],n:10})}],
 ['Party cone',b=>{b.lathe([[.055,0],[.001,.12]],0,0,0,{c:P[3],n:10});b.ball(.015,0,.125,0,{c:P[1],detail:0});ring(b,.04,.006,.035,P[7],{rx:Math.PI/2})}],
 ['Leaf charm',b=>{b.ball(.05,0,.065,0,{c:P[5],detail:1,s:[.62,1,.18]});b.box(.007,.09,.008,0,.055,-.008,{c:INK});b.box(.008,.03,.008,0,.01,0,{c:P[5]})}],
 ['Three-eyed pal',b=>{b.ball(.045,0,.045,0,{c:P[5],detail:1});for(const x of[-.025,0,.025]){b.ball(.012,x,.07+(x?0:.012),-.038,{c:P[7],detail:0});b.ball(.006,x,.07+(x?0:.012),-.05,{c:INK,detail:0})}}],
 ['Curl shell',b=>{for(let i=0;i<9;i++){const a=i*.72,r=.05-i*.005;b.ball(.028-i*.0022,r*Math.cos(a),.06+r*Math.sin(a),0,{c:P[i%2?0:7],detail:0})}}],
 ['Comet',b=>{b.ball(.032,.025,.075,0,{c:P[1],detail:1});for(let i=1;i<5;i++)b.ball(.024-i*.004,.025-i*.022,.075-i*.015,0,{c:P[0],detail:0})}],
 ['Toy drum',b=>{b.cyl(.048,.065,0,.04,0,{c:P[0],n:10});for(const y of[.008,.072])ring(b,.048,.006,y,P[1],{rx:Math.PI/2});b.cyl(.043,.004,0,.076,0,{c:P[7],n:10})}],
 ['Sky kite',b=>{const q=[[0,.125,0],[.045,.08,0],[0,.02,0],[-.045,.08,0]];for(const [i,c] of[[1,P[6]],[2,P[4]]]){b.tri(q[0],q[i],q[i+1],{c});b.tri(q[0],q[i+1],q[i],{c})}b.ball(.01,.012,.008,0,{c:P[1],detail:0})}],
 ['Glow lantern',b=>{for(const y of[.008,.092])b.cyl(.032,.016,0,y,0,{c:INK,n:8});b.cyl(.04,.068,0,.05,0,{c:'#ffe29a',n:8,glow:true});ring(b,.022,.005,.115,INK)}],
 ['Mini wheel',b=>{ring(b,.05,.008,.07,P[3]);for(let i=0;i<3;i++)b.box(.098,.006,.006,0,.07,0,{c:P[7],rz:i*1.047});for(let i=0;i<6;i++)b.ball(.012,.05*Math.cos(i*1.047),.07+.05*Math.sin(i*1.047),0,{c:P[i],detail:0});for(const s of[-1,1])b.box(.012,.075,.012,s*.022,.035,.012,{c:INK,rz:s*.5})}],
 ['Nest of seeds',b=>{ring(b,.04,.016,.016,'#c98a4a',{rx:Math.PI/2});for(const [x,z,i] of[[-.018,0,2],[.018,-.008,4],[0,.018,1]])b.ball(.02,x,.035,z,{c:P[i],detail:0})}],
 ['Star badge',b=>{b.cyl(.012,.02,0,.01,0,{c:INK,n:6});for(let i=0;i<5;i++){const a=i*1.2566,p=(r,d)=>[r*Math.sin(a+d),.07+r*Math.cos(a+d),0],t=p(.06,0),l=p(.025,-.63),r=p(.025,.63),c=[0,.07,-.014];for(const f of[[c,t,l],[c,r,t],[t,c,l],[t,r,c]])b.tri(...f,{c:P[1]})}}]]
export const PRIZE_NAMES=PRIZES.map(p=>p[0])
