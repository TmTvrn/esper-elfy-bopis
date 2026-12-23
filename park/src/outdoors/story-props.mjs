// Small stories out of doors: somebody unloading, somebody lost, a balloon, old friends on a bench, a gardener,
// a crew member at a bin. The figures are the park's own; only the things they hold are made here.
import {define,PI,tau,sin,cos} from '../core/prop-kit.mjs'
const G='#f0bd55',TEAL='#1a7f86',PLUM='#432a66'
// An open map held in both hands, seen from either side.
define('handmap_out',b=>{for(const [x,y,ry] of [[-.19,1.06,.25],[0,1.05,-.2],[.19,1.06,.25]]){b.box(.2,.3,.012,x,y,0,{c:'#fff1d6',ry});for(const z of [-.012,.012]){b.box(.12,.03,.004,x,y+.05,z,{c:'#35b8d8',ry});b.box(.03,.14,.004,x+.04,y-.03,z,{c:'#ff7a70',ry})}}},{ground:false})
// A balloon on its string; the foot of the string sits in the child's raised hand.
define('balloon_out',b=>{b.bar([[0,0,0],[.06,.55,.02],[.02,1.05,0]],.007,{c:'#fff1d6',n:3,seg:4});b.ball(.26,.02,1.36,0,{detail:1,c:'#ff6f91',s:[1,1.18,1]});b.cyl(.05,.07,.02,1.06,0,{n:5,r2:.01,c:'#d94a70'})},{ground:false})
define('barrow_out',b=>{b.box(.62,.3,.9,0,.52,.05,{c:TEAL,bevel:.08});b.box(.56,.06,.84,0,.68,.05,{c:'#8a5a42'})
 for(const [x,z,c] of [[-.12,.2,'#ff8fb0'],[.14,0,'#ffd257'],[0,-.22,'#8fd06e'],[-.14,-.12,'#b48aff']])b.ball(.13,x,.76,z,{detail:0,c})
 b.cyl(.22,.1,0,.22,.55,{n:10,rz:PI/2,c:'#2c2348'});for(const s of [-1,1]){b.bar([[s*.26,.42,.45],[s*.3,.62,-.72]],.026,{c:G,n:4});b.bar([[s*.26,.42,-.25],[s*.28,0,-.3]],.028,{c:PLUM,n:4})}})
// A guest's trolley with three parcels in it.
define('gcart_out',b=>{for(const x of [-.3,.3])for(const z of [-.34,.34])b.cyl(.075,.06,x,.075,z,{n:8,rz:PI/2,c:'#2c2348'})
 b.box(.66,.06,.82,0,.26,0,{c:TEAL,bevel:.02});for(const s of [-1,1]){b.box(.04,.3,.82,s*.31,.46,0,{c:'#35c2b4'});b.bar([[s*.31,.28,-.38],[s*.31,.98,-.46]],.024,{c:G,n:4})}b.box(.66,.3,.04,0,.46,.39,{c:'#35c2b4'});b.bar([[-.32,.98,-.46],[.32,.98,-.46]],.028,{c:G,n:5})
 for(const [x,y,z,w,h,c] of [[-.1,.46,.14,.34,.3,'#c98a4a'],[.12,.44,-.18,.3,.26,'#8a2560'],[.02,.72,.08,.28,.2,'#e37a3a']]){b.box(w,h,w,x,y,z,{c,ry:x*2});b.box(w*.18,h+.01,w+.01,x,y,z,{c:'#35c2b4',ry:x*2})}})
define('parcels_out',b=>{for(const [x,y,z,w,h,c,a] of [[0,.17,0,.46,.34,'#c98a4a',.2],[.04,.47,.02,.3,.24,'#1c5f6e',-.3],[.42,.13,.16,.28,.26,'#8a2560',.6]]){b.box(w,h,w*.8,x,y,z,{c,ry:a});b.box(w*.16,h+.008,w*.81,x,y,z,{c:'#ffd257',ry:a})}})
define('binbag_out',b=>{b.ball(.22,0,.2,0,{detail:0,c:'#2f6f6a',s:[1,.95,1]});b.cyl(.04,.12,0,.45,0,{n:5,c:'#57e0c0'})})
