// The crew games room of the campus: table tennis, arcade bay, game table, bean seats and a climbing wall.
// Plum and orange with a mint accent.
import {ctx,cos,sin} from '../core/scene-context.mjs'
import {randomAt} from '../core/random.mjs'
import {Y,CEIL,TAU,WOOD,BARK,AMBER,INK,IVORY} from './campus-kit.mjs'
import {Y,CEIL,TAU,WOOD,BARK,AMBER,INK,IVORY} from './campus-kit.mjs'

export function buildPlayRoom(kit){
 const {put,box,beam,sign,group,rect,slats,planter,tree,lantern,well,fig}=kit
    group('crew1')
    const PLUM='#5d2a66',PLUM2='#7c3683',MINT='#a2ffce',ORG='#fab06d',TEAL='#168894',PINK='#ff7aa8'
    // court mat under the tables with mint markings
    rect(-64.7,39.5,-56.5,48.2,Y,.035,PLUM)
    for(const z of [39.6,48.1])box(-60.6,Y+.04,z,8.1,.012,.07,MINT)
    for(const x of [-64.6,-56.6])box(x,Y+.04,43.85,.07,.012,8.7,MINT)
    // second table, same build as the existing one at z 45
    {const x=-62,z=41.2,w=3,d=1.6,u=x+w/2,v=z+d/2
     rect(x,z,x+w,z+d,Y+.785,.065,TEAL);put('post',u,Y+.39,v,.14,.78,.14,'#3a2a55')
     box(u,Y+.915,v,.04,.25,d,IVORY);box(u,Y+.82,v,w,.025,.04,IVORY)}
    // paddles and balls, a ladder board and a score flip on both tables
    for(const [x,z] of [[-62.3,45.3],[-58.7,46.3],[-61.8,41.5],[-59.2,42.5]]){put('post',x,Y+.865,z,.1,.015,.1,PINK,Math.PI/2,0,0);put('seed',x+.2,Y+.86,z+.1,.02,.02,.02,IVORY)}
    if(!ctx.P?.streets){box(-64.9,Y+1.3,43.8,.1,1.4,3.4,'#3a2a55');sign('Rally',-64.83,Y+1.9,43.8,1.9,.55,PLUM,-Math.PI/2,MINT)
    for(let i=0;i<5;i++)box(-64.8,Y+.85+i*.2,42.7+i*.55,.06,.14,.45,[MINT,ORG,PINK,'#ffd27a',MINT][i],0,0,0,true)}
    // hanging lamps and hanging felt baffles over the tables (sound control)
    for(const z of [41.9,45.8]){
       for(const x of [-61.6,-59.4])beam([x,Y+3.4,z],[x,CEIL,z],.012,BARK)
       box(-60.5,Y+3.38,z,3.6,.1,.3,MINT,0,0,0,true)
    }
    for(let i=0;i<6;i++){
       const x=-64.2+i*1.5
       box(x,CEIL-.62,43.8,.09,1.1,7.4,i%2?PLUM2:MINT);box(x,CEIL-1.2,43.8,.1,.06,7.4,AMBER,0,0,0,true)
    }
    // arcade bay: six cabinets facing west
    for(let i=0;i<6;i++){
       const z=38.8+i*1.0, c=[PLUM2,TEAL,'#c8527a',PLUM2,TEAL,'#c8527a'][i], s=[MINT,'#ffd27a',PINK,'#7fe6ff',MINT,'#ffb15c'][i]
       box(-55.3,Y+.9,z,.8,1.8,.85,c)
       // The west face is at x -55.70. Keep the game ahead of the case and behind the stick.
       box(-55.71,Y+1.4,z,.04,.64,.72,INK)
       box(-55.738,Y+1.4,z,.02,.52,.6,'#321c52')
       const pixel=(u,h,w,d,col)=>box(-55.755,Y+h,z+u,.02,d,w,col,0,0,0,true)
       // A paddle returning a ball or a three-pronged ship crossing a gate.
       if(i%2){
          pixel(.06,1.21,.25,.045,s)
          pixel(-.04,1.35,.065,.065,IVORY)
          for(const u of [-.18,0,.18])pixel(u,1.56,.15,.08,u?s:ORG)
       }else{
          pixel(0,1.28,.2,.05,s)
          pixel(0,1.32,.06,.13,s)
          for(const u of [-.19,.19])pixel(u,1.54,.18,.065,ORG)
          pixel(0,1.47,.04,.055,IVORY)
       }
       box(-55.74,Y+1.02,z,.4,.1,.7,'#2b2147')
       put('post',-55.86,Y+1.135,z+.18,.018,.13,.018,IVORY)
       put('seed',-55.86,Y+1.21,z+.18,.056,.056,.056,s,0,0,0,true)
       for(const u of [-.19,-.065])put('post',-55.86,Y+1.084,z+u,.047,.03,.047,u<-.1?PINK:'#ffd27a',0,0,0,true)
       box(-55.4,Y+1.95,z,.8,.28,.85,s,0,0,0,true);box(-55.3,Y+.05,z,.7,.1,.7,'#1a1530')
    }
    // a pair of big racing cabs and a prize cabinet along the east wall
    for(const z of [45.4,47.3]){box(-55.3,Y+.55,z,.9,1.1,1.3,PLUM2);put('half',-55.35,Y+1.1,z,1.0,.7,1.3,TEAL);box(-55.8,Y+1.2,z,.05,.4,1.1,'#7fe6ff',0,0,0,true)}
    box(-55.1,Y+1.1,49.8,.8,2.2,1.5,'#c8527a');box(-55.5,Y+1.4,49.8,.05,1.2,1.2,INK)
    for(let i=0;i<6;i++)put('round',-55.56,Y+1.12+.52*(i>2),49.46+.34*(i%3),.13,.15,.13,[MINT,PINK,ORG][i%3])
    // neon ceiling ribbon over the arcade
    for(let i=0;i<5;i++)box(-56+.1*i,CEIL-.08-.1*i,41.5+i*.01,.1,.08,7.5,[MINT,PINK,ORG,'#7fe6ff',MINT][i],0,0,0,true)
    // game table: round, hex inlay, four stools, game boxes on a shelf
    {const x=-58.4,z=50.1
     put('post',x,Y+.75,z,1.0,.08,1.0,WOOD[1]);put('post',x,Y+.36,z,.18,.72,.18,PLUM)
     put('post',x,Y+.795,z,.8,.01,.8,TEAL)
     for(let i=0;i<6;i++){const a=i*TAU/6;put('seed',x+cos(a)*.45,Y+.84,z+sin(a)*.45,.07,.06,.07,[MINT,PINK,ORG][i%3])}
     put('box',x,Y+.82,z,.2,.04,.2,IVORY,0,.4,0)
     for(let i=0;i<4;i++){const a=i*TAU/4+.4;put('post',x+cos(a)*1.0,Y+.28,z+sin(a)*1.0,.24,.56,.24,[PLUM2,ORG,TEAL,'#c8527a'][i]);put('post',x+cos(a)*1.0,Y+.57,z+sin(a)*1.0,.26,.05,.26,WOOD[1])}
     beam([x,Y+3.1,z],[x,CEIL,z],.012,BARK);put('dome',x,Y+2.85,z,.6,.35,.6,ORG,0,0,0,true)
     fig(x+.2,z-1.15,1.2,AMBER,1);fig(x-1.1,z+.3,0,'#c8527a',1)}
    for(let j=0;j<3;j++){rect(-54.85,48.1+j*.01,-54.6,51.3,Y+1.0+j*.55,.05,WOOD[1])
       for(let k=0;k<5;k++)box(-54.72,Y+1.2+j*.55,48.5+k*.55,.14,.34,.4,[ORG,PLUM2,MINT,PINK,TEAL][(j+k)%5])}
    // bean seats around a round rug, plus a standing lantern cloud
    if(!ctx.P?.streets){ // the new plan has a stage here (park/loop-crew.mjs)
    put('post',-63.1,Y+.02,50.2,1.9,.03,1.9,PLUM2)
    for(let i=0;i<7;i++){
       const a=i*TAU/7+.3,x=-63.1+cos(a)*1.55,z=50.2+sin(a)*1.55
       put('seed',x,Y+.32,z,.58,.36,.54,[ORG,MINT,PINK,'#ffd27a',TEAL,'#c8527a',MINT][i],0,a)
       put('seed',x,Y+.64,z,.32,.2,.3,[ORG,MINT,PINK,'#ffd27a',TEAL,'#c8527a',MINT][i],0,a)
    }
    put('round',-63.1,Y+.28,50.2,.3,.2,.3,IVORY);lantern(-63.1,Y+3.0,50.2,AMBER,.2)}
    fig(-64.1,50.9,.5,ORG,1);fig(-62.3,51.3,3.6,MINT,1)
    // bouldering: back wall with route-coloured holds, freestanding crag, crash mats
    rect(-65.4,55.55,-60.6,55.95,Y,4.3,'#3f3552')
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
       const k=i*5+j,w=.7+.5*randomAt(k),h=.6+.3*randomAt(k+9)
       box(-65.0+i*.95+.1*randomAt(k+3),Y+.35+j*.78,55.5-.05*randomAt(k),w,h,.22+.12*randomAt(k+5),['#5d4a78','#75618b','#8a76a0','#4b3c66'][(i+j)%4],.05*randomAt(k+2)-.025,0,.06*randomAt(k+8))
    }
    const routes=[[PINK,[[0,.5],[.5,1.2],[.3,2],[1,2.8],[1.5,3.6]]],[MINT,[[1.8,.4],[2.2,1.1],[2.9,1.9],[3.4,2.6],[3.2,3.5]]],[ORG,[[4,.6],[3.8,1.4],[4.4,2.2],[4.1,3.1],[4.5,3.9]]]]
    for(const [c,hs] of routes)for(const [dx,dy] of hs)put('stone',-65.1+dx,Y+.4+dy,55.33,.17,.12,.1,c,0,0,0,true)
    put('stone',-62.6,Y+4.45,55.2,.34,.12,.15,'#ffd27a',0,0,0,true)
    rect(-65.4,51.4,-60.6,55.5,Y,.28,PLUM)
    box(-63,Y+.3,51.4,4.8,.03,.08,MINT,0,0,0,true)
    // crag: stacked strata blocks (guide §3, one shared dip), coloured holds, mat
    for(let j=0;j<6;j++){
       const w=3.9-j*.32,d=2.0-j*.16
       box(-57.3+j*.09,Y+.35+j*.62,54.55+.05*j,w,.66,d,['#4b3c66','#5d4a78','#75618b','#614d77','#8a76a0','#75618b'][j],-.02,j*.07,0)
    }
    for(const [c,x,y] of [[PINK,-58.6,.5],[PINK,-58.0,1.3],[PINK,-58.4,2.1],[PINK,-57.6,2.9],[MINT,-56.2,.6],[MINT,-56.0,1.5],[MINT,-56.6,2.4],[ORG,-55.5,.5],[ORG,-55.4,1.3]])
       put('stone',x,Y+y+.1,53.5,.17,.12,.1,c,0,0,0,true)
    rect(-59.6,51.3,-54.8,53.5,Y,.28,PLUM);rect(-59.6,51.3,-54.8,51.38,Y+.28,.02,MINT,true)
    fig(-60.9,52.4,1.57,'#c8527a');put('round',-60.9,Y+2.3,55.3,.17,.17,.17,'#55babb')
    // lantern trees and light wells (the thread), a timber slat entry gate
        planter(-65.45,37.4,-64.5,39.2,.45,WOOD[2])
    tree(-65.0,38.3,.85,1,2.5,Y,2)
    well(-60.5,43.8,3.4,3.0,'#c7a8d8',false);well(-58.5,50.1,2.2,2.2,'#c7a8d8',false)
    // noise buffer along the Wardrobe side: slat baffle with planters
    slats(-54.6,52,-54.6,55.6,Y,3.2,7,[WOOD[0],WOOD[1]],.1,.28)
    // people
    fig(-63.6,43.2,0,ORG);fig(-57.9,43.4,Math.PI,MINT);fig(-56.4,40.9,Math.PI,'#c8527a')
    // night: pinball glow, mat edges, neon
    group('night1')
    for(let i=0;i<6;i++)box(-56.4,Y+.06,38.8+i,.9,.03,.9,[MINT,'#ffd27a',PINK,'#7fe6ff',MINT,'#ffb15c'][i],0,0,0,true)
    for(const x of [-64.6,-56.6])box(x,Y+.05,43.85,.07,.02,8.7,MINT,0,0,0,true)
    if(!ctx.P?.streets)put('post',-63.1,Y+.05,50.2,1.9,.02,1.9,'#8a3a8a',0,0,0,true)
}
