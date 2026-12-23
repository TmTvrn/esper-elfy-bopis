// Stacked pallets, the Quantum Cookies master case and the small fork robot in the receiving bay.
import {cos,sin} from '../../core/scene-context.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
import quantumCarton from '../../../assets/logos/quantum-carton.png?inline'
import * as T from 'three'
import {addScaled} from '../../core/points.mjs'
import {tau} from '../../core/math.mjs'

export function buildReceivingPallets({e,sun,quad,paper,ink,block,navy,tri,shade,both,ocean,aqua,steel,gold,bar,mix,badgeZ,drum,rose,glowDisc,tone,plum,badge,orange,mint,orb,cream,pipe,I1,sky,lime,G}){
 // ======================================================================================================
 // 2. RIGHT FOREGROUND STACKED PALLETS, QUANTUM COOKIES MASTER CASE & TINY YELLOW AUTONOMOUS PALLET/FORK-BOT
 // ======================================================================================================
 const cv=document.createElement('canvas');cv.width=512;cv.height=340
 const a2=cv.getContext('2d'),bg=a2.createLinearGradient(0,0,512,340)
 bg.addColorStop(0,'#141a5c');bg.addColorStop(.6,'#1c2060');bg.addColorStop(1,'#0e1240')
 a2.fillStyle=bg;a2.fillRect(0,0,512,340)
 function spot(u,v,r,c){a2.fillStyle=c;a2.beginPath();a2.arc(u,v,r,0,tau);a2.fill()}
 for(let i=0;i<46;i++)spot(e.rnd(i)*512,e.rnd(i+71)*340,1.2+(i%4)*1,i%5?sun:'#9cfaff')
 // C2-r3 Quantum Cookies: the approved navy carton art, its three clear windows backed here by painted cookies (turquoise, raspberry, tangerine).
 const QW=[[.52,.164,.299,.287,'#1fb0a0','#8ff0df'],[.258,.53,.289,.261,'#c4175f','#ff7aa8'],[.783,.53,.275,.253,'#f39a2b','#ffcf6a']],qs=340/347,qw=384*qs,qx=(512-qw)/2
 function qWindows(){
   for(const [fx,fy,fw,fh,c,l] of QW){
     const u=qx+fx*qw,v=fy*340,rx=fw*qw/2,ry=fh*340/2
     a2.fillStyle='#14184a';a2.beginPath();a2.ellipse(u,v,rx,ry,0,0,tau);a2.fill()
     a2.fillStyle=c;a2.beginPath();a2.ellipse(u,v,rx*.92,ry*.92,0,0,tau);a2.fill()
     a2.strokeStyle=l;a2.lineWidth=5;a2.beginPath()
     for(let j=0;j<70;j++){const r=j/70;a2.lineTo(u+rx*.8*r*cos(j*.32),v+ry*.8*r*sin(j*.32))}a2.stroke()
     for(let k=0;k<5;k++)spot(u+rx*.55*cos(k*1.3+fx*9),v+ry*.55*sin(k*1.3+fx*9),3.2,'#fff06a')
   }
 }
 qWindows()
 const qimg=new Image();qimg.onload=()=>{a2.drawImage(qimg,qx,0,qw,340);tex.needsUpdate=true;requestRedraw()};qimg.src=quantumCarton
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const packets=[],packetUV=[]
 function wrapper(x,y,z,w,h){
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
     packets.push(x,y+h*(v-.5),-z-w*(u-.5));packetUV.push(u,v)
   }
 }
 function ticket(x,y,z,w=.32,h=.23){
   quad([x,y-h/2,z-w/2],[x,y+h/2,z-w/2],[x,y+h/2,z+w/2],[x,y-h/2,z+w/2],paper)
   for(let j=0;j<14;j++){
     const u=z+w*(j-7)*.057,d=w*(j%3?.016:.042)
     quad([x+.003,y-.07*h,u],[x+.003,y+.34*h,u],[x+.003,y+.34*h,u+d],[x+.003,y-.07*h,u+d],ink)
   }
   for(let i=0;i<2;i++)block(x+.003,y-h*(.22+.12*i),z-.05*w,.005,h*.055,(.67-i*.22)*w,navy)
 }
 function ticketZ(x,y,z,w=.34,h=.24,dir=-1){
   quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],paper)
   for(let j=0;j<13;j++){
     const u=x+w*(j-6.5)*.06,d=w*(j%3?.018:.04)
     quad([u,y-.06*h,z+dir*.003],[u+d,y-.06*h,z+dir*.003],[u+d,y+.34*h,z+dir*.003],[u,y+.34*h,z+dir*.003],ink)
   }
   for(let i=0;i<2;i++)block(x-.04*w,y-h*(.22+.12*i),z+dir*.004,(.65-i*.22)*w,h*.055,.005,navy)
 }
 // Three framed handling pictograms (up-arrows, fragile chalice, umbrella) on carton front (+x).
 function pictograms(x,y,z){
   for(let idx=0;idx<3;idx++){
     const cz=z+idx*.155
     block(x,y,cz,.008,.16,.132,ink)
     block(x+.003,y,cz,.008,.138,.11,'#e2a366')
     if(idx===0){
       for(const s of [-.024,.024]){
         block(x+.007,y-.012,cz+s,.008,.07,.014,ink)
         tri([x+.012,y+.052,cz+s],[x+.012,y+.014,cz+s-.022],[x+.012,y+.014,cz+s+.022],ink)
       }
       block(x+.007,y-.052,cz,.008,.012,.082,ink)
     }else if(idx===1){
       block(x+.007,y+.026,cz,.008,.044,.054,ink)
       block(x+.007,y-.018,cz,.008,.046,.014,ink)
       block(x+.007,y-.048,cz,.008,.012,.058,ink)
     }else{
       tri([x+.012,y+.052,cz],[x+.012,y+.006,cz-.046],[x+.012,y+.006,cz+.046],ink)
       block(x+.007,y-.02,cz,.008,.052,.014,ink)
       block(x+.007,y-.046,cz+.012,.008,.012,.026,ink)
     }
   }
 }
 function shipment(x,z,y,type,strap){
   const top=y+1.395
   if(y<1)shade(x,z,.99,.79,y+.006)
   // Full depth slatted timber pallet leaving two clean fork-entry channels.
   for(const k of [-1,0,1])block(x,y+.058,z+k*.43,1.17,.116,.11,'#633143','#cd7b40')
   for(let i=-2;i<=2;i++){
     block(x+.236*i,y+.137,z,.22,.042,1,'#9d5734','#ffbe68')
     for(const sz of [-.42,.42])block(x+.236*i,y+.159,z+sz,.024,.006,.024,ink)
   }
   if(type==='frost'){
     block(x,y+.562,z,1.14,.812,.95,'#14386d','#11b8bc',.071)
     block(x,y+.97,z,1.17,.153,.98,'#7ed4e2','#f3ffff',.084)
     for(const s of both){
       block(x,y+.55,z+s*.382,1.174,.76,.056,ocean,aqua)
       block(x,y+.881,z+s*.306,1.215,.186,.084,navy,steel)
       block(x+.614,y+.873,z+s*.306,.038,.075,.064,gold,sun)
       for(const t of both)block(x+t*.54,y+.56,z+s*.45,.12,.82,.12,navy,steel,.03)
     }
     for(let i=0;i<6;i++){
       const t=i*tau/6,p=[x+.585,y+.562,z],q=addScaled(p,[0,.24*sin(t),.24*cos(t)])
       bar(p,q,.018,paper)
       for(const s of both)bar(mix(p,q,.63),addScaled(q,[0,.064*cos(t)*s,-.064*sin(t)*s]),.012,paper)
     }
     badgeZ(x,y+.56,z-.48,.11,-1)
     for(const a of [-1,0,1])for(const b of both){
       drum(x+a*.31,y+1.178,z+b*.182,.148,.265,a===1?gold:'#ff8833',1,6)
       drum(x+a*.31,y+1.33,z+b*.182,.094,.076,rose,1,6)
     }
     glowDisc(x+.52,y+1.22,z,.46,.22,0,sun,.2)
     for(const s of both){
       block(x,y+1.194,z+s*.35,1.036,.05,.048,gold,sun)
       block(x+s*.489,y+1.194,z,.052,.05,.74,gold,sun)
       for(const t of both)block(x+s*.49,y+1.22,z+t*.35,.048,.355,.048,sun)
     }
     return
   }
   const cookie=type==='cookies',split=y+(cookie?.928:.756)
   block(x,(y+.158+split)/2,z,1.14,split-y-.158,.939,'#b46b44','#ffbd72',.028)
   block(x,split,z,1.185,.084,.982,strap,tone(strap,1.58))
   for(const s of both)for(const t of both)block(x+s*.556,split,z+t*.442,.11,.134,.136,'#db6c1a',sun,.028)
   if(cookie){
     block(x,split+.335,z,1.11,.59,.934,'#5f156f','#b72ac2')
     block(x,split+.61,z,1.04,.06,.86,ink,'#2b0d42') // dark carton interior recess around foil packets
     wrapper(x+.562,split+.335,z,.918,.583)
     for(const s of both){
       block(x,split+.321,z+s*.472,1.13,.559,.022,'#d88448','#ffc375')
       bar([x,split+.6,z+s*.467],[x,split+.842,z+s*.582],.013,'#ffba76',.535)
       bar([x+s*.553,split+.61,z],[x+s*.632,split+.712,z],.014,'#ea965c',.468)
     }
     ticketZ(x+.18,split+.34,z-.486,.42,.26,-1)
     badgeZ(x+.04,y+.66,z-.475,.105,-1)
     for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
       const u=x+.351-j*.339,v=split+.675+j*.05,w=z+k*.286
       block(u,v,w,.144,.23,.258,plum,'#ef5cf4',.026)
       wrapper(u+.075,v,w,.244,.204)
       block(u,v+.132,w,.058,.038,.256,rose,'#ff9efe')
     }
     badge(x+.58,y+.725,z+.075,.1)
     ticket(x+.58,y+.56,z-.238,.256,.278)
     pictograms(x+.574,y+.345,z+.06)
     // Cute tiny yellow autonomous pallet/fork-bot rolling cleanly beside the pallet margin!
     const m=x+.383,n=z-.789
     shade(m,n,.48,.4)
     // Four chunky violet-indigo wheels with bright silver rims & axle caps + compact fenders.
     for(const u of both)for(const v of both){
       drum(m+.145*u,y+.103,n+.135*v,.103,.104,ink,0,8)
       drum(m+.21*u,y+.103,n+.135*v,.064,.034,steel,0,8)
       drum(m+.228*u,y+.103,n+.135*v,.028,.018,sun,0,6)
       block(m+.145*u,y+.21,n+.135*v,.11,.035,.18,navy,plum)
     }
     // Twin compact steel pallet fork-tines tucked along the lower front chassis facing the skid.
     block(m,y+.13,n+.19,.34,.06,.06,navy,steel)
     for(const u of [-.105,.105])block(m+u,y+.056,n+.28,.046,.024,.28,steel,paper)
     // Sunny yellow chamfered body with glowing cyan charge bar, winged badge & corner rivets.
     block(m,y+.286,n,.405,.218,.355,orange,gold,.052)
     block(m+.205,y+.22,n,.022,.034,.22,aqua,mint)
     badge(m+.212,y+.292,n,.072)
     badgeZ(m,y+.292,n-.184,.064,-1)
     // Swivel neck & chunky beveled screen head with glowing cream eyes, mint smile & beacon antenna.
     drum(m,y+.418,n,.1,.092,navy)
     block(m,y+.515,n+.058,.29,.182,.31,orange,sun,.042)
     block(m+.138,y+.52,n+.058,.052,.14,.276,navy,ink,.025)
     for(const k of both){
       const ex=m+.172,ey=y+.54,ez=n+.058+.076*k
       orb(ex,ey,ez,.016,.029,.025,cream,'#ffffff',6)
       glowDisc(ex+.008,ey,ez,.05,.05,0,'#fff8c0',.45)
     }
     pipe([[m+.174,y+.506,n+.012],[m+.174,y+.486,n+.058],[m+.174,y+.506,n+.104]],.011,mint)
     drum(m,y+.525,n-.128,.021,.3,ink)
     orb(m,y+.695,n-.128,.056,.068,.056,gold,'#ffffff',7)
     glowDisc(m+.01,y+.695,n-.128,.14,.14,0,sun,.48)
     // Two-segment articulated navy/steel arm with round elbow & gripper pressing curled barcode ticket.
     const sh=[m+.115,y+.362,n+.13],el=[m+.275,y+.402,n+.275],wr=[x+.642,y+.528,z-.268]
     bar(sh,el,.034,navy);drum(...el,.048,.055,gold,0,6);bar(el,wr,.03,steel)
     block(x+.626,y+.534,z-.263,.086,.09,.152,plum,steel,.018)
     bar([x+.582,y+.429,z-.239],[x+.634,y+.358,z-.239],.008,paper,.12)
     return
   }
   const icy=type==='ice'||type==='cold',c=icy?'#5884ac':'#cf7244',hi=icy?'#e7ffff':'#ffcf86'
   block(x,(split+.042+top)/2,z,1.145,top-split-.042,.945,c,hi,.032)
   block(x,top-.052,z,1.158,.1,.964,icy?ocean:'#de9956',hi,.045)
   for(const s of both){
     block(x,(top+y+.158)/2,z+s*.315,1.188,top-y-.158,.062,icy?steel:orange,icy?paper:gold)
     block(x+.598,split+.136,z+s*.315,.042,.078,.088,navy,steel)
     block(x+s*.36,(top+y+.158)/2,z,.056,top-y-.158,.976,icy?aqua:rose,icy?mint:orange)
   }
   block(x,top-.0265,z,.145,.055,.976,strap)
   ticket(x+.584,top-.305,z)
   ticketZ(x-.14,top-.3,z-.48,.3,.2,-1)
   badge(x+.583,y+.472,z,.126)
   badgeZ(x+.18,y+.472,z-.478,.11,-1)
   for(let k=0;k<6;k++)block(x+.06*k-.28,top-.279,z-.48,.025,.164,.009,ink)
 }
 shipment(-49.9,73.6,I1,'cookies','#783fd1')
 shipment(-52.9,73.6,I1,'frost','#67dfff')
 shipment(-55.9,73.6,I1,'ice',gold)
 shipment(-55.9,76.6,I1,'tall',gold)
 shipment(-55.9,76.6,I1+1.395,'ice',gold)
 shipment(-52.9,76.6,I1,'cold','#74e4ff')
 shipment(-49.9,76.6,I1,'cargo','#7151e3')
 shipment(-63.7,76.95,I1,'cargo',gold)
 shipment(-62.2,76.95,I1,'ice','#69dcff')

 // Individual carton character: every load gets its own colour code, hand-holes, stencils and stickers (all inside the pallet footprint).
 const stick=[mint,rose,sky,lime,orange,sun,aqua,'#c9a2ff']
 const loads=[[-52.9,73.6,I1,'frost'],[-55.9,73.6,I1,'ice'],[-55.9,76.6,I1,'tall'],[-55.9,76.6,I1+1.395,'ice'],[-52.9,76.6,I1,'cold'],[-49.9,76.6,I1,'cargo'],[-63.7,76.95,I1,'cargo'],[-62.2,76.95,I1,'ice']]
 loads.forEach(([x,z,y,type],i)=>{
   const c=stick[i%stick.length],c2=stick[(i*3+2)%stick.length]
   if(type==='frost'){
     for(const t of both)block(x+.6,y+.56,z+t*.2,.02,.1,.12,c2,tone(c2,1.3),.02)      // latch tags
     block(x+.6,y+.38,z,.02,.07,.7,ink,navy)                                           // stencilled temperature rail
     for(let k=0;k<5;k++)block(x+.612,y+.38,z-.26+k*.13,.008,.05,.05,k%2?sun:mint)
     return
   }
   const top=y+1.395,mid=y+(type==='tall'?.62:.7)
   // hand-holes with a lip on the north/south faces, and a hazard-coloured edge guard
   for(const s of both)for(const q of [-.2,.2]){
     block(x+q,mid+.22,z+s*.486,.2,.07,.012,ink,navy,.02)
     block(x+q,mid+.185,z+s*.49,.22,.014,.012,tone(c,.9),c)
   }
   // stencil arrow and tape cross on the east face, a coloured corner sticker and a stamp
   const sx=x+.592
   tri([sx,mid-.05,z-.3],[sx,mid-.22,z-.36],[sx,mid-.22,z-.24],c2)
   block(sx,mid-.3,z-.3,.01,.1,.045,c2)
   for(const t of [-1,1])bar([sx,mid+.34,z+.12*t+.05],[sx,mid+.12,z+.12*t+.05+t*.0],.018,tone(paper,.95),.003)
   drum(sx+.004,mid+.34,z+.34,.09,.012,c,0,6);drum(sx+.012,mid+.34,z+.34,.052,.012,ink,0,6)
   drum(sx+.02,mid+.34,z+.34,.026,.008,c2,0,6)
   if(i%2)for(let k=0;k<4;k++)block(sx+.003,mid-.46+k*.06,z+.28,.008,.032,.22-.03*k,k%2?c:ink)  // hazard ladder
   // top flap: a coloured label and a handling arrow strip
   block(x-.2,top+.006,z+(i%2?.22:-.22),.28,.014,.2,c,tone(c,1.25),.01)
   for(let k=0;k<3;k++)block(x-.2,top+.016,z+(i%2?.22:-.22)-.06+k*.06,.2,.006,.025,ink)
   if(type==='cargo'&&i===5){                                                          // one stamped-open flap with a loose foil pack
     block(x+.45,top+.16,z-.2,.34,.012,.4,'#c98a56',paper,.01)
     block(x+.2,top+.05,z+.3,.2,.035,.16,'#5f156f',tone('#5f156f',1.6),.01)
   }
 })
 const labels=new T.BufferGeometry()
 labels.setAttribute('position',new T.Float32BufferAttribute(packets,3))
 labels.setAttribute('uv',new T.Float32BufferAttribute(packetUV,2))
 const print=new T.Mesh(labels,new T.MeshBasicMaterial({map:tex}))
 print.name='Quantum Cookies · master case and packets'
 G.add(print)
 return {ticket}
}
