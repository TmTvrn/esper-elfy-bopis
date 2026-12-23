// Freight Basin: the harbour office.
import {OFX,OFZ,pad,put,ST,TIM,CREAM,box,slab,beam,AMB,CORAL,sign,X1,Z1,QY,MINT,tube} from './freight-basin-kit.mjs'
import {cos,sin} from '../core/scene-context.mjs'
import {tau} from '../core/math.mjs'

export function office(){
 const x=OFX,z=OFZ,y=.02
 // Flush stone plaza slab meeting the east quay apron (x -109.6, y 0.02) so the office sits solidly above ground
 pad([-109.6,90,8.2,15],-.24,.26,'#8c7ea5')
 put('flute',x,.26,z,4.15,.56,4.15,ST[2]);put('post',x,.62,z,3.45,.20,3.45,ST[4])
 put('post',x,y+1.05,z,3.3,1.0,3.3,'#2f9a86')
 put('post',x,y+2.5,z,3.2,1.9,3.2,'#f2dcb2')
 put('post',x,y+3.5,z,3.38,.14,3.38,TIM[1])
 for(let i=0;i<8;i++){
   const a=i*tau/8+tau/16
   put('box',x+3.2*cos(a),y+2.4,z+3.2*sin(a),.1,.95,1.0,'#2a2c50',0,a)
   put('box',x+3.12*cos(a),y+2.4,z+3.12*sin(a),.06,1.1,1.15,CREAM,0,a)
 }
 // Four consistent 0.175 m risers from the quay slab (y 0.02, rooted to -0.04) up to a flush 0.98 m door landing (y 0.72), with solid handrails
 const yBot=-.04
 for(let i=0;i<3;i++){
   const top=y+(i+1)*.175, h=top-yBot, sx=-111.50+i*.36
   box(sx,yBot+h/2,z,.36,h,1.8,TIM[1])
   box(sx-.15,top+.006,z,.065,.014,1.76,CREAM)
 }
 // Top landing tucked flush into the door threshold (x -110.60..-109.62, top y 0.72)
 {const top=y+.70, h=top-yBot
  box(-110.11,yBot+h/2,z,.98,h,1.8,TIM[1])
  box(-110.57,top+.006,z,.065,.014,1.76,CREAM)
  box(x-3.34,top+.01,z,.14,.025,1.5,CREAM)}
 // Solid sloped cheek stringers and continuous dual handrails (clear width 1.64 m >= 1.1 m)
 for(const s of [-1,1]){
   const rz=z+s*.86
   slab('x',-111.68,-110.60,z+s*.90,.08,.22,.74,.28,TIM[0])
   box(-110.11,.35,z+s*.90,.98,.78,.08,TIM[0])
   const posts=[[-111.64,yBot,1.06],[-110.96,.30,1.44],[-110.56,.68,1.66],[-109.76,.68,1.66]]
   for(const [px,py0,py1] of posts)beam([px,py0,rz],[px,py1,rz],.04,TIM[0])
   put('seed',-111.64,1.09,rz,.06,.06,.06,AMB);put('seed',-110.56,1.69,rz,.055,.055,.055,AMB)
   beam([-111.64,1.06,rz],[-110.56,1.66,rz],.04,CREAM);beam([-110.56,1.66,rz],[-109.76,1.66,rz],.04,CREAM)
   beam([-111.64,.62,rz],[-110.56,1.22,rz],.028,TIM[3]);beam([-110.56,1.22,rz],[-109.76,1.22,rz],.028,TIM[3])
 }
 box(x-3.24,y+1.76,z,.18,2.12,1.4,CORAL)
 box(x-3.34,y+2.08,z,.03,.94,1.12,'#2a2c50')
 box(x-3.38,y+1.65,z-.58,.065,.35,.055,AMB)
 put('dome',x,y+3.55,z,4.2,1.9,4.2,CORAL)
 for(let i=0;i<8;i++){const a=i*tau/8;beam([x+4.15*cos(a),y+3.6,z+4.15*sin(a)],[x,y+5.45,z],.07,CREAM)}
 put('post',x,y+6.2,z,1.3,1.4,1.3,'#f2dcb2');put('post',x,y+6.25,z,1.36,.5,1.36,'#2a2c50')
 put('dome',x,y+6.9,z,1.7,1.0,1.7,'#5a58a8');put('spire',x,y+8.3,z,.12,1.6,.12,CREAM);put('seed',x,y+9.2,z,.22,.22,.22,AMB,0,0,0,true)
 // awning over the quay door, in coral and cream stripes
 for(let i=0;i<5;i++)slab('x',x-5.4,x-3.2,z-1.6+i*.8,.8,y+2.65,y+3.28,.06,i%2?CORAL:CREAM)
 for(const dz of [-2,2])beam([x-5.3,-.05,z+dz],[x-5.3,y+2.7,z+dz],.07,TIM[1])
 for(let i=0;i<2;i++)box(x-4.4,.24,z+1.8-i*3.6,1.3,.48,.7,TIM[2]) // benches seated flush on quay slab
 put('post',x-5.6,.4,z-2.6,.45,.8,.45,'#5b4a82');put('post',x-5.6,.8,z-2.6,.5,.08,.5,AMB)
 box(x-5.38,y+2.98,z,.08,.69,2.88,TIM[0])
 sign('Berth office',x-5.43,y+2.99,z,2.8,.62,'#251e40',-Math.PI/2,AMB)
 // signal mast on the quay edge with port and starboard lights and a pennant, wired back to the office roof and a grounded anchor
 const mx=X1+.9,mz=Z1-6.5
 beam([mx,QY-.05,mz],[mx,11.4,mz],.2,CREAM);for(let i=0;i<4;i++)put('post',mx,QY+1.5+i*2.4,mz,.26,.3,.26,i%2?CORAL:TIM[2])
 beam([mx,8.4,mz-1.8],[mx,8.4,mz+1.8],.09,CREAM)
 put('seed',mx,8.4,mz-1.9,.26,.3,.26,CORAL,0,0,0,true);put('seed',mx,8.4,mz+1.9,.26,.3,.26,MINT,0,0,0,true)
 put('seed',mx,11.65,mz,.46,.5,.46,'#ffdba0',0,0,0,true);put('dome',mx,11.95,mz,.7,.32,.7,CORAL)
 put('tri',mx+.9,10.3,mz,1.0,2.0,.04,CORAL,0,0,Math.PI/2)
 tube([[mx,10.8,mz],[x-2.6,y+5.6,z+1.6]],.025,CREAM)
 box(-107.2,.08,110.2,.7,.46,.7,ST[2]);beam([-107.2,-.15,110.2],[-107.2,.62,110.2],.07,'#3b3358')
 tube([[mx,10.8,mz],[-107.2,.54,110.2]],.025,CREAM)
}
