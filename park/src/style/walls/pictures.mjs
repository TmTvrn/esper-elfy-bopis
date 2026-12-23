// The relief pictures of each land.
import {PI,tau,cos,sin} from '../../core/prop-kit.mjs'
import {star8,crystal,leaf,moon,gear,star5} from './ornaments.mjs'

// One big faceted picture, different in every land.
export function picture(b,c,w,y0,y1){
 const cy=(y0+y1)/2, H=y1-y0, r=Math.min(w/2,H/2)*.86, z=-.13
 const S=(pts,x,y,col,d=.07,dz=0,o={})=>b.slab(pts,d,x,y,z+dz,{c:col,bevel:.018,...o})
 const disc=(x,y,R,col,dz=0,n=10,o={})=>b.cyl(R,.05,x,y,z+dz,{c:col,rx:PI/2,n,...o})
 const hill=(pts,col,dz)=>S(pts.map(([u,v])=>[u*w/2,v*H]),0,y0,col,.05,dz)
 switch(c.k){
 case 'tide': for(const [k,col,v] of [[0,c.seatd,.34],[1,c.seat,.23],[2,'#39b8c6',.12]])S([[-w/2,0],[w/2,0],...Array.from({length:9},(_,i)=>[w/2-w*i/8,H*v+(i%2?.11:0)])],0,y0,col,.05,.06-k*.04)
   S([[0,r],[r*.34,r*.45],[r*.55,0],[r*.48,-r*.34],[0,-r*.56],[-r*.48,-r*.34],[-r*.55,0],[-r*.34,r*.45]],0,cy+.08,c.pop,.08,-.03)
   b.ball(r*.24,-r*.16,cy+.02,z-.1,{c:'#ffe3ee',gem:true,s:[1,1.5,.4]})
   for(const k of [-1,1]){b.ring(r*.75,.028,0,cy-.05,z-.02,{c:c.metal,arc:PI*.55,rz:k>0?-PI*.28:PI*.72,n:10,m:4});for(let i=0;i<3;i++)b.ball(.09-i*.02,k*(r*.85+i*.07),cy+.3+i*.24,z,{c:'#8ff0e8',gem:true,s:[1,1.4,.5]})}break
 case 'star': for(let i=0;i<16;i++){const a=i*tau/16;S([[0,0],[r*1.02,-r*.09],[r*1.02,r*.09]],0,cy,i%2?c.seatd:c.mid,.03,.08,{rz:a,bevel:0})}
   S(star8(r*.82,r*.3),0,cy,c.metal,.07,0);S(star8(r*.5,r*.2),0,cy,c.pop,.07,-.06,{rz:PI/8});disc(0,cy,r*.14,'#fff1c4',-.11,8)
   for(const k of [-1,1])for(let i=0;i<3;i++)b.box(r*(.6-i*.12),r*.09,.05,k*(r*.98-i*.06),cy+r*(.2-i*.17),z-.02,{c:'#fff1c4',rz:k*.14});break
 case 'pipe': disc(0,cy,r*.9,c.bronze,.04,12);disc(0,cy,r*.72,c.deep,.01,12);b.ring(r*.62,r*.11,0,cy,z-.04,{c:c.pop,n:18,m:5})
   for(let i=0;i<3;i++)b.box(r*.1,r*1.24,.05,0,cy,z-.05,{c:c.pop,rz:i*PI/3+.3});disc(0,cy,r*.19,c.metal,-.08,8)
   for(let i=0;i<10;i++){const a=i*tau/10;b.ball(r*.055,r*.81*cos(a),cy+r*.81*sin(a),z,{c:c.metal,detail:0})}
   for(const [u,v,s] of [[.93,-.55,1],[1.0,-.8,.7],[-.95,.62,.8]])b.ball(r*.09*s,u*r,cy+v*r,z-.02,{c:c.pop,glow:true,gem:true,s:[1,1.6,.6]});break
 case 'dig': for(const [k,col,v] of [[0,'#4a2a50',.95],[1,'#7a4a68',.6],[2,'#a8683a',.34],[3,'#d08a43',.18]])hill([[-1,0],[1,0],[1,v*.7],[.45,v],[0,v*.78],[-.5,v*.92],[-1,v*.66]],col,.09-k*.025)
   for(const [u,l,a,col] of [[0,1.55,0,c.light],[-.3,1.05,.5,c.mid],[.32,1.15,-.45,c.pop],[-.55,.6,.95,c.light],[.6,.65,-1,c.mid],[.1,.7,-.15,'#ffe3ff']])crystal(b,u*r,y0+H*.22,z-.03,r*.17*Math.min(1,l),r*l,col,a);break
 case 'yard': disc(w*.14,cy+H*.14,r*.4,'#ffcf6e',.08,14);for(let i=0;i<9;i++)b.box(.045,r*.2,.02,w*.14+r*.56*cos(i*PI/8),cy+H*.14+r*.56*sin(i*PI/8),z+.09,{c:'#ffcf6e',rz:i*PI/8-PI/2})
   hill([[-1,0],[1,0],[1,.62],[.7,.62],[.62,.4],[.3,.4],[.2,.24],[-.2,.24],[-.32,.5],[-.42,.72],[-.78,.72],[-.84,.46],[-1,.46]],c.seatd,.04)
   hill([[-1,0],[1,0],[1,.34],[.55,.34],[.45,.2],[-.45,.18],[-.6,.36],[-1,.36]],c.light,0)
   for(const k of [-1,1])b.bar([[k*w*.36,y0+.04,z-.07],[k*w*.05,y0+H*.26,z-.07]],.03,{c:c.metal,n:4});for(let i=1;i<6;i++){const t=i/7;b.box(w*.72*(1-t*.86),.035,.03,0,y0+.04+(H*.26-.04)*t,z-.06,{c:c.deep})}
   b.box(.5,.3,.07,0,y0+H*.34,z-.06,{c:c.pop,bevel:.05});for(const k of [-1,1])disc(k*.16,y0+H*.22,.08,c.deep,-.09,8);break
 case 'market': for(let i=0;i<12;i++){const a=i*tau/12;disc(r*.74*cos(a),cy+r*.74*sin(a),r*.24,i%2?'#f6c766':c.seat,.07,8)}
   disc(0,cy,r*.74,c.metal,.04,14)
   for(const [u,v,R,col] of [[-.3,-.05,.34,'#ff7583'],[.32,0,.32,'#ffb845'],[0,.3,.3,c.pop]])b.ball(R*r,u*r,cy+v*r,z-.02,{c:col,detail:1,s:[1,1,.45]})
   S([[-r*.62,0],[r*.62,0],[r*.34,-r*.34],[-r*.34,-r*.34]],0,cy-r*.2,c.seatd,.1,-.1);for(const k of [-1,1])leaf(b,k*r*.06,cy+r*.45,z-.13,r*.5,k*.9,'#86c95d',.18);break
 case 'clock': S(moon(r*.95),-r*.1,cy,'#f6e7bd',.08,.02,{rz:-.25});gear(b,r*.3,cy-r*.18,z-.02,r*.5,12,.05,c.metal,c.deep);gear(b,r*.5,cy+r*.48,z,r*.28,8,.04,c.bronze,c.deep)
   for(const k of [-1,1])for(let i=0;i<4;i++)leaf(b,k*w*.44,y0+.1+i*H*.2,z-.03,r*.55,-k*(.5+(i%2)*.5),i%2?c.leaf2:c.leaf,.1)
   for(const [u,v] of [[-.15,.55],[.05,.75],[-.7,.62]])S(star8(r*.1,r*.04),u*r,cy+v*r,'#f2d6ff',.03,0);break
 case 'collect': disc(0,cy,r*.82,c.metal,.05,14,{s:[1,1,1.12]});disc(0,cy,r*.72,'#e9d3a6',.02,14,{s:[1,1,1.12]})
   b.lathe([[.0,0],[.3,.04],[.12,.16],[.2,.24],[.0,.26]],0,cy-r*.66,z-.02,{c:c.metal,n:8,s:[r*1.1,r*1.1,r*.3]})
   S([[-r*.3,-r*.34],[r*.3,-r*.34],[r*.12,r*.14],[-r*.12,r*.14]],0,cy,c.seat,.06,-.04);b.ball(r*.27,0,cy+r*.34,z-.05,{c:c.seat,detail:1,s:[1.35,.85,.4]})
   for(const [u,h,a] of [[-.3,.2,.6],[0,.28,0],[.3,.2,-.6]]){b.box(.022,r*h,.022,u*r,cy+r*(.54+h*.35),z-.05,{c:c.seatd,rz:a});disc(u*r*(1.25),cy+r*(.54+h*.85),r*.055,c.seat,-.05,6);disc(u*r*.55,cy+r*.34,r*.045,'#fff0b8',-.17,6)}
   for(const k of [-1,1])for(let i=0;i<5;i++)leaf(b,k*r*(.86+.07*sin(i*.8)),cy-r*.7+i*r*.3,z,r*.34,k*(.35-i*.12),c.leaf2,.2);break
 case 'midway': S([[-w*.4,0],[w*.4,0],[w*.32,H*.46],[-w*.32,H*.46]],0,y0+.06,'#e9d3a6',.05,.05)
   for(const u of [-.3,-.1,.1,.3])S([[-w*.05,0],[w*.05,0],[w*.035,H*.45],[-w*.035,H*.45]],u*w,y0+.065,c.seat,.05,.02)
   for(let i=0;i<6;i++){const a=-w*.44+i*w*.88/6,q=a+w*.88/6;S([[0,H*.43],[a,0],[q,0]],0,y0+H*.48,i%2?c.seat:'#e9d3a6',.07,.01)}
   S([[-w*.1,0],[w*.1,0],[0,H*.34]],0,y0+.07,c.deep,.05,-.02);b.box(.03,H*.12,.03,0,y0+H*.94,z,{c:c.metal});b.tri([0,y0+H,z-.02],[0,y0+H*.93,z-.02],[w*.14,y0+H*.965,z-.02],{c:c.pop})
   for(let i=0;i<9;i++)b.ball(.04,-w*.44+i*w*.11,y0+H*.48,z-.08,{c:i%2?c.glow:c.pop,glow:true,detail:0});break
 case 'paper': for(let i=0;i<5;i++){const u=-w/2+i*w/5;S([[0,0],[w/5,0],[w/5,H*(i%2?.3:.24)],[w/10,H*(i%2?.44:.36)],[0,H*(i%2?.24:.3)]],u,y0,i%2?c.mid:'#2f8a8a',.04,.07)}
   S(star5(r*.8,r*.36),0,cy+r*.1,'#f3e2bd',.06,.01);S(star5(r*.6,r*.27),0,cy+r*.1,'#e8482f',.07,-.04);S(star5(r*.24,r*.11),0,cy+r*.1,'#ffd24a',.05,-.1)
   for(const [u,v,s] of [[-.95,.6,.16],[.9,.7,.2],[.8,-.1,.11]])S(star5(r*s,r*s*.45),u*r,cy+v*r,'#f3e2bd',.03,0);break
 case 'cloud': S(moon(r*.8),-r*.05,cy+r*.18,'#ffe8b5',.08,.02,{rz:-.35})
   for(const [u,v,R] of [[-.62,-.55,.3],[-.25,-.46,.42],[.2,-.52,.38],[.6,-.6,.28]])b.ball(R*r,u*r,cy+v*r,z-.02,{c:'#f2dfd0',detail:1,s:[1,.82,.35]})
   for(const [u,v,s] of [[.45,.5,.2],[.72,.1,.12],[-.8,.45,.14],[-.55,.75,.09]]){S(star5(r*s,r*s*.5),u*r,cy+v*r,c.pop,.03,0);b.box(.012,H/2-v*r,.012,u*r,(cy+v*r+y1)/2,z+.05,{c:c.metal})}break
 case 'orchard': b.bar([[0,y0+.05,z],[.06,cy-r*.2,z],[-.04,cy+r*.25,z]],t=>.07-.04*t,{c:'#9a6a48',n:5,seg:8})
   for(let i=0;i<4;i++)for(const k of [-1,1])leaf(b,k*.02,y0+H*(.14+i*.17),z+.02-(i%2)*.02,r*(.8-i*.08),k*(1.25-i*.17),i%2?c.leaf2:c.leaf,.17,.09)
   S([[0,r*.5],[r*.28,r*.14],[r*.24,-r*.22],[0,-r*.34],[-r*.24,-r*.22],[-r*.28,r*.14]],0,cy+r*.45,c.bloom,.09,-.05);b.ball(r*.12,0,cy+r*.42,z-.13,{c:c.glow,glow:true,detail:0,s:[1,1.6,.5]})
   for(const [u,v] of [[-.65,.4],[.7,.12],[.45,.7]]){b.ball(r*.13,u*r,cy+v*r,z-.02,{c:'#ffcf7a',detail:0,s:[1,1,.5]})}break
 case 'crew': for(const [u,v,wd,hh,col] of [[-.4,-.45,.8,.55,c.metal],[.45,-.45,.7,.55,'#4cb6b0'],[-.2,.15,.75,.55,'#ffd54a'],[.55,.2,.5,.55,c.light],[.05,.7,.6,.45,'#c9808f']]){b.box(wd*r,hh*r,.09,u*r,cy+v*r,z,{c:col,bevel:.04});disc(u*r,cy+v*r,Math.min(wd,hh)*r*.22,c.deep,-.055,8)}break
 default: for(let k=0;k<4;k++)b.ring(r*(1-k*.2),.06,0,y0+H*.2,z+.04-k*.015,{c:[c.light,'#ff7583','#4cb6b0','#ffb845'][k],arc:PI,n:12,m:4})
   b.box(w*.9,.1,.08,0,y0+H*.2,z,{c:c.deep});S([[-r*.3,0],[0,r*.34],[r*.3,0],[r*.12,0],[r*.12,-r*.26],[-r*.12,-r*.26],[-r*.12,0]],0,y0+H*.18-r*.0,'#ffc93f',.07,-.06)
 }
}
