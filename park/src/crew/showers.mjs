// Step-free showers and washrooms beside the lockers, and the ready walk from the lockers to the floor.
import {AQUA2,AQUAD,PI,WHITE,STEEL,INK,SUN,TEAL2,IVORY,RED,AQUA,CORAL,GREEN,INDIGO,PLUM2,mixc,AMBER,BRASS,PLUM,GOLD,PLUMD,ROSE} from './room-kit.mjs'
import {ctx,sin} from '../core/scene-context.mjs'
import {plant} from '../core/planting.mjs'

export function buildShowers({Y,rect,bx,sign,cyl,beam,put,dot,box,discZ,mirrorX}){
 // ---- Showers and washrooms inside the Showers suite (x -50..-42.2, z 20..30), step-free, one roll-in stall
 {
  const W=3.0, WH=Y+2.77
  rect([-50,20],[-42.2,30],Y,AQUA2,.012)
  rect([-49.95,27.4],[-42.3,30],Y+.012,'#5db9c9',.006)
  // perimeter, the west side open for the door
  bx(-50,-42.2,Y,WH,29.98,30.1,AQUA2);bx(-50,-42.2,Y,Y+.18,30.1,30.14,AQUAD)
  bx(-42.3,-42.18,Y,WH,20,30,AQUA2)
  bx(-50,-42.2,Y,WH,20,20.12,AQUA2)
  bx(-50.1,-49.97,Y,WH,20,22.6,AQUA2);bx(-50.1,-49.97,Y,WH,27.4,30,AQUA2)
  bx(-50.1,-49.97,Y+2.2,WH,22.6,27.4,AQUAD)
  bx(-50.12,-49.95,Y+2.17,Y+2.2,22.6,27.4,'#ffe2a8',true)
  sign('Showers and WC',-50.14,Y+2.5,25,2.7,.5,AQUAD,-PI/2,WHITE)
  // shower stalls along the north wall; stall A is the roll-in
  const stalls=[[-49.9,-47.7,'A'],[-47.6,-45.95,'S'],[-45.85,-44.2,'S'],[-44.1,-42.45,'S']]
  for(const [i,[x0,x1,t]] of stalls.entries()){
     bx(x1+.05-.04,x1+.05+.04,Y,Y+2.1,27.4,29.98,AQUAD)
     const xc=(x0+x1)/2
     cyl(xc+.35,Y+1.6,Y+2.1,29.82,.025,STEEL);beam([xc+.35,Y+2.05,29.82],[xc+.35,Y+2.1,29.5],.025,STEEL)
     put('post',xc+.35,Y+2.05,29.45,.14,.03,.14,STEEL)
     bx(xc-.12,xc+.12,Y+.002,Y+.02,29.45,29.7,INK)
     dot(xc-.4,Y+1.1,29.95,.04,SUN);dot(xc-.7,Y+1.1,29.95,.04,TEAL2)
     if(t==='S'){
        // curtain closed, half drawn, open and gathered
        const cw=[x1-x0-.1,(x1-x0)*.5,.3][Math.min(i-1,2)]
        const cxp=i===1?xc:i===2?x0+.05+cw/2:x1-.2
        if(i===1||!ctx.P.streets)bx(cxp-cw/2,cxp+cw/2,Y+.28,Y+2.05,27.5,27.54,[ '#ff9a73','#7bd2e8','#ffd35a'][i-1])
        bx(x0,x1,Y+2.05,Y+2.1,27.48,27.56,AQUAD)
        for(let k=0;k<5;k++)bx(x0+.1+k*(x1-x0-.2)/4,x0+.14+k*(x1-x0-.2)/4,Y+2.0,Y+2.06,27.5,27.53,STEEL)
     }
  }
  // roll-in stall A: flush floor, fold-down seat, L grab rails, lowered handset, wheel badge, lit pull cord
  bx(-49.9,-49.4,Y+.46,Y+.52,28.15,29.35,WHITE);for(const z of [28.3,29.2])bx(-49.88,-49.82,Y+.2,Y+.46,z-.02,z+.02,STEEL)
  beam([-49.3,Y+.85,29.9],[-48.0,Y+.85,29.9],.025,STEEL);beam([-48.05,Y+.85,29.9],[-48.05,Y+1.5,29.9],.025,STEEL)
  beam([-49.85,Y+.85,28.1],[-49.85,Y+.85,29.4],.025,STEEL)
  beam([-48.9,Y+.9,29.9],[-48.9,Y+1.8,29.9],.018,STEEL);box(-48.9,Y+1.2,29.84,.06,.15,.07,INK)
  // Privacy curtain half drawn on its rail: pleated panel from the seat side, 1.15 m clear to roll in, rings and a weighted leading edge.
  bx(-49.9,-47.7,Y+2.05,Y+2.1,27.44,27.52,AQUAD)
  if(!ctx.P.streets)for(let k=0;k<7;k++){const xa=-49.88+k*.14; // now woven cloth, park/skin-crew.mjs
   bx(xa,xa+.13,Y+.18,Y+2.05,27.46+(k%2)*.04,27.5+(k%2)*.04,k%2?'#f3dba0':IVORY)}
  if(!ctx.P.streets)bx(-48.9,-48.86,Y+.18,Y+2.05,27.45,27.55,AQUAD)
  for(let k=0;k<7;k++)bx(-49.86+k*.14,-49.82+k*.14,Y+2.0,Y+2.06,27.5,27.53,STEEL)
  // pull cord at the seat's front corner, hanging to 0.12 m with a red ring
  beam([-49.3,Y+2.05,28.0],[-49.3,Y+.14,28.0],.008,RED);discZ(-49.3,Y+.14,28.0,.05,.015,RED,true);dot(-49.3,Y+1.0,28.0,.035,RED,true)
  discZ(-48.8,Y+2.3,27.4,.22,.03,'#2f6fe0',true);discZ(-48.8,Y+2.3,27.38,.16,.03,WHITE,true);discZ(-48.8,Y+2.3,27.36,.1,.03,'#2f6fe0',true);dot(-48.8,Y+2.3,27.33,.03,WHITE,true)
  // dry-off bench
  bx(-47.4,-44.2,Y+.43,Y+.5,24.9,25.4,AQUA);for(const x of [-47.3,-44.3])bx(x-.03,x+.03,Y,Y+.43,24.95,25.35,AQUAD)
  // accessible WC (wide, lit pull cord, drop-down rail, door leaf swung open)
  bx(-47.55,-47.47,Y,Y+2.1,20.12,22.4,AQUAD);bx(-49.95,-48.95,Y,Y+2.1,22.35,22.43,AQUAD);bx(-48.0,-47.5,Y,Y+2.1,22.35,22.43,AQUAD)
  box(-48.0+.0,Y+1.0,23.0,.04,2.0,.95,CORAL,0,-.9,0)
  put('round',-48.6,Y+.24,20.8,.22,.2,.34,IVORY);bx(-48.9,-48.3,Y+.35,Y+1.0,20.14,20.34,IVORY);bx(-48.8,-48.4,Y+.3,Y+.34,20.4,21,IVORY)
  beam([-49.8,Y+.78,20.2],[-49.8,Y+.78,21.6],.025,STEEL);beam([-49.0,Y+.75,20.7],[-49.0,Y+.75,21.5],.025,STEEL);beam([-48.0,Y+.75,20.2],[-48.0,Y+.75,21.6],.025,STEEL)
  beam([-47.7,Y+2.7,21.6],[-47.7,Y+.25,21.6],.008,RED);dot(-47.7,Y+.22,21.6,.04,RED,true)
  put('round',-49.6,Y+.78,22.1,.17,.08,.14,IVORY);cyl(-49.6,Y,Y+.7,22.1,.04,STEEL)
  discZ(-48.45,Y+2.2,22.46,.2,.03,'#2f6fe0',true);discZ(-48.45,Y+2.2,22.48,.15,.03,WHITE,true);dot(-48.45,Y+2.2,22.52,.04,'#2f6fe0',true)
  // three standard cubicles
  for(let i=0;i<3;i++){
     const x0=-47.4+i*.95, x1=x0+.95
     bx(x1-.04,x1+.04,Y,Y+2.1,20.12,22.1,AQUAD)
     bx(x0+.06,x1-.06,Y+.15,Y+2.0,22.06,22.12,[CORAL,'#7bd2e8',CORAL][i])
     dot(x0+.2,Y+1.55,22.14,.035,i===1?RED:GREEN,true)
     put('round',(x0+x1)/2,Y+.24,20.75,.2,.2,.3,IVORY);bx((x0+x1)/2-.2,(x0+x1)/2+.2,Y+.4,Y+.95,20.14,20.3,IVORY)
  }
  bx(-44.4,-44.32,Y,Y+2.1,20.12,22.1,AQUAD)
  // basin run on the east wall with three bowls, the middle at wheelchair height with knee space
  for(const [z,acc] of [[23.1,false],[24.55,true],[26.0,false]]){
     if(!acc){bx(-43.4,-42.4,Y,Y+.85,z-.5,z+.5,AQUA);bx(-43.42,-42.38,Y+.85,Y+.9,z-.52,z+.52,WHITE)}
     else{bx(-43.4,-42.4,Y+.74,Y+.8,z-.5,z+.5,WHITE);for(const s of [-1,1])bx(-43.0,-42.4,Y,Y+.74,z+s*.5-.03,z+s*.5+.03,AQUA)}
     const yy=acc?Y+.8:Y+.9
     put('round',-42.95,yy+.03,z,.22,.07,.2,IVORY);beam([-42.5,yy,z],[-42.5,yy+.3,z],.018,STEEL);beam([-42.5,yy+.3,z],[-42.78,yy+.3,z],.018,STEEL)
     bx(-42.5,-42.4,yy+.12,yy+.22,z-.1,z+.1,WHITE)
  }
  for(const z of [23.1,24.55,26.0])mirrorX(z-.55,z+.55,Y+(z===24.55?1.05:1.2),Y+2.5,-42.3,-1)
 }
}

