// Freight coming down through the dock roof, between the trains that cross under it.
import * as T from 'three'
import {ctx} from '../../core/scene-context.mjs'
import {mix,PI,sin} from '../../core/prop-kit.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {add,at,model} from '../../motion/machine-kit.mjs'
import {clearance,LAMPS,LAMP_Y,HOLD,CLEAR} from '../../building/freight-crossing.mjs'
import {ease,hue} from './freight-paint.mjs'

export const BED={x0:-60,x1:-46.4,z:77.3,y:.5}
export function runFreightDrop(moves){
 const track=moves.freight=clearance(moves.trains)
 // The two lamps: one bar each, seen from both sides, lying for hold and standing for lower.
 runNearCamera('drop lamps','0',()=>{
   if(!track)return null
   const paint=new T.MeshBasicMaterial({color:HOLD}),hold=new T.Color(HOLD),clear=new T.Color(CLEAR),geo=new T.BoxGeometry(.5,.095,.236)
   const bars=LAMPS.map(([x,lz,ang])=>{const g=new T.Group(),bar=new T.Mesh(geo,paint);g.rotation.y=ang;g.add(bar);at(add('0',g,'drop lamp'),x,ctx.P.levels['0']+.03+LAMP_Y,lz);return bar})
   return t=>{const k=track.at(t).lamp;paint.color.lerpColors(hold,clear,k);for(const b of bars)b.rotation.z=k*PI/2}
 },[-72,74,75])
 runNearCamera('freight hatch','0',()=>{
   const {x0,x1,z,y}=BED,TOP=13.4,PERIOD=90
   // The roller bed the pallet lands on, running east to the racks.
   const bed=model(b=>{
     const L=x1-x0+1.8,cx=(x0+x1)/2
     for(const s of[-.66,.66]){b.box(L,.12,.08,cx,y-.04,z+s,{c:'#ff9a52',bevel:.02});for(let x=x0-.6;x<x1+.8;x+=2.1)b.box(.1,y-.1,.1,x,(y-.1)/2,z+s,{c:'#2c4560'})}
     for(let x=x0-.75;x<x1+.8;x+=.34)b.cyl(.055,1.24,x,y-.04,z,{c:'#b7bfc7',rx:PI/2,n:7})
     b.box(.12,.34,1.44,x1+.92,y+.05,z,{c:'#ffd54a',bevel:.03})
   });add('0',bed,'roller bed')
   const load=model(b=>{
     b.box(1.3,.12,1.1,0,.06,0,{c:'#a8703f'});for(const s of[-.45,0,.45])b.box(.14,.07,1.12,s,.03,0,{c:'#6d4a2d'})
     for(const [x,yy,zz,c] of[[-.33,.36,-.27,0],[.33,.36,-.27,4],[-.33,.36,.27,6],[.33,.36,.27,9],[-.16,.8,0,1],[.34,.76,.02,3]]){const k=hue(c),h=yy>.5?.36:.46
       b.chamfer(.6,h,.5,x,yy,zz,{c:[mix(k,'#171522',.25),k],r:.04});b.box(.62,.05,.52,x,yy+.06,zz,{c:'#fff4da'});b.box(.16,.1,.01,x,yy-.08,zz-.26,{c:'#fff4da'})}
     b.box(1.34,.03,.08,0,1.02,0,{c:'#ffd54a'})
   });add('0',load,'freight pallet')
   // The Tanglefin's line: a tendril tip with four coral straps, on a cable from the roof.
   const hook=model(b=>{
     b.ball(.2,0,0,0,{c:['#b94a86','#ff7fb4'],detail:1});b.ring(.2,.075,0,-.14,0,{c:'#ff8fc0',rx:.5,n:12,m:5});b.ring(.11,.045,.07,-.3,0,{c:'#ffb0d0',rx:PI/2,n:10,m:5})
     for(const s of[-1,1])for(const v of[-1,1])b.bar([[0,-.2,0],[s*.56,-.98,v*.44]],.022,{c:'#ff6a5c',n:4,smooth:false})
   });add('0',hook,'tanglefin hook')
   const cable=add('0',new T.Mesh(new T.CylinderGeometry(.035,.05,1,6).translate(0,.5,0),new T.MeshStandardMaterial({color:'#d86a9e',roughness:.5})),'tanglefin line')
   const HANG=1.2 // hook above the pallet's foot when the straps are tight
   return t=>{
     // The drop starts when the track has been clear for three seconds, and never while a coach is near (building/freight-crossing.mjs).
     const now=track?.at(t),u=now?now.u:(t+7)%PERIOD,wait=u>=60&&!!now
     // 0-14 down, 14-17 let go, 17-32 the empty line goes up; 18-44 the rollers take the pallet to the racks.
     // From 60 on the next pallet hangs in the hatch and waits for the lamp.
     let hy=y+HANG,py=y,px=x0,scale=1
     if(u<14){const k=ease(u/14);hy=TOP+(y+HANG-TOP)*k;py=hy-HANG}
     else if(u<17){hy=y+HANG}
     else if(u<32){hy=y+HANG+(TOP-y-HANG)*ease((u-17)/15)}
     else hy=TOP
     if(u>=18){px=x0+(x1-x0)*ease((u-18)/26)}
     if(u>=46){const k=ease((u-46)/5);px=x1+1.3*k;py=y+.9*k;scale=1-.94*ease((u-49)/3)}
     if(wait){hy=TOP+2.6*(1-ease((u-60)/6));py=hy-HANG;px=x0;scale=1}
     const sway=u<14?.09*sin(u*1.4)*(1-u/14):wait?.05*sin(t*.9)*ease(now.next/3):0
     load.visible=u<52||wait;load.position.set(px+sway,py,-z);load.scale.setScalar(scale)
     hook.position.set(x0+sway,hy,-z);hook.visible=cable.visible=u<33||wait
     cable.position.set(x0+sway,hy,-z);cable.scale.y=Math.max(.01,TOP-hy)
   }
 },[-54,75,45])
}
