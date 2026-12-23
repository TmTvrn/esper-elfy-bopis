// Freight Basin: buoys, the pod skiffs and their pilots.
import {WY,put,CREAM,beam,CORAL,AMB,MINT,SUN,fire,polar,BLUE,GOLD,turn,INK,BRONZE,PLUM,mesh,TIM,tint,box,jewel,TEAL,band,sculptTube} from './freight-basin-kit.mjs'
import {tau,cos,sin} from '../core/scene-context.mjs'
import * as T from 'three'
import {wake} from './freight-basin-water.mjs'
import {cleat} from './freight-basin-fittings.mjs'

// ---------------------------------------------------------------- buoys, skiffs, office
export function buoy(x,z,col,y=WY){
 put('round',x,y+.1,z,.72,.55,.72,col)
 put('band',x,y+.15,z,.76,.76,1.3,CREAM,Math.PI/2)
 beam([x,y+.4,z],[x,y+2.1,z],.06,'#3b3358');put('seed',x,y+2.28,z,.22,.28,.22,col===CORAL?AMB:MINT,0,0,0,true)
 put('dome',x,y+2.45,z,.34,.16,.34,col)
 beam([x,y-.2,z],[x,y-1.3,z],.025,'#2b3550')
 put('band',x,y+.01,z,1.4,1.4,.5,'#f4fff9',Math.PI/2)
}
// Three drops flanked by short swept wings, in the local plane of the fitting.
export function badge(at,u,h,v,s,colour=SUN){
 const p=(a,b)=>at(u,h+b*s,v+a*s)
 for(const i of [-1,1]){
   fire([p(i*.15,.21),p(i,.35),p(i*.78,.09),p(i*.26,.04)],colour)
   fire([p(i*.24,0),p(i*.69,.01),p(i*.46,-.17),p(i*.18,-.13)],colour)
 }
 for(const [x,y] of [[0,.11],[-.13,-.29],[.13,-.29]])fire([p(x,y+.21),p(x+.105,y),p(x,y-.17),p(x-.11,y)],colour)
}
export function pilot(x,z){
 const y=.24
 // Quib's six stubby arms/legs, riveted brass dome collar, ballast bottles & lavender diamond head.
 for(let i=0;i<6;i++){
   const a=i*tau/6
   const reach=i===0||i===5?.52:.47, lift=i===0||i===5?.11:.045
   const next=polar(x,y+lift,z,a,reach)
   beam(polar(x,y+.2,z,a,.2),next,.072,'#e396ee')
   put('round',...next,.068,.062,.068,'#f2b5fa')
 }
 for(const v of [-.15,.15]){
   put('stone',x-.35,y+.34,z+v,.13,.24,.12,BLUE)
   put('post',x-.35,y+.54,z+v,.055,.07,.055,GOLD)
 }
 turn(x,y,z,[[.09,0,INK],[.13,.43,BRONZE],[.22,.48,GOLD],[.28,.41,SUN],[.29,0,BRONZE]],12)
 for(let i=0;i<8;i++){
   const a=i*tau/8
   put('round',...polar(x,y+.245,z,a,.455),.032,.032,.032,SUN)
 }
 put('post',x,y+.35,z,.068,.2,.068,PLUM)
 turn(x,y,z,[[.36,0,PLUM],[.45,.19,'#9e63d4'],[.7,.32,'#cf84e3'],[.92,.28,'#ef9ef8'],[1.19,.11,'#ffc6fc'],[1.23,0,'#ffe5fb']],10)
 for(const s of [-1,1]){
   put('stone',x-.04,y+1.12,z+s*.17,.098,.108,.088,'#e29cff')
   const a=.16+s*.74
   put('round',...polar(x,y+.734,z,a,.304),.084,.118,.096,'#110c26',0,a)
   put('stone',...polar(x,y+.782,z,a,.38),.038,.044,.04,'#ffffff',0,0,0,true)
   put('stone',...polar(x,y+.695,z,a+.08*s,.37),.019,.02,.019,'#d4f7ff',0,0,0,true)
   put('stone',...polar(x,y+.61,z,a+.12*s,.31),.042,.024,.03,'#ff9ac2')
 }
 const glass=new T.MeshBasicMaterial({color:'#a4e2ff',transparent:true,opacity:.18,depthWrite:false})
 const r=.67,cy=y+.78
 mesh(new T.SphereGeometry(r,18,11,0,tau,0,2.49),glass,x,cy,z)
 // Crisp curved specular highlights along the glossy bubble helmet, clear of Quib's eyes.
 for(const [a,b,w,t] of [[-1.54,-.56,.065,.74],[-1.2,-.71,.032,.88],[.54,1.45,.028,1.38],[-1.68,-1.52,.19,1.83]]){
   const f=(az,el)=>polar(x,cy+(r+.006)*cos(el),z,az,(r+.006)*sin(el))
   for(let i=0;i<6;i++){
     const lo=a+(b-a)*i/6,hi=a+(b-a)*(i+1)/6
     fire([f(lo,t-w),f(hi,t-w),f(hi,t+w),f(lo,t+w)],i<3?'#ffffff':'#b8f0ff')
   }
 }
}
export function skiff(x,z,rot,col=MINT){
 const c=cos(rot),s=sin(rot),quib=col==='#9a8bd0'
 const at=(u,h,v=0)=>[x+c*u-s*v,WY+h,z+s*u+c*v]
 // Raked transom, planing chine with aqua water-bounce, turned-up stem, ivory fender & planked timber deck.
 const hull=[[-1.98,.19,.23],[-1.63,.63,.13],[-.95,.83,.06],[.8,.79,.025],[1.55,.54,.105],[2.1,0,.26]]
 const course=[[-.35,.51,'#1e4268'],[.08,.97,quib?'#583d96':BLUE],[.49,1,quib?'#9474d1':col],[.535,1.06,GOLD],[.68,1.03,'#fff6d8'],[.71,.82,'#fffbe6'],[.64,.79,TIM[0]]]
 for(let i=1;i<hull.length;i++){
   const pt=(k,j,dir)=>{const [u,w,h]=hull[k],[v,f]=course[j];return at(u,v+h,dir*f*w)}
   for(let j=1;j<course.length;j++)for(const dir of [-1,1]){
     const a=course[j-1][2],b=course[j][2]
     tint([pt(i-1,j-1,dir),pt(i,j-1,dir),pt(i,j,dir),pt(i-1,j,dir)],[a,a,b,b])
   }
   const deck=[pt(i-1,6,-1),pt(i,6,-1),pt(i-1,6,1)]
   if(i<hull.length-1)deck.splice(2,0,pt(i,6,1))
   tint(deck,i%2?TIM[2]:TIM[1])
   if(i===1)for(let j=1;j<course.length;j++)tint([pt(0,j-1,-1),pt(0,j-1,1),pt(0,j,1),pt(0,j,-1)],course[j][2])
 }
 for(const u of [-.95,-.44,.04,.52])box(...at(u,.723),.45,.05,1.17,TIM[2],0,rot)
 for(const u of [-1.14,.73])box(...at(u,.791),.22,.09,1.14,TIM[3],0,rot)
 wake(x,z,2.19,.89,rot,quib)
 const mast=quib?1.39:.84
 beam(at(mast,.67),at(mast,2.54),.038,BRONZE)
 turn(...at(mast,.74),[[0,.10,INK],[.05,.09,GOLD],[.09,.055,BRONZE]],7)
 // Two-panel fluttering triangular pennant with crisp cream winged-droplet emblem.
 const fColA=quib?'#ef3545':PLUM, fColB=quib?'#c42138':'#3d2458'
 const flag=(u,h)=>at(u,h,.045*sin((mast-u)*4.2))
 tint([flag(mast,2.42),flag(mast-.52,2.24),flag(mast-.52,1.92),flag(mast,1.76)],[fColA,fColB,fColB,fColA])
 tint([flag(mast-.52,2.24),flag(mast-1.08,2.08),flag(mast-.52,1.92)],[fColB,fColA,fColB])
 const flagPlane=(d,h,u)=>at(u,h,.045*sin((mast-u)*4.2)+d)
 badge(flagPlane,-.034,2.085,mast-.34,.235,CREAM)
 badge(flagPlane,.034,2.085,mast-.34,.235,CREAM)
 jewel(...at(mast,2.60),.108,.135,GOLD)
 beam(at(1.65,.64),at(1.9,1.02),.048,BRONZE)
 jewel(...at(1.9,1.08),.118,.13,SUN)
 if(quib){
   const [px,,pz]=at(-.51,0)
   pilot(px,pz)
   // Miniature brass helm wheel & compass binnacle right in front of Quib.
   beam(at(.02,.74,0),at(-.08,1.12,0),.042,BRONZE)
   turn(...at(-.08,1.10,0),[[0,.10,BRONZE],[.04,.12,GOLD],[.08,.07,TEAL]],8)
   band(...at(-.14,1.14,0),.18,.024,GOLD,true,rot+Math.PI/2)
   // Chunky brass-and-plum bow capstan with wound golden mooring rope turns.
   turn(...at(.68,.8,-.2),[[0,.195,INK],[.09,.215,GOLD],[.12,.165,PLUM],[.35,.165,INK],[.39,.225,GOLD],[.43,0,SUN]],9)
   for(let w=0;w<3;w++){
     const cp=[]
     for(let j=0;j<=10;j++){const a=j*tau/10;cp.push(at(.68+.185*cos(a),.94+w*.055,-.2+.185*sin(a)))}
     sculptTube(cp,.024,'#ffcf59',4,true)
   }
   // Fore & aft brass horn cleats on the gunwale.
   cleat(...at(1.18,.72,-.50),rot);cleat(...at(-1.12,.72,.56),rot)
   // Stern teal stowage crate, stowed luminous aqua float & brass stern lantern.
   box(...at(-1.48,.935),.46,.29,.53,TEAL,0,rot)
   box(...at(-1.48,.945),.13,.31,.55,GOLD,0,rot)
   put('round',...at(-1.42,.88,-.42),.16,.15,.16,MINT)
   band(...at(-1.42,.88,-.42),.17,.022,CORAL,true,rot)
   beam(at(.17,.73,.07),at(.11,1.17,.06),.045,BRONZE)
   put('round',...at(.11,1.2,.06),.09,.09,.09,CORAL)
   const side=(d,h,u)=>at(u,h,-d)
   badge(side,.848,.354,-.08,.305)
   // Braided golden mooring line arcing smoothly from Quib's bow cleat to the quay bollard at 84.5 (0 extra draw calls).
   sculptTube([at(1.2,.82,-.52),[-117.1,-.30,84.6],[-115.45,-.16,84.55],[-114.32,.34,84.5]],.040,(t,k,ny)=>((Math.floor(t*22)+k)%2)?(ny>0?'#ffdd78':'#be742c'):(ny>0?'#ffb842':'#9a5820'),5,true)
 }else{
   box(...at(-.41,.95),.73,.4,.89,PLUM,0,rot)
   box(...at(-.41,1.18),.76,.13,.94,GOLD,0,rot)
   for(const t of [-.42,-.23,-.04,.15])box(...at(t,1.27),.07,.06,.72,INK,0,rot)
 }
}