export function buildReadyWalk({group,rect,Y,bx,chevron,mirror,sign,put,dot,beam}){
 // =====================================================================================================
 // THE READY WALK: lockers to the floor. A gradient ribbon (teal to gold) on the cross aisle, the dressing-room
 // mirror ("ready to go on stage") on the suite wall, then the stage-door threshold into the park (§2, §14).
 // =====================================================================================================
 group('crewfit1')
 {
  // destination stripes from the lift door: indigo to show control, plum to wardrobe
  rect([-61.3,30.25],[-55.8,30.33],Y,INDIGO,.016);rect([-55.88,30.25],[-55.78,31.4],Y,INDIGO,.016)
  rect([-61.3,30.39],[-49.6,30.49],Y,PLUM2,.016);rect([-49.66,30.39],[-49.56,33.2],Y,PLUM2,.016)
  // the ribbon itself
  for(let i=0;i<25;i++){
     const t=i/24, c=t<.5?mixc('#2fb59f',AMBER,t*2):mixc(AMBER,'#fff1c4',(t-.5)*2)
     bx(-61.2+i*.8,-61.2+i*.8+.78,Y,Y+.012,30.6,30.9,c,i>16)
  }
  rect([-41.45,30.6],[-41.15,33.65],Y,'#fff1c4',.012,true)
  rect([-41.45,33.35],[-39.6,33.65],Y,'#ffe2a8',.012,true)
  for(let i=0;i<8;i++)chevron(-60+i*2.6,Y+.013,30.75,.5,.28,mixc('#1b8f86',AMBER,i/8),1)
  chevron(-41.3,Y+.013,31.6,.5,.26,'#fff1c4',1)
  // the mirror: three panels, brass mullions, bulbs on the top edge, a floor marker to stand on
  mirror(-49.4,-43.0,Y+.35,Y+2.25,30.12,1,true)
  for(const x of [-47.27,-45.13])bx(x-.04,x+.04,Y+.3,Y+2.3,30.12,30.2,BRASS)
  sign('Ready to go on stage',-46.2,Y+2.68,30.2,4.6,.34,PLUM,PI,GOLD)
  put('post',-46.2,Y+.012,31.2,.72,.02,.72,BRASS);put('post',-46.2,Y+.02,31.2,.6,.02,.6,'#fff1c4',0,0,0,true)
  put('post',-46.2,Y+.026,31.2,.45,.02,.45,BRASS)
  // wardrobe-colour runner to the doorway
  rect([-43.6,31.4],[-40.6,35.6],Y,PLUMD,.008)
  // stage door: plum jambs, brass edge, lintel, crest, curtains tied back, swags, sill that lights
  for(const [z0,z1] of [[30.85,31.4],[35.6,36.15]]){
     bx(-40.6,-39.7,Y,Y+3.3,z0,z1,PLUM);bx(-40.64,-40.6,Y,Y+3.3,z0,z1,BRASS)
  }
  bx(-40.6,-39.7,Y+3.3,Y+3.85,30.85,36.15,PLUM2);bx(-40.64,-40.6,Y+3.3,Y+3.85,30.85,36.15,BRASS)
  bx(-40.5,-39.8,Y+3.27,Y+3.3,31.4,35.6,'#ffe2a8',true)
  put('half',-40.15,Y+3.85,33.5,5.0,.9,.5,PLUM2,0,PI/2,0);put('half',-40.15,Y+3.85,33.5,3.8,.62,.56,GOLD,0,PI/2,0)
  for(let i=0;i<7;i++)dot(-40.64,Y+4.0+.28*sin(PI*i/6),32.2+i*.52,.07,'#ffe9b4',true)
  sign('Showtime',-40.66,Y+3.57,33.5,3.2,.44,PLUM,-PI/2,GOLD)
  for(const [z,s] of [[31.68,1],[35.32,-1]]){
     put('flute',-40.28,Y+1.65,z,.32,3.3,.26,PLUM)
     put('flute',-40.3,Y+2.6,z+s*.12,.2,1.5,.18,PLUM2)
     put('band',-40.28,Y+1.3,z,.3,.3,.3,GOLD,PI/2,0,0)
     put('seed',-40.28,Y+1.0,z+s*.16,.07,.14,.07,GOLD,0,0,0,true)
  }
  for(let i=0;i<5;i++)put('half',-40.68,Y+3.3,32.0+i*.78,.76,.3,.1,i%2?ROSE:GOLD,0,PI/2,PI)
  bx(-40.5,-39.8,Y,Y+.02,31.4,35.6,'#ffd27a',true)
  for(const z of [32.2,34.8]){beam([-43.4,11.2,z],[-43.4,Y+3.3,z],.012,INK);put('seed',-43.4,Y+3.1,z,.17,.22,.17,GOLD,0,0,0,true)}
  for(const z of [31.9,35.1]){bx(-43.2,-42.2,Y,Y+.45,z-.3,z+.3,PLUM);bx(-43.25,-42.15,Y+.45,Y+.5,z-.35,z+.35,GOLD);plant(-42.7,Y+.5,z,.45,z<33?2:0)}
 }
}
