// Small things on wall shelves and in wall planters.
import {tau,mix,sin,PI} from '../../core/prop-kit.mjs'
import {leaf,crystal} from './ornaments.mjs'

// ------------------------------------------------------------------ toys (stand on y, about .2-.34 tall)
export const TOYS=['#ff8fb0','#5ff0e0','#ffd24a','#b4f53a','#ff7a4d','#c98bff','#fff1c4','#4cb6ff','#e8482f']
export function toy(b,n,x,y,z,s,a,d){
 const eye=(dx,dy,r=.026)=>{const u=x+dx*s,v=y+dy*s,q=z-.1*s,w=r*.6*s,h=r*.9*s;b.tri([u-w,v,q],[u+w,v,q],[u,v+h,q],{c:'#140c22'});b.tri([u-w,v,q],[u,v-h,q],[u+w,v,q],{c:'#140c22'})}
 const turned=(pts,o={})=>b.lathe(pts,x,y,z,{n:6,s,...o})
 switch(n){
 case 0: b.ball(.1*s,x,y+.09*s,z,{c:a,detail:0,s:[1.05,.95,.9]});b.ball(.082*s,x,y+.22*s,z,{c:a,detail:0,s:[1.25,.9,1]})
   for(const [k,h] of [[-1,.1],[1,.14]]){b.tri([x+k*.02*s,y+.27*s,z],[x+k*.06*s,y+.27*s,z],[x+k*(.05+h*.4)*s,y+(.27+h)*s,z],{c:d});b.tri([x+k*.02*s,y+.27*s,z],[x+k*(.05+h*.4)*s,y+(.27+h)*s,z],[x+k*.06*s,y+.27*s,z],{c:d});b.ball(.024*s,x+k*(.05+h*.4)*s,y+(.27+h)*s,z,{c:d,gem:true})}
   eye(-.035,.23);eye(.035,.23);break
 case 1: turned([[0,0],[.11,.01],[.1,.08],[.075,.09],[.07,.16],[.04,.17],[0,.25]],{c:[a,d]});break
 case 2: b.box(.2*s,.17*s,.14*s,x,y+.085*s,z,{c:a});b.box(.045*s,.176*s,.146*s,x,y+.088*s,z,{c:d});for(const k of [-1,1])b.tri([x,y+.172*s,z],[x+k*.09*s,y+.23*s,z],[x+k*.05*s,y+.172*s,z-.01],{c:d});break
 case 3: turned([[0,0],[.085,.01],[.1,.14],[.05,.22],[.06,.29],[0,.29]],{c:[d,a]});break
 case 4: turned([[0,.03],[.06,.04],[.065,.22],[0,.36]],{c:[a,'#fff1c4']});for(const k of [-1,1])b.slab([[0,0],[k*.08,-.02],[0,.13]].map(([p,q])=>[p*s,q*s]),.02,x+k*.055*s,y+.02*s,z,{c:d});break
 case 5: turned([[0,0],[.12,.02],[.12,.1],[.08,.18],[0,.2]],{c:a});eye(-.04,.1,.035);eye(.04,.1,.035);b.ball(.035*s,x,y+.23*s,z,{c:d,gem:true});break
 case 6: b.slab([[-.15,.07],[.15,.07],[.09,0],[-.09,0]].map(([p,q])=>[p*s,q*s]),.11*s,x,y,z,{c:a});b.box(.012,.2*s,.012,x,y+.17*s,z,{c:'#e2ac4f'});b.tri([x+.015,y+.11*s,z],[x+.13*s,y+.12*s,z],[x+.015,y+.29*s,z],{c:d});break
 default: b.box(.15*s,.15*s,.12*s,x,y+.075*s,z,{c:a});b.box(.12*s,.11*s,.11*s,x+.015*s,y+.205*s,z,{c:d,ry:.45})
 }
}
export function shelfRow(b,R,x0,x1,y,z,max=4,scale=1){
 const n=Math.max(2,Math.min(max,Math.floor((x1-x0)/.34)))
 for(let i=0;i<n;i++){
   const x=x0+(x1-x0)*(i+.5)/n+(R()-.5)*.06, kind=R()*8|0, a=TOYS[R()*TOYS.length|0]; let d=TOYS[R()*TOYS.length|0]; if(d===a)d='#2a1d3d'
   toy(b,kind,x,y,z,(.88+R()*.4)*scale,a,d)
 }
}
// Which habits each land grows: broad pads, arching fronds, trailing strands, rosettes, crystals, puffs, blades.
export const PLANTS={tide:['blade','pad','strand'],star:['pad','frond','rosette'],pipe:['pad','strand','pad'],dig:['crystal','rosette','crystal'],yard:['rosette','blade','rosette'],market:['pad','frond','strand'],
 clock:['frond','strand','blade'],collect:['pad','frond','strand'],midway:['frond','rosette','strand'],paper:['rosette','blade','pad'],cloud:['puff','strand','puff'],orchard:['pad','frond','strand'],crew:['pad','rosette','frond'],under:['pad','strand','frond']}
