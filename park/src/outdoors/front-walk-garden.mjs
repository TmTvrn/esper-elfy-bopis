// Front walk: the stepped spring, falls and planters on the lawn.
import {cos,sin} from '../core/scene-context.mjs'
import {addScaled} from '../core/points.mjs'
import {pi,gold,honey,light,deep,teal,mint,unit,diff,mid,seams} from './front-walk-palette.mjs'
import {tau} from '../core/math.mjs'

export function buildFrontWalkGarden({tuft,blade,pipe,lathe,jewel,oval,crystal,shade,eye}){
 // A scalloped spring stepped through rock terraces on the lawn. Gold-tipped folded leaves, fern volutes and nectar cups.
 // Sculptural multi-petaled open coral teacup lotus flower with golden stamens.
 function cup(x,y,z,r){
   const p=[x+r*.32,y+r*1.04,z]
   pipe([[x,y,z],[x+.12*r,y+.74*r,z],p],.05*r,'#78b822',4)
   lathe(p,[[-.15*r,0,0,'#9c1e48'],[.19*r,.35*r,.35*r,'#fa406c'],[.37*r,.48*r,.48*r,'#ff9b5c'],[.22*r,0,0,'#8d1f52']],7)
   for(let i=0;i<6;i++){
     const a=i*tau/6+.3, rimPt=addScaled(p,[cos(a)*.52,.36,sin(a)*.52],r)
     blade(addScaled(p,[cos(a)*.14,.14,sin(a)*.14],r),rimPt,[-sin(a)*.16*r,.06*r,cos(a)*.16*r],'#f94572','#ffbe7d',[0,.12*r,0])
   }
   for(let i=0;i<5;i++){
     const a=i*tau/5,top=addScaled(p,[cos(a)*.24,.49+.11*sin(i),sin(a)*.24],r)
     pipe([p,top],.022*r,honey,3)
     jewel(top,.065*r,light)
   }
 }
 function fern(x,y,z,r){
   const curl=Array.from({length:21},(_,i)=>{
     const a=-pi+i*.47,b=r*(.61-i*.026)
     return [x+b*cos(a),y+1.02*r+b*sin(a),z-.09*r*sin(i*.42)]
   })
   curl.unshift([x-.7*r,y,z])
   pipe(curl,.076*r,'#c5e82a')
   for(let i=1;i<curl.length-1;i++){
     const m=mid(curl[i-1],curl[i]),v=unit(diff(curl[i],curl[i-1]))
     blade(m,addScaled(curl[i],[-v[1],v[0],0],r*(.29-.011*i)),[0,0,r*.23],'#5d9c1b','#f8ff52',[.03,.05,-.04])
   }
 }
 // Layered dark-jade folded trees with candle-yellow bud crowns stepping up the right mountain cove.
 for(const [x,z,k,baseY=0] of [
   [15.4,-15,3.25],[20.3,-14.8,4.52],[25.6,-13,6.2],[29.7,-15.3,4.97],
   [14.2,-11.9,4.17],[10.72,-25.98,1.3],[24.2,-12.2,4.4,2.8],[18.6,-13.1,3.6,2.6],[28.2,-13.4,5.4,1.2]
 ]){
   for(let i=0;i<4;i++){
     const r=k*(.37-.056*i)
     lathe([x,baseY+k*i*.183,z],[[0,r,r*.84,deep],[r*.27,r*.96,r*.9,'#118072'],[k*.42,0,0,i===3?light:'#9cd93a']],7)
   }
   jewel([x,baseY+k*.98,z],.088*k,light)
 }
 // Tall 4-tier cascading turquoise cliff waterfall with rocky basalt ledges & scalloped foam fans.
 const falls=[[22.9,-13.7,6.25,2.75],[20.67,-15.48,4.53,2.35],[17.99,-16.75,3.07,2.3],[15.31,-18.02,1.61,2.25]]
 for(let i=0;i<falls.length;i++){
   const [x,z,y,w]=falls[i]
   oval([x+.65,y/2-.32,z+.52],3.9,y*.74,2.45,'#533e76','#9a88c4',9)
   oval([x,y-.03,z],w,.21,1.52,'#3b2a5e','#9a88c4',10)
   if(i%2===0)crystal([x+2.1,y*.78,z-.45],[-.35,.75,-.55],.24,.95,'#5d1f8a','#d76fff','#fff2ff')
 }
 // The falls and the fern pool below them are moving water, drawn in park/shore.mjs.
 // Stepping stones & glowing shore crystal buds beside the turquoise pool.
 for(const [x,z,rx,rz] of [[10.6,-24.6,.75,.55],[12.8,-25.4,.92,.64],[14.8,-23.2,.85,.62],[11.5,-21.8,.78,.58]]){
   oval([x,.12,z],rx,.34,rz,'#584172','#a58ec4',7)
 }
 // Lush right-side curb planters, heroic spiral ferns & large coral teacup blossoms leaning over the curb.
 for(let [x,z,w,h] of [[9.1,-25.74,1.05,1.2],[11.45,-26.35,1.25,1.75],[14.1,-26.56,1.02,1.5],[15.85,-24.7,1.34,2.55],[8.85,-28.55,.88,1.05],[10.4,-27.4,.95,1.15],[12.2,-23.5,1.18,2.15]]){
   shade(x,z,w*1.8,w*1.34)
   oval([x,.14,z],w,.52*w,.87*w,'#594370','#a889a5',7)
   tuft(x,.37*w,z,w*.88)
   tuft(x-.41*w,.24,z-.37,w*.62,1)
   for(let j=0;j<3;j++)cup(x+.46*w*(j-1),.27,z-.36*w,w*(.66+.3*sin(j*2)))
   if(h>1.15)fern(x+.29,.36,z,h*.78)
 }
 for(const s of seams){
   for(let j=0;j<4;j++){
     const x=s*(9.45+.41*j),z=-14.4+1.58*j
     tuft(x,3.6,z,.95,1);tuft(x-.2,3.81,z-.25,.68)
     cup(x,4,z,.66)
   }
   tuft(s*7.54,.42,-17.11,.88)
   fern(s*7.26,.31,-17.23,.96)
 }
 // Small arcs of water leap over the planter lips and break into droplets.
 for(let j=0;j<7;j++){
   let a=j*pi/6,x=12.44+2.17*cos(a),z=-24.42+1.47*sin(a)
   const jet=Array.from({length:11},(_,k)=>[x-1.39*cos(a)*k/10,.1+sin(pi*k/10)*(.8+.55*sin(a)),z-1.55*k/10])
   pipe(jet,.04,mint,4)
   jewel(jet[9],.068);jewel(jet[10],.135,mint)
 }
 // Sculpted octagonal plum-and-gold left foreground planter with lush leaves, pink blooms and TWO shy sprout critters!
 {
   const px=-4.92,pz=-25.7
   shade(px,pz,1.85,1.42)
   lathe([px,0,pz],[[0,1.22,1.02,gold],[.12,1.24,1.04,honey],[.18,1.16,.96,'#523764'],[.56,1.06,.88,'#7b588f'],[.66,1.14,.95,'#a683b8'],[.72,0,0,'#3b2449']],8)
   tuft(px,.58,pz,1.15)
   tuft(px-.42,.48,pz-.25,.82,1)
   for(const [dx,dz,s] of [[-.55,-.38,.65],[.58,-.24,.72],[.08,.48,.68]])cup(px+dx,.54,pz+dz,s)
   // Hero shy sprout + tiny peeking buddy tucked snugly beneath the glossy leaves.
   for(const [ox,oy,oz,sr] of [[.27,.98,-.42,1],[.02,.76,-.62,.78]]){
     const sp=[px+ox,oy,pz+oz]
     oval(sp,.27*sr,.24*sr,.23*sr,'#6db322','#d0ff58')
     for(let s of seams){
       eye(addScaled(sp,[(.095*s+.065)*sr,.038*sr,-.193*sr]),.054*sr)
       blade(addScaled(sp,[0,.12*sr,0]),addScaled(sp,[.38*s*sr,.47*sr,0]),[0,.098*sr,.04*sr],teal,mint)
     }
   }
 }
}
