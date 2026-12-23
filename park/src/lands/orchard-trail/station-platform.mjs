// Orchard station: platform deck, chevrons, leaf shadows and the safety strip.
import {cos,sin} from '../../core/scene-context.mjs'

export function buildStationPlatform({quad,aqua,cream,tri,hoop,disc,gem,mul,ink,lamp}){
 // ---- PLATFORM DECK, CHEVRONS, LEAF-DAPPLED SHADOWS & TACTILE SAFETY STRIP ----
 // Existing holding area (z=52.1..55.1) stays 100% flat and clear; only the six threshold lanes rise to car floors.
 function tile(x,X,z,Z,y,Y,c,d=c){
   quad([x,y,z],[X,y,z],[X,Y,Z],[x,Y,Z],c,d,d,c)
 }
 const path=['#ea9e3f','#ffc24e','#f9b038','#ffce5a','#f2a33a']
 for(let i=0;i<28;i++){
   const x=i-14
   for(let j=0;j<3;j++)tile(x+.008,x+.992,52.1+j+.008,53.1+j-.008,12.119,12.119,path[(i+j*2)%5],path[(i+1+j*2)%5])
   for(let j=0;j<3;j++){
     const z=55.1+j*.85
     tile(x+.008,x+.992,z+.006,z+.844,12.036,12.036,['#b96966','#de907a','#e99c74','#c77574'][(j+i)%4],'#f4ac86')
   }
 }
 // Subtle brass transverse expansion inlays aligned to canopy bays.
 for(const x of [-10.5,-3.5,3.5,10.5]){
   tile(x-.022,x+.022,52.22,54.98,12.121,12.121,'#d4862e','#f7be4a')
   tile(x-.02,x+.02,55.14,57.58,12.038,12.038,'#9d5455','#c97a63')
 }
 for(const z of [52.16,55.04]){
   tile(-14,14,z-.06,z+.06,12.125,12.125,'#6b4453')
   tile(-14,14,z-.028,z+.028,12.128,12.128,aqua)
 }
 // Sunlit directional chevrons with warm amber outlines and luminous cream bevels.
 function arrow(x,y,z,w,len,c,across=false,slope=0){
   const A=(u,v)=>across?[x+u*w,y+slope*v*len,z+v*len]:[x+v*len,y,z+u*w]
   for(const s of [-1,1])quad(A(s,0),A(0,.63),A(0,1),A(s,.37),c,cream,cream,c)
 }
 for(const x of [-9.05,-3.55,1.95,7.45,12.05]){
   for(const a of [0,.36]){
     arrow(x+a-.04,12.132,53.6,.42,.44,'#d97d25')
     arrow(x+a,12.136,53.6,.36,.38,'#ffe98e')
   }
 }
 // Leaf-dappled cast shadow fronds across the golden path and cool rose-plum canopy shadows on the flanking deck.
 function dapple(cx,cz,y,ang,sc,c0,c1){
   const ca=cos(ang),sa=sin(ang)
   const pt=(u,v)=>[cx+(u*ca-v*sa)*sc,y,cz+(u*sa+v*ca)*sc]
   quad(pt(-.05,-.04),pt(1.25,-.03),pt(1.25,.03),pt(-.05,.04),c0,c1,c1,c0)
   for(let i=0;i<5;i++){
     const u=.12+i*.23,len=.52-.04*Math.abs(i-2)
     for(const s of [-1,1]){
       const b=pt(u,0),m1=pt(u+.17,s*len*.55),tip=pt(u+.42,s*len),m2=pt(u+.25,s*len*.18)
       tri(b,m1,tip,c0,c1,c1);tri(b,tip,m2,c0,c1,c0)
     }
   }
 }
 // Slanting dappled orchard frond shadows on the golden path (z=52.3..54.9) leaving glowing sunlit pools.
 const goldDapples=[
   [-10.4,54.55,-.72,.92],[-8.9,53.85,-.65,1.08],[-7.6,54.6,-.58,.86],[-6.1,53.45,-.68,1.12],
   [-4.4,54.35,-.62,.98],[-2.7,53.55,-.7,1.05],[-1.1,54.5,-.6,.9],[.8,53.65,-.66,1.08],
   [2.5,54.4,-.63,.94],[4.3,53.5,-.68,1.02],[6.2,54.35,-.61,.88],[8.1,53.7,-.66,.92],[10.1,54.25,-.62,.85]
 ]
 for(const [x,z,ang,sc] of goldDapples)dapple(x,z,12.121,ang,sc,'#cc7a2b','#e39638')
 // Deeper plum-rose frond & canopy shadows cast diagonally across the rose flanking deck (z=55.25..57.3).
 for(let x=-11.6;x<=11.6;x+=2.25)dapple(x,56.35+.35*sin(x),12.039,-.68,.95,'#874454','#a65a62')
 // Diagonal column cast shadows grounding every plum trunk onto the platform.
 for(const x of [-16,-10.5,-3.5,3.5,10.5,16]){
   const y=12.038
   quad([x-.28,y,55.55],[x+.28,y,55.55],[x+1.55,y,54.95],[x+.98,y,54.95],'#6a314a','#6a314a','#8d4a5a','#8d4a5a')
   quad([x+.98,12.121,55.02],[x+1.55,12.121,55.02],[x+2.45,12.121,53.85],[x+1.82,12.121,53.85],'#c47228','#c47228','#db8b33','#db8b33')
 }
 // Safety strip along the track edge with dark slate bed, copper tactile pips and glowing amber paver studs.
 tile(-14,14,57.58,57.66,12.044,12.044,'#4d2842','#6d3852')
 const doors=[-8.8,-5.2,-1.8,1.8,5.2,8.8]
 for(let i=0;i<139;i++){
   const x=-13.8+i*.2
   if(doors.some(u=>Math.abs(x-u)<.78))continue
   for(const z of [57.71,57.95]){
     const r=hoop(x,12.054,z,.034,.034,5)
     disc([x,12.072,z],r,'#d88356')
     tri(r[2],r[3],[x,12.074,z],'#ffd08a')
   }
   if(i%3===0){
     disc([x,12.055,57.83],hoop(x,12.055,57.83,.115,.085,8),'#b55d24')
     gem(x,12.066,57.83,.078,.019,.056,'#fff474')
   }
 }
 // Flush threshold ramps for the six open doorways.
 for(const x of doors){
   const y=z=>12.036+(z-55.57)*.067
   tile(x-.70,x+.70,55.57,58.5,y(55.57),y(58.5),'#be766c','#e89c78')
   for(const s of [-1,1]){
     tile(x+s*.65,x+s*.7,55.57,58.5,y(55.57)+.005,y(58.5)+.005,'#9d4958')
     tile(x+s*.66,x+s*.68,56.84,58.5,y(56.84)+.009,y(58.5)+.009,aqua)
     tri([x+s*.7,y(55.57),55.57],[x+s*.7,y(58.5),58.5],[x+s*.7,12,58.5],mul)
   }
   tile(x-.65,x+.65,57.65,58.5,y(57.65)+.004,y(58.5)+.004,ink,'#22506a')
   for(let j=-1;j<=1;j++)arrow(x+j*.39,y(57.81)+.012,57.81,.15,.36,'#ffb52e',true,.067)
   lamp(x,12.216,58.32,1.34,.014,.046,'#ffe278')
 }
}