export function plant(b,c,R,x,y,how,col){
 const z=-.11-R()*.09
 switch(how){
 case 'pad': for(let k=0;k<4;k++){const a=R()*tau,px=x+(R()-.5)*.28,py=y+(R()-.5)*.24,q=z-k*.018,r=.08+R()*.06
     b.slab([[0,r*1.25],[r*.85,r*.35],[r*.6,-r*.7],[0,-r*.95],[-r*.6,-r*.7],[-r*.85,r*.35]],.015,px,py,q,{c:k%2?col:mix(col,'#000000',.18),rz:(R()-.5)*1.6,rx:-.3})}break
 case 'frond': for(const k of [-1,0,1]){const bx=x+k*.04,ex=x+k*(.22+R()*.08),ey=y+(k?-.04:.24),mx=x+k*.14,my=y+.2
     let px=bx,py=y-.08;for(let i=1;i<=3;i++){const t=i/3,qx=(1-t)*(1-t)*bx+2*(1-t)*t*mx+t*t*ex,qy=(1-t)*(1-t)*(y-.08)+2*(1-t)*t*my+t*t*ey,a=Math.atan2(qx-px,qy-py),len=.15-t*.07
       for(const s of [-1,1])leaf(b,qx,qy,z-.02,len,a+s*1.1,s<0?col:mix(col,'#000000',.15),.16,.02);px=qx;py=qy}
     leaf(b,px,py,z-.02,.09,k*1.3,col,.16,.02)}break
 case 'strand': for(let k=0;k<2;k++){const sx=x+(k-.5)*.16+(R()-.5)*.05,n=3+(R()*3|0);let py=y+.14
     for(let i=0;i<n;i++){const px=sx+sin(i*1.7+k)*.035;leaf(b,px,py,z-.01*k,.11-.008*i,PI+(i%2?.8:-.8),i%2?col:mix(col,'#ffffff',.14),.26,.02);py-=.075}}break
 case 'rosette': for(let k=0;k<6;k++)leaf(b,x,y,z,.19,k*tau/6+.2,k%2?col:mix(col,'#ffffff',.16),.2,.07)
   for(let k=0;k<4;k++)leaf(b,x,y,z-.05,.11,k*tau/4,mix(col,'#ffffff',.28),.2,.07);break
 case 'blade': for(let k=0;k<5;k++)leaf(b,x+(k-2.5)*.04,y-.16,z-(k%2)*.02,.3+R()*.18,(k-2.5)*.16+(R()-.5)*.2,k%2?col:mix(col,'#000000',.2),.07,.03);break
 case 'crystal': for(let k=0;k<4;k++)crystal(b,x+(R()-.5)*.16,y-.08,z+.03,.045+R()*.035,.17+R()*.2,[c.light,c.pop,c.mid,c.light][k],(k-1.5)*.5);break
 default: for(const [dx,dy,r] of [[0,0,.13],[-.13,-.04,.09],[.13,-.03,.1],[.04,.09,.08]])b.ball(r,x+dx,y+dy,z+.03,{c:dy>0?c.bloom:mix(col,'#ffffff',.2),detail:1,s:[1,.85,.55]})
 }
}
