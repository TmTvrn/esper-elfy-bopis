// Drifting Terrace: planting clusters, surface roots and three small creatures.
import {randomAt} from '../../core/random.mjs'
import {cos,sin} from '../../core/scene-context.mjs'
import {PI,FY} from './terrace-palette.mjs'
import * as T from 'three'
import {tau} from '../../core/math.mjs'

export function plantTerrace({shade,tri,cushion,starBloom,local,rod,line,gem,sun,tuft,tree,loft,blade,eye,ink,rose,chip,gold,glow,xyz,rgb,add}){
 // ---- planting clusters, grounded roots, three small designed creatures --------------------------------------
 // Local clusters replace the long straight rows: each patch has one big, one mid and one small plant, a painted moss pad and a
 // different mix, so the terraces read as planted by hand.
 function patch(x,y,z,sd,mix){
  const o=(i,d)=>[x+(randomAt(sd*5+i)-.5)*d*1.6,y,z+(randomAt(sd*7+i+3)-.5)*d]
  shade([x,y+.006,z],.34,.22,'#4a2a3c')
  for(let i=0;i<9;i++){
   const a=randomAt(sd+i)*tau,r=.05+.11*randomAt(sd*3+i)
   tri([x,y+.012,z],[x+cos(a)*(.2+r),y+.012,z+sin(a)*(.14+r)],[x+cos(a+.9)*(.2+r),y+.012,z+sin(a+.9)*(.14+r)],i%2?'#3f8a3a':'#8fc23c','#2d7a55','#c6e04a',.9)
  }
  ;[...mix].forEach((k,i)=>{
   const [px,,pz]=o(i,.28),r=[.17,.12,.09,.07][i%4]*(1+.25*randomAt(sd+i*9))
   if(k==='c')cushion(px,y,pz,r)
   else if(k==='s')starBloom(px,y,pz,r*1.15)
   else if(k==='f'){ // coral tuning-fork stalks of unequal height
    shade([px,y+.006,pz],r*.7,r*.5,'#48263b')
    for(let j=0;j<3;j++){
     const f=local([px+(j-1)*r*.55,y,pz+(j%2?.04:-.04)],.8+j*.4),hh=r*(1.5+.7*((j+1)%3)),tint=['#ff5a6e','#ff8a5c','#ff4f90'][j]
     rod(f(0,0),f(0,hh),.016,tint,.024,4)
     for(const q of [-1,1]){line([f(0,hh*.62),f(q*r*.38,hh*.78),f(q*r*.38,hh*1.28)],.022,tint,4);gem(f(q*r*.38,hh*1.3),.028,.036,.028,'#ffb08a',4,sun)}
    }
   }else if(k==='p')tuft(px,y,pz,r*1.3,0)
   else if(k==='m')tuft(px,y,pz,r*1.5,1)
   else tuft(px,y,pz,r*1.4,3)
  })
 }
 for(const [x,y,z,mix] of [
  [7.9,.5,48.82,'cmsf'],[9.45,.5,48.98,'sfpc'],[10.45,.5,48.9,'fmc'],[12.62,.5,48.64,'cpsf'],
  [8.95,1.0,49.95,'pcsm'],[12.35,1.0,50.3,'fcsp'],[13.0,1.0,49.55,'mcs'],[9.65,1.0,49.62,'sfm'],
  [8.95,1.5,51.4,'cmfs'],[10.1,1.5,51.6,'psfc'],[12.2,1.5,51.62,'cfsm'],[7.95,1.5,51.55,'mpsc'],[12.95,1.5,51.1,'fpsc']
 ])patch(x,y,z,Math.round(x*17+z*3),mix)
 // Surface roots: long tapered runs over the top bed that dive into little loam mounds with moss and a painted shadow each.
 {
  const roots=[[.5,1.7,.3],[1.4,1.5,-.2],[2.3,1.3,.1],[3.3,1.9,.25],[4.1,1.4,-.1],[5.2,1.7,.2],[5.9,1.2,0]]
  roots.forEach(([a,len,bend],i)=>{
   const pt=(t,h)=>tree(len*t*cos(a+bend*t),h,len*t*.74*sin(a+bend*t))
   const e=pt(1,0),w=[e[0],e[2]]
   if(w[0]<9.4||w[0]>13.3||w[1]<50.62||w[1]>51.78)return
   const k=[0,.34,.62,.84,1],hs=[.36,.17,.1,.05,.012],rs=[.17,.12,.085,.055,.03]
   loft(k.map((t,j)=>[pt(t,hs[j]+.04),rs[j],rs[j]*.7,'#b8573b']),6,.3,['#6f2d3e','#e87c4b','#a0433b','#ff9d62'])
   shade(pt(1,.045),.28,.2,'#43203a')
   loft([[0,.17,'#4a2a2c'],[.06,.15,'#6a3d33'],[.1,.07,'#7b8f35'],[.115,0,'#c6e04a']].map(([h,r,c])=>[pt(1,h+.045),r,r*.85,c]),7)
   for(let j=0;j<3;j++)blade(pt(1,.14),a+j*2.1,.1,.07+.03*j,.035,'#3f8a3a','#d7f04c',.02)
  })
 }
 // Fanlet: a squat teal hopper with a fan crest, stalk eyes and a curled tail. Sits on the middle terrace near the pool.
 function fanlet(p,a,r){
  const f=local(p,a),at=(x,y,z=0)=>f(x*r,y*r,z*r)
  shade(at(0,.003),r*1.1,r*.8)
  for(const s of [-1,1]){gem(at(.5*s,.1,.28),.26*r,.14*r,.34*r,'#ff8a3d',6,'#ffd166');gem(at(.55*s,.1,-.34),.2*r,.12*r,.26*r,'#ff8a3d',5,'#ffd166')}
  gem(at(0,.75),r*.8,r*.7,r*.7,'#2fb6b0',9,'#8ff3d0')
  gem(at(0,.55,.35),r*.5,r*.4,r*.4,'#ffe3a1',7,'#fff6d0')
  for(let i=0;i<5;i++){const q=-.9+i*.45;blade(at(q*.35,1.25),a+PI/2,r*.15,r*(.7-.14*Math.abs(q)*1.1),r*.2,i%2?'#ff5a8f':'#ffb454','#fff2a5',r*.12)}
  for(const s of [-1,1]){line([at(.3*s,1.35,.1),at(.45*s,1.7,.12)],r*.05,'#2fb6b0',4);eye(f,.45*s*r,1.75*r,.12*r,r*.19)}
  gem(at(0,.82,.69),r*.2,r*.1,r*.06,ink,5,'#5a2040')
  line([at(0,.5,-.6),at(0,.2,-1.1),at(0,.65,-1.4),at(0,.55,-1.6)],r*.1,'#2fb6b0',4)
  gem(at(0,.55,-1.65),r*.13,r*.16,r*.13,rose,5,sun)
 }
 fanlet([12.45,1.001,49.95],.55,.2)
 fanlet([9.35,.501,48.78],1.2,.14)
 // Pip, a saffron puffball with one enormous eye, leaf cap and two petal arms holding a glowing bead up to the tree.
 {
  const r=.2,f=local([10.05,1.501,51.32],1.0),at=(x,y,z=0)=>f(x*r,y*r,z*r)
  shade(at(0,.003),r*1.3,r*.9)
  gem(at(0,.95),r,r*.95,r*.92,'#ffb62e',10,'#fff0a1')
  gem(at(0,.4),r*.8,r*.3,r*.75,'#d9772a',8,'#ffb62e')
  eye(f,0,1.0*r,.8*r,.4*r,'#fffbe6','#3a1d6e')
  for(let i=0;i<4;i++)blade(at(0,1.8),i*1.57,r*.7,r*(.35+.12*i%2),r*.28,i%2?'#1f9d6b':'#59c64a','#d7f04c',r*.12)
  for(const s of [-1,1]){
   line([at(.85*s,.9),at(1.2*s,1.25,.2),at(s>0?.8:1.35,s>0?1.9:1.0,.45)],r*.14,'#ffb62e',4)
   blade(at(s>0?.8:1.35,s>0?1.9:1.0,.45),1.2,r*.55,r*.3,r*.22,'#ff6fa8','#ffd0e6',r*.1)
  }
  gem(at(.8,2.05,.5),r*.2,r*.2,r*.2,'#ff9a1a',6,sun)
  chip(at(.8,2.1,.5),r*.1,r*.1,r*.1,sun,0,0,true)
  for(const s of [-1,1])gem(at(.35*s,.08,.3),r*.3,r*.15,r*.4,'#7a3a22',5,'#c96a3a')
 }
 // Petal wisps: three drifting seed-lights with folded petal wings, spread over the canopy mouth at different heights.
 for(const [x,y,z,a,r] of [[10.2,3.35,50.1,.5,.13],[12.4,3.8,50.4,2.2,.11],[11.3,4.35,50.0,1.1,.12]]){
  const f=local([x,y,z],a),at=(u,h,d=0)=>f(u*r,h*r,d*r)
  gem(at(0,0),r*.8,r*.9,r*.8,'#ffe27a',7,'#fffbe0')
  chip(at(0,0),r*.5,r*.6,r*.5,sun,0,0,true)
  for(const s of [-1,1])blade(at(.4*s,.2),a+(s>0?0:PI),r*2.4,r*1.9,r*.9,s>0?'#ff5fa0':'#8f6bff','#ffd0f0',r*.8)
  line([at(0,-.8),at(-.2,-2),at(.2,-3.2),at(0,-4.2)],r*.12,gold,3)
  glow(x,FY+y,z,.45)
 }

 // One vertex-colour draw for all the small carved details (terraces, pools, lanterns, tree, flora & Seed Duty nursery), with no extra lights.
 const carved=new T.BufferGeometry()
 carved.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 carved.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const grove=new T.Mesh(carved,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 grove.name='Drifting Terrace · copper grove'
 add('landscape2',grove)
}
