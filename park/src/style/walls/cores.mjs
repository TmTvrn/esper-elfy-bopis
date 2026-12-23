// Lift and stair towers: their doors, faces and crowns.
import {mix,PI,cos,sin,tau} from '../../core/prop-kit.mjs'
import {head,trim,crest,spandrel} from './mouldings.mjs'
import {picture} from './pictures.mjs'
import {star8,gear,moon,star5,crystal,leaf} from './ornaments.mjs'
import {rng,pal,frame,part,stamp} from './stamping.mjs'
import {toy,TOYS} from './toys-and-plants.mjs'

// ------------------------------------------------------------------ service cores
const PROUD=.04
// Disguise used for risers in each land.
const DISGUISE={tide:'trunk',star:'clock',pipe:'tank',dig:'tank',yard:'tank',market:'tank',clock:'clock',collect:'books',midway:'clock',paper:'books',cloud:'books',orchard:'trunk',crew:'tank',under:'tank'}
const SIGNAL={body:'#e9d9b4',ink:'#1d1530',up:'#ffd54a'}
// One face of a core: local x along the face, wall plane at z=0, dressing out to -.2.
function face(b,c,L,h,kind,dw,seed){
 // on the guest side only a hatch's door face wears crew blue; the other sides belong to the land they stand in
 const freight=kind==='freight'&&(!!dw||['crew','under'].includes(c.k)), body=freight?'#2c4560':c.body, frameCol=freight?'#5d7f9a':c.frame
 b.box(L,h,PROUD,0,h/2,-PROUD/2,{c:[body,mix(body,'#000000',.18)]})
 // base and cornice
 b.box(L+.08,.34,.17,0,.17,-.085,{c:freight?'#1d2a3c':c.deep,bevel:.025});b.box(L+.08,.06,.19,0,.37,-.095,{c:freight?'#ff9a52':c.metal})
 b.box(L+.1,.16,.2,0,h-.08,-.1,{c:freight?'#5d7f9a':c.frame,bevel:.04});b.box(L+.06,.06,.17,0,h-.19,-.085,{c:c.metal});b.box(L,.2,.1,0,h-.34,-.05,{c:freight?'#1d2a3c':c.deep})
 const n=Math.max(2,Math.round((L-.4)/1.1));for(let i=0;i<n;i++)b.box(.1,.12,.05,-L/2+.2+(L-.4)*(i+.5)/n,h-.33,-.12,{c:freight?'#ff9a52':c.metal})
 const half=dw?dw/2+.34:0, dh=Math.min(h-.95,freight?2.9:2.55)
 if(h>4.6){const y=3.95,hh=h-y-.55
   b.box(L,.12,.15,0,y-.06,-.075,{c:freight?'#5d7f9a':c.frame,bevel:.03});b.box(L,.04,.12,0,y-.15,-.06,{c:freight?'#ff9a52':c.metal})
   const m=Math.max(1,Math.round((L-.4)/2.2)),pw=(L-.4)/m
   for(let i=0;i<m;i++){const x=-L/2+.2+pw*(i+.5);b.box(pw-.16,hh,.05,x,y+hh/2+.07,-.06,{c:freight?'#46668a':c.frame,bevel:.012});b.box(pw-.32,hh-.16,.03,x,y+hh/2+.07,-.09,{c:freight?'#1d2a3c':c.deep})
     if(!freight){if(i%2===0)b.box(.09,hh-.36,.02,x,y+hh/2+.07,-.11,{c:mix(c.dark,c.glow,.6),glow:true});else b.box(pw-.6,.07,.02,x,y+hh/2+.07,-.11,{c:c.metal})}}}
 // panels in whatever width the door leaves
 const spans=dw?[[-L/2+.22,-half],[half,L/2-.22]]:[[-L/2+.22,L/2-.22]]
 for(const [x0,x1] of spans){
   const w=x1-x0; if(w<.45)continue
   const m=Math.max(1,Math.round(w/(freight?4.5:2.6)))
   for(let i=0;i<m;i++){
     const pw=w/m, x=x0+pw*(i+.5), ptop=Math.min(h-.62,3.4)
     if(freight){ // a ribbed apron, and a riveted plate with the Wheel stencilled on it
       const ph=ptop-2,py=(ptop+2)/2,r=Math.min(pw*.36,ph*.4),k=Math.max(2,Math.round((pw-.3)/.24))
       b.box(pw-.14,.95,.04,x,.95,-.06,{c:'#5d7f9a',bevel:.012});for(let j=0;j<k;j++)b.box(.07,.78,.035,x-(pw-.34)/2+(pw-.34)*j/(k-1),.95,-.09,{c:'#6f92ac',bevel:.008})
       b.box(pw-.14,ph,.04,x,py,-.06,{c:['#3c5876','#4c6f94'],bevel:.012})
       for(const sx of [-1,1])for(const sy of [-1,1])b.ball(.026,x+sx*(pw/2-.15),py+sy*(ph/2-.08),-.085,{c:'#c9dde0',detail:0})
       if(r>.16){b.ring(r,.028,x,py,-.085,{c:'#c9dde0',n:20,m:4});b.ring(r*.72,.014,x,py,-.085,{c:'#c9dde0',n:16,m:3});for(let j=0;j<4;j++)b.box(.026,r*1.94,.014,x,py,-.088,{c:'#c9dde0',rz:j*PI/4});for(let j=0;j<8;j++)b.box(r*.26,r*.2,.02,x+r*1.02*cos(j*PI/4),py+r*1.02*sin(j*PI/4),-.1,{c:'#ff9a52',bevel:.006});b.cyl(r*.2,.03,x,py,-.1,{c:'#ff9a52',rx:PI/2,n:8})}
       continue}
     const hw=Math.min(pw/2-.1,1.05),top=Math.min(ptop,3.3),{s,pts}=head(c,hw,top,.6),scene=hw>.55&&h>3.2&&(seed+i)%3<2
     // a blind arch, never an empty one: the land's own picture in most of them, its crest between two bands in the rest
     b.at(x,0,0,0,()=>{b.slab([[-hw,.62],[hw,.62],...pts.slice().reverse()],.03,0,0,-.055,{c:hw>.55?[mix(c.deep,c.mid,.12),mix(c.deep,c.mid,.5)]:mix(c.dark,c.deep,.35)});trim(b,c,pts,.62,-.09,.04,c.metal)
       if(scene)picture(b,c,2*hw-.16,.72,s+(top-s)*.4)
       else if(hw>.3){const y=Math.min(1.85,ptop-.6),r=Math.min(.36,hw*.42);crest(b,c,0,y,-.11,r)
         if(hw>.55)for(const [y0,k] of [[y-r-.34,1],[y+r+.34,-1]]){b.box(hw*1.5,.03,.03,0,y0,-.085,{c:c.metal});for(const q of [-.5,0,.5])b.box(.09,.09,.03,q*hw*1.1,y0+k*.09,-.085,{c:c.light,rz:PI/4,bevel:.01})}}})
     
   }
 }
 if(dw)({lift:liftDoor,stair:stairDoor,freight:freightDoor}[kind]||stairDoor)(b,c,dw,dh,h)
}
function callPlate(b,x){ // one body everywhere, at 0.9 m
 b.box(.2,.34,.07,x,.9,-.155,{c:SIGNAL.body,bevel:.015})
 b.cyl(.045,.04,x,.95,-.195,{c:SIGNAL.ink,rx:PI/2,n:8});b.cyl(.028,.05,x,.95,-.198,{c:SIGNAL.up,rx:PI/2,n:8,glow:true});b.box(.1,.03,.02,x,.82,-.198,{c:SIGNAL.ink})
}
function liftDoor(b,c,dw,dh,h){
 const hw=dw/2
 // deep surround: jambs, head and threshold
 for(const k of [-1,1]){b.box(.26,dh+.1,.2,k*(hw+.13),(dh+.1)/2,-.1,{c:c.frame,bevel:.035});b.box(.06,dh,.19,k*(hw+.01),dh/2,-.1,{c:c.metal})
   b.box(.32,.44,.22,k*(hw+.13),.22,-.11,{c:c.deep,bevel:.03})}
 b.box(dw+.56,.24,.2,0,dh+.12,-.1,{c:c.frame,bevel:.035});b.box(dw+.1,.04,.24,0,.02,-.12,{c:c.metal})
 // two leaves with a dark seam, a light lower panel and a tall slot window each
 b.box(.02,dh,.05,0,dh/2,-.065,{c:'#100a1c'})
 for(const k of [-1,1]){const x=k*(hw/2+.005),w=hw-.02
   b.box(w,dh-.02,.07,x,dh/2,-.075,{c:[mix(c.bronze,c.deep,.15),mix(c.metal,c.bronze,.35)],bevel:.01})
   b.box(w-.2,.86,.02,x,.63,-.118,{c:c.metal,bevel:.006});b.box(.14,dh-1.55,.02,k*.2,(dh+1.1)/2,-.116,{c:mix(c.dark,c.glow,.4),glow:true})
   b.box(.19,dh-1.49,.015,k*.2,(dh+1.1)/2,-.11,{c:c.metal});b.ball(.07,k*w*.62,1.55,-.125,{c:c.light,gem:true})}
 // the raised ring round the door: bronze bed with a glowing line on it
 const top=Math.min(h-.66,dh+.46),{pts}=head(c,hw+.34,top,dh*.55)
 const P=c.k==='clock'?head({...c,k:'collect'},hw+.34,top,dh*.55).pts:pts
 trim(b,c,P,.44,-.15,.075,c.bronze);trim(b,c,P,.44,-.218,.026,c.glow,true)
 // floor dial above the door
 const dy=Math.min(h-.82,top+.16), r=.3
 b.cyl(r+.05,.06,0,dy,-.18,{c:c.metal,rx:PI/2,n:10});b.cyl(r,.08,0,dy,-.182,{c:SIGNAL.body,rx:PI/2,n:10})
 for(let i=0;i<4;i++){const a=PI*(.82-i*.213);b.box(.05,.075,.02,r*.7*cos(a),dy+r*.7*sin(a),-.23,{c:SIGNAL.ink,rz:a-PI/2})}
 b.box(.035,r*.62,.025,.075,dy+.07,-.242,{c:'#e8482f',rz:-.82});b.cyl(.05,.04,0,dy,-.245,{c:SIGNAL.ink,rx:PI/2,n:8})
 callPlate(b,hw+.46)
}
function stairDoor(b,c,dw,dh,h){
 const hw=dw/2,top=Math.min(h-.6,dh+.3),{pts}=head(c,hw+.04,top,1.2)
 // dark way through, with the flight showing as lit treads
 b.slab([[-hw,0],[hw,0],...pts.slice().reverse()],.02,0,0,-.05,{c:'#0d0818'})
 for(let i=0;i<6;i++){const y=.16+i*.2,x0=-hw*.05+i*hw*.14;b.box(hw-x0,.03,.02,(x0+hw)/2,y,-.07,{c:mix(c.glow,'#0d0818',.25+i*.09),glow:true});b.box(hw-x0,.16,.015,(x0+hw)/2,y-.1,-.064,{c:mix(c.deep,c.mid,.45-i*.06)})}
 b.bar([[-hw*.05,1.05,-.1],[hw*.8,2.0,-.1]],.022,{c:c.glow,n:4,glow:true,smooth:false})
 // surround following the land's arch
 spandrel(b,pts,hw+.26,0,Math.min(h-.46,top+.14),.14,-.11,[c.frame,c.frame]);trim(b,c,pts,.36,-.19,.04,c.metal)
 // one leaf held open
 const lw=hw*.82, x=-hw+lw/2
 b.box(lw,dh-.1,.07,x,(dh-.1)/2+.03,-.12,{c:c.seat,bevel:.02});b.box(lw-.18,.62,.02,x,.47,-.165,{c:c.seatd,bevel:.006})
 b.cyl(lw*.3,.02,x,1.62,-.162,{c:mix(c.glow,c.seat,.2),glow:true,rx:PI/2,n:14});b.ring(lw*.31,.045,x,1.62,-.17,{c:c.metal,n:16,m:4})
 b.box(.03,lw*.6,.02,x,1.62,-.175,{c:c.metal});b.box(.06,.34,.06,x+lw/2-.12,1.05,-.18,{c:c.metal,bevel:.01})
 // running strip at the sill and up the jambs
 b.box(dw,.03,.2,0,.015,-.12,{c:c.glow,glow:true})
 for(const k of [-1,1])for(let i=0;i<8;i++)b.box(.04,.16,.02,k*(hw+.15),.5+i*.26,-.19,{c:c.glow,glow:true})
 crest(b,c,0,Math.min(h-.62,top+.2),-.2,.16)
}
function freightDoor(b,c,dw,dh){
 const hw=dw/2,or='#ff9a52',dk='#1d2a3c'
 for(const k of [-1,1]){b.box(.22,dh+.06,.18,k*(hw+.11),(dh+.06)/2,-.09,{c:'#5d7f9a',bevel:.04});b.box(.26,.8,.2,k*(hw+.11),.4,-.1,{c:dk,bevel:.05})}
 // roll-up slats
 b.box(dw,dh,.03,0,dh/2,-.045,{c:dk})
 const n=Math.round(dh/.2);for(let i=0;i<n;i++)b.box(dw-.04,dh/n-.025,.05,0,dh/n*(i+.5),-.075,{c:i%2?'#7d99ac':'#8faabb',bevel:.012})
 b.box(.5,.3,.02,0,1.55,-.105,{c:dk});b.box(.4,.2,.02,0,1.55,-.115,{c:'#c9dde0'})
 // chevron band over the door
 const by=dh+.24;b.box(dw+.5,.36,.14,0,by,-.07,{c:dk,bevel:.02})
 const m=Math.floor((dw+.3)/.34);for(let i=0;i<m;i++){const x=-(m-1)*.17+i*.34;for(const [s,o] of [[1,-1],[-1,1]])b.box(.09,.19,.02,x,by+o*.07,-.15,{c:or,rz:s*.75})}
 // bumper rails on stubs
 for(const k of [-1,1])for(const y of [.32,.92]){b.cyl(.05,.5,k*(hw+.42),y,-.15,{c:or,rz:PI/2,n:8});for(const s of [-1,1])b.box(.06,.08,.16,k*(hw+.42)+s*.2,y,-.08,{c:dk})}
 callPlate(b,-hw-.5)
}
function cornerPost(b,c,h,kind){
 if(kind==='trunk'){const lo=c.k==='tide'?'#4a2c3c':'#62412f',hi=c.k==='tide'?'#a87868':'#b88660'
   b.bar([[0,0,0],[.02,h*.3,.01],[-.02,h*.65,-.01],[0,h,0]],t=>.19-.07*t+.025*sin(t*13),{c:[lo,hi],seg:9});return}
 const freight=kind==='freight'
 b.box(.34,.5,.34,0,.25,0,{c:freight?'#1d2a3c':c.deep,bevel:.05})
 b.box(.24,h-.5,.24,0,.5+(h-.5)/2,0,{c:freight?'#5d7f9a':c.frame,bevel:.05})
 b.box(.31,.2,.31,0,h-.1,0,{c:freight?'#ff9a52':c.metal,bevel:.04})
 if(freight)for(let i=0;i<3;i++)b.box(.27,.12,.27,0,.7+i*.26,0,{c:'#ff9a52'})
 else{b.box(.29,.07,.29,0,1.05,0,{c:c.metal});b.box(.29,.07,.29,0,h-.62,0,{c:c.metal})
   // every side carries a sunk strip and a row of studs, so the post still reads from half a metre
   b.around(4,()=>{b.box(.14,h-1.95,.02,0,(h+.43)/2,-.118,{c:[c.deep,c.body]});for(const s of [-1,1])b.box(.014,h-1.95,.03,s*.075,(h+.43)/2,-.12,{c:c.metal});for(let y=1.4;y<h-.8;y+=.42)b.box(.055,.055,.02,0,y,-.13,{c:c.metal,rz:PI/4})})}
}
// The silhouette over the shops. Footprint w x d (local centre), base at y=0.
function crownTop(b,c,w,d){
 const r=Math.min(w,d)/2*.92
 const drum=(n,R,hh,y,col,o={})=>b.cyl(R,hh,0,y,0,{c:col,n,...o})
 b.box(w+.04,.14,d+.04,0,.07,0,{c:c.body,bevel:.04})
 const finial=(y,x=0)=>{switch(c.k){
   case 'tide': b.ball(.2,x,y+.18,0,{c:c.pop,gem:true,s:[1,1.5,1]});break
   case 'star': for(const ry of [0,PI/2])b.slab(star8(.42,.16),.06,x,y+.36,0,{c:c.pop,ry});break
   case 'clock': gear(b,x,y+.3,0,.3,10,.05,c.metal,c.deep,.09);break
   case 'midway': b.cyl(.02,.5,x,y+.2,0,{c:c.metal,n:5});b.tri([x,y+.46,0],[x,y+.26,0],[x+.4,y+.36,0],{c:c.pop});b.tri([x,y+.46,0],[x+.4,y+.36,0],[x,y+.26,0],{c:c.pop});break
   case 'cloud': b.slab(moon(.34),.1,x,y+.32,0,{c:c.glow,glow:true,rz:-.3});break
   case 'paper': b.slab(star5(.32,.14),.08,x,y+.3,0,{c:'#e8482f'});break
   default: b.cyl(.04,.2,x,y+.1,0,{c:c.metal,n:6});b.ball(.14,x,y+.3,0,{c:c.glow,glow:true,detail:0})
 }}
 switch(c.k){
 case 'tide': drum(8,r*.8,.3,.29,c.frame);b.lathe([[r*.8,0],[r*.9,.3],[r*.7,.65],[r*.3,.95],[.04,1.3]],0,.44,0,{c:[c.seat,mix(c.seat,'#8ff0e8',.4)],n:8})
   b.around(8,()=>b.bar([[0,.3,-r*.82],[0,.75,-r*1.02],[0,1.15,-r*.7],[0,1.0,-r*.62]],t=>.06-.04*t,{c:c.metal,n:4,seg:8}));finial(1.68);break
 case 'star': for(const [k,y] of [[.92,.29],[.66,.59],[.42,.89]])b.box(w*k,.3,d*k,0,y,0,{c:k===.66?c.frame:c.mid,bevel:.06}),b.box(w*k+.06,.05,d*k+.06,0,y+.15,0,{c:c.metal})
   for(const x of [-1,1])for(const z of [-1,1])b.box(.12,.55,.12,x*w*.4,.42,z*d*.4,{c:c.metal,bevel:.03});finial(1.05);break
 case 'pipe': case 'yard': case 'crew': case 'under': { const col=c.k==='crew'?c.metal:c.k==='under'?c.frame:c.k==='yard'?c.seat:c.bronze
   for(const x of [-1,1])for(const z of [-1,1])b.box(.1,.5,.1,x*r*.55,.39,z*r*.55,{c:c.deep})
   drum(10,r*.82,.85,1.05,col);for(const y of [.72,1.38])drum(10,r*.87,.09,y,c.metal);b.lathe([[r*.86,0],[r*.5,.22],[.05,.36]],0,1.47,0,{c:c.k==='yard'?c.seatd:c.frame,n:10});finial(1.78)
   b.bar([[r*.82,1.0,0],[r*.98,1.0,0],[r*.98,.14,0]],.07,{c:c.metal,n:6,smooth:false});break}
 case 'dig': for(const x of [-1,1])for(const z of [-1,1])b.box(.16,1.2,.16,x*r*.62,.72,z*r*.62,{c:'#a3653a',bevel:.03,rz:x*.08})
   for(const z of [-1,1])b.box(r*1.6,.16,.16,0,1.36,z*r*.62,{c:'#6d4226',bevel:.03});for(const x of [-1,1])b.box(.16,.16,r*1.7,x*r*.55,1.5,0,{c:'#a3653a',bevel:.03})
   for(const z of [-1,1]){b.ring(.34,.05,0,1.05,z*r*.62,{c:c.metal,n:12,m:4});for(let i=0;i<3;i++)b.box(.04,.66,.04,0,1.05,z*r*.62,{c:c.metal,rz:i*PI/3})}
   for(const [u,l,a,col] of [[0,1.0,0,c.light],[-.4,.65,.5,c.pop],[.4,.7,-.5,c.mid]])crystal(b,u*r,.14,0,.2,l,col,a);break
 case 'market': case 'midway': { const two=c.k==='midway'?['#e9d3a6',c.seat]:['#f6e0b0',c.seat]
   for(const x of [-1,1])for(const z of [-1,1])b.cyl(.06,.5,x*r*.66,.39,z*r*.66,{c:c.metal,n:6})
   for(let i=0;i<12;i++){const a=i*tau/12,q=(i+1)*tau/12,R=r*1.02,p=j=>[R*sin(j),.62,-R*cos(j)];b.tri(p(a),p(q),[0,1.55,0],{c:two[i%2]});b.tri([R*sin(a),.62,-R*cos(a)],[R*sin((a+q)/2),.44,-R*cos((a+q)/2)],[R*sin(q),.62,-R*cos(q)],{c:two[(i+1)%2]})}
   drum(12,r*1.02,.04,.62,c.metal);finial(1.52);break}
 case 'clock': drum(8,r*.78,.55,.41,c.frame);for(let i=0;i<8;i++){const a=i*PI/4;b.box(.09,.62,.09,r*.8*sin(a),.44,r*.8*cos(a),{c:c.metal})}
   b.lathe([[r*.92,0],[r*.86,.28],[r*.6,.55],[r*.26,.72],[.05,.8]],0,.68,0,{c:[c.seatd,c.frame],n:8});drum(8,r*.95,.08,.7,c.metal);finial(1.46);break
 case 'collect': drum(8,r*.66,.45,.36,c.frame);b.ball(r*.72,0,.95,0,{c:'#cfeaff',glass:true,n:10,s:[1,1.05,1]});b.lathe([[0,0],[.3,.1],[.18,.35],[.0,.5]],0,.6,0,{c:c.glow,glow:true,n:6})
   for(let i=0;i<4;i++)b.ring(r*.73,.03,0,.95,0,{c:c.metal,ry:i*PI/4,n:16,m:3});drum(8,r*.7,.08,.6,c.metal);finial(1.68);break
 case 'paper': for(const [k,y] of [[1,.14],[.66,.8]]){const hw=w/2*k,hd=d/2*k,t=y+.55,ex=.14
     const P=[[-hw-ex,y,-hd-ex],[hw+ex,y,-hd-ex],[hw+ex,y,hd+ex],[-hw-ex,y,hd+ex]],Q=[[-hw*.5,t,-hd*.5],[hw*.5,t,-hd*.5],[hw*.5,t,hd*.5],[-hw*.5,t,hd*.5]]
     for(let i=0;i<4;i++){const j=(i+1)%4,col=i%2?'#c9ae84':'#f3e2bd';b.tri(P[i],P[j],Q[j],{c:col});b.tri(P[i],Q[j],Q[i],{c:col})}
     b.tri(Q[0],Q[1],Q[2],{c:'#e8482f'});b.tri(Q[0],Q[2],Q[3],{c:'#e8482f'});b.box(2*hw+2*ex,.07,2*hd+2*ex,0,y,0,{c:'#e8482f'})}
   finial(1.3);break
 case 'cloud': for(const [x,y,z,R] of [[-.45,.4,-.2,.62],[.4,.42,.15,.66],[0,.78,0,.7],[-.2,.34,.45,.5],[.3,.3,-.45,.5]])b.ball(R*r,x*r,y,z*r,{c:'#f2dfd0',detail:1,s:[1.1,.8,1]});finial(1.25);break
 case 'orchard': { const R=r*.95;for(let i=0;i<4;i++)b.at(0,0,0,i*PI/4,()=>b.bar([[-R,.14,0],[-R*.82,.95,0],[0,1.45,0],[R*.82,.95,0],[R,.14,0]],.05,{c:'#8a6a45',n:5,seg:12}))
   b.lathe([[R*.96,0],[R*.85,.6],[R*.55,1.05],[.03,1.28]],0,.14,0,{c:'#bfeee0',glass:true,n:8})
   b.cyl(.06,.6,0,.44,0,{c:'#62412f',n:6});for(let k=0;k<10;k++)b.at(0,0,0,k*tau/10,()=>leaf(b,0,.7,0,r*.7,(k%3)*.5+.3,k%2?c.leaf2:c.leaf,.18))
   b.ball(.18,0,.95,0,{c:c.bloom,detail:1,s:[1,1.3,1]});finial(1.45);break}
 default: finial(.14)
 }
}
// Riser disguises: one face of the box.
function disguise(b,c,L,h,how,seed){
 const R=rng(seed)
 b.box(L,h,PROUD,0,h/2,-PROUD/2,{c:c.deep})
 if(how==='tank'){
   const col=c.k==='crew'?'#5d7f9a':c.k==='under'?c.mid:c.k==='market'?'#a8683a':c.k==='dig'?'#8a5436':c.bronze
   const n=Math.max(3,Math.round(L/.7));for(let i=0;i<n;i++){const w=L/n;b.cyl(w*.54,h-.5,-L/2+w*(i+.5),.25+(h-.5)/2,-.01,{c:i%2?col:mix(col,'#ffffff',.13),n:8,s:[1,1,.3]})}
   for(const y of [.55,h*.38,h*.68,h-.4]){b.box(L+.08,.11,.19,0,y,-.095,{c:c.metal,bevel:.03});for(const k of [-1,1])b.ball(.03,k*L*.3,y,-.2,{c:c.deep,detail:0})}
   b.box(L+.06,.25,.2,0,.125,-.1,{c:c.deep,bevel:.04});b.box(L+.06,.25,.2,0,h-.125,-.1,{c:c.frame,bevel:.05})
   b.cyl(.24,.08,0,h*.53,-.15,{c:c.metal,rx:PI/2,n:12});b.cyl(.18,.09,0,h*.53,-.152,{c:'#fff1c4',rx:PI/2,n:12});b.box(.02,.15,.01,.04,h*.53+.05,-.2,{c:'#c0392b',rz:-.6})
   if(seed%3!==1){for(const k of [-1,1])b.box(.04,h-.4,.04,-L*.26+k*.16,(h-.4)/2+.2,-.175,{c:c.deep});for(let y=.5;y<h-.3;y+=.32)b.box(.32,.035,.035,-L*.26,y,-.175,{c:c.metal})}
   b.bar([[L*.32,.4,-.18],[L*.32,h*.3,-.18]],.035,{c:c.pop,n:5});b.ring(.12,.022,L*.32,1.0,-.19,{c:c.pop,n:10,m:4})
 }else if(how==='trunk'){
   // bark, not cloth: ridges of uneven girth that pinch and swell, broken by knots and limbs
   const lo=c.k==='tide'?'#4a2c3c':'#62412f',hi=c.k==='tide'?'#a87868':'#b88660'
   b.box(L,h,.02,0,h/2,-.05,{c:'#2a1822'})
   const n=Math.max(3,Math.round(L/.6));for(let i=0;i<n;i++){const w=L/n,x=-L/2+w*(i+.5),j=(R()-.5)*.3,fat=.34+R()*.2
     b.bar([[x+j*.3,.02,-.07],[x+j,h*(.22+R()*.12),-.06],[x-j*.6,h*(.5+R()*.12),-.07],[x+j*.8,h*(.74+R()*.1),-.05],[x,h-.05,-.04]],t=>w*(fat+.14*sin(t*11+i*2)-.1*t),{c:i%2?[lo,hi]:[lo,mix(hi,lo,.4)],seg:12})
     if(i%2===0)b.bar([[x,.8,-.07],[x+j,.25,-.13],[x+j*2,.02,-.16]],t=>w*(.42-.22*t),{c:lo,n:5,seg:4})}
   for(const [k,y] of [[-1,h*.5],[1,h*.68]]){const x=k*L*.3;b.bar([[x*.3,y-.5,-.08],[x,y-.1,-.14],[x+k*.22,y+.3,-.16]],t=>.12-.07*t,{c:hi,seg:6})
     for(let q=0;q<5;q++)leaf(b,x+k*.22,y+.32,-.18-q*.006,.34,(q-2)*.75,q%2?c.leaf2:c.leaf,.2)}
   for(const k of [-1,0,1]){const x=k*L*.33;b.bar([[x*.6,1.25,-.07],[x,.45,-.11],[x*1.25,.1,-.14],[x*1.4,0,-.16]],t=>.17-.11*t,{c:hi,n:6,seg:8})}
   for(let k=0;k<3;k++){const x=(R()-.5)*L*.6,y=1+k*1.15+R()*.3;if(y>h-.6)break
     if(k===1){b.ball(.24,x,y,-.1,{c:'#140c22',detail:1,s:[.8,1.3,.3]});b.ring(.22,.055,x,y,-.14,{c:hi,n:12,m:4,s:[.85,1.35,1]});b.ball(.06,x,y-.12,-.17,{c:c.glow,glow:true,detail:0})}
     else{for(let i=0;i<3;i++){const yy=y+i*.2,xx=x+(i-1)*.14;b.cyl(.14-i*.02,.05,xx,yy,-.14,{c:c.bloom,n:8,s:[1,1,.5]});b.cyl(.04,.08,xx,yy-.05,-.11,{c:'#e9d3a6',n:6})}}}
   for(let i=0;i<Math.round(L*6);i++)leaf(b,-L/2+L*R(),h-.1-R()*.45,-.12-R()*.07,.26+R()*.2,PI+(R()-.5)*2,R()>.5?c.leaf2:c.leaf,.17)
 }else if(how==='books'){
   const wood=['#4a2b36','#62412f'];b.box(L+.06,.34,.2,0,.17,-.1,{c:wood[0],bevel:.03});b.box(L+.06,.18,.2,0,h-.09,-.1,{c:wood[1],bevel:.04})
   for(const k of [-1,1])b.box(.12,h-.5,.18,k*(L/2-.06),.34+(h-.52)/2,-.09,{c:wood[1],bevel:.02})
   const sh=Math.floor((h-.55)/.62),gh=(h-.52)/sh
   for(let j=0;j<sh;j++){const y=.34+gh*j;b.box(L-.2,.06,.19,0,y+.03,-.095,{c:wood[1]})
     let x=-L/2+.16;while(x<L/2-.22){const w=.13+R()*.13,hh=gh*(.55+R()*.33),col=['#e8482f','#434184','#f3e2bd','#2f8a8a','#e8c57c','#8f2742'][R()*6|0]
       if(R()<.1){toy(b,R()*8|0,x+.16,y+.06,-.11,1.1,TOYS[R()*9|0],'#2a1d3d');x+=.34;continue}
       const f=-.14-R()*.04,a=y+.06,t=a+hh
       b.tri([x,a,f],[x+w,a,f],[x+w,t,f],[x,a,f],[x+w,t,f],[x,t,f],{c:col});b.tri([x,t,f],[x+w,t,f],[x+w,t,-.04],[x,t,f],[x+w,t,-.04],[x,t,-.04],{c:mix(col,'#000000',.3)});x+=w+.014}}
 }else{ // clock tower: rusticated shaft and a lit dial near the top
   for(let j=0;j<Math.floor((h-2)/.42);j++)b.box(L-.1,.36,.1,0,.62+j*.42,-.05,{c:j%2?c.body:c.frame,bevel:.025})
   b.box(L+.08,.34,.2,0,.17,-.1,{c:c.deep,bevel:.04});b.box(L+.08,.16,.2,0,h-.08,-.1,{c:c.frame,bevel:.04})
   const r=Math.min(L*.4,.72),y=h-.3-r
   b.box(L-.04,2*r+.2,.07,0,y,-.07,{c:c.deep});b.ring(r,.07,0,y,-.13,{c:c.metal,n:24,m:5});b.cyl(r,.05,0,y,-.105,{c:mix(c.glow,'#ffffff',.3),glow:true,rx:PI/2,n:24})
   for(let i=0;i<12;i++){const a=i*PI/6;b.box(.04,i%3?.08:.15,.015,r*.8*cos(a),y+r*.8*sin(a),-.14,{c:c.deep,rz:a-PI/2})}
   b.box(.055,r*.5,.02,-r*.16,y+r*.14,-.155,{c:c.deep,rz:.85});b.box(.035,r*.75,.02,r*.2,y+r*.2,-.17,{c:c.deep,rz:-.8});b.cyl(.06,.04,0,y,-.18,{c:c.metal,rx:PI/2,n:8})
   const {pts}=head(c,Math.min(L*.3,.5),2.1,.6);b.slab([[pts[0][0],.62],[pts.at(-1)[0],.62],...pts.slice().reverse()],.02,0,0,-.11,{c:'#0d0818'});trim(b,c,pts,.62,-.13,.045,c.metal)
   b.box(.04,.7,.02,0,1.45,-.135,{c:c.metal});b.cyl(.16,.04,0,1.05,-.15,{c:c.metal,rx:PI/2,n:12})
 }
}
function doorMap(doors){
 const out={}; if(!doors)return out
 if(Array.isArray(doors))for(const d of doors){if(typeof d==='string')out[d]=true;else if(Array.isArray(d))out[d[0]]=d[1]||true;else out[d.side||d.s]=d.w||d.width||true}
 else Object.assign(out,doors)
 return out
}
export function core({land,level='0',y=0,h=5.5,box:[x,z,w,d],kind='riser',doors,tag='',crown=true}){
 const c=pal(land),pile=c.k+'|'+level,H=Math.round(h*10)/10,D=doorMap(doors),seed=[...String(tag)].reduce((n,ch)=>n*31+ch.charCodeAt(0)|0,7)&255
 const sides={S:[[x,z],[x+w,z]],E:[[x+w,z],[x+w,z+d]],N:[[x+w,z+d],[x,z+d]],W:[[x,z+d],[x,z]]}; let tris=0
 for(const [side,[a,b]] of Object.entries(sides)){
   const F=frame(a,b),[mx,mz]=F.at(F.L/2),L=Math.round(F.L*10)/10
   let dw=D[side]; if(dw===true)dw={lift:1.8,stair:2.2,freight:2.4}[kind]||1.2; if(dw)dw=Math.round(Math.min(dw,F.L-(kind==='stair'?.7:1.15))*10)/10
   const how=DISGUISE[c.k]
   const g=kind==='riser'?part(`r|${c.k}|${L}|${H}|${seed%3}`,q=>disguise(q,c,L,H,how,seed%3+2))
     :part(`f|${c.k}|${kind}|${L}|${H}|${dw||0}|${seed%3}`,q=>face(q,c,L,H,kind,dw||0,seed%3))
   tris+=stamp(g,pile,mx,y,mz,F.ang,F.L/L)
 }
 const post_=kind==='riser'&&DISGUISE[c.k]==='trunk'?'trunk':kind==='freight'&&!['crew','under'].includes(c.k)?'lift':kind
 const P=part(`cp|${c.k}|${post_}|${H}`,q=>cornerPost(q,c,H,post_),true,false)
 for(const [px,pz] of [[x,z],[x+w,z],[x+w,z+d],[x,z+d]])tris+=stamp(P,pile,px,y,pz)
 if(crown){
   // long boxes (stairs) get one crown in the middle rather than a stretched one
   const cw=Math.min(w,d*1.25),cd=Math.min(d,w*1.25)
   const tree=kind==='riser'&&DISGUISE[c.k]==='trunk'
   const K=part(`cr|${c.k}|${kind==='freight'?'f':tree?'t':''}|${cw.toFixed(1)}|${cd.toFixed(1)}`,q=>kind==='freight'?freightCrown(q,cw,cd):tree?canopy(q,c,cw,cd):crownTop(q,c,cw,cd),false,false)
   tris+=stamp(K,pile,x+w/2,y+h,z+d/2)
   // a long box keeps a flat lid either side of the crown
   if(Math.max(w,d)>Math.min(w,d)*1.25)tris+=stamp(part(`lid|${c.k}|${w}|${d}`,q=>q.box(w,.1,d,0,.05,0,{c:c.deep}),false,false),pile,x+w/2,y+h,z+d/2)
 }
 return tris
}
function canopy(b,c,w,d){
 const R=rng(5),r=Math.max(w,d)/2
 for(let i=0;i<5;i++){const a=i*tau/5;b.bar([[0,0,0],[cos(a)*r*.45,.45,sin(a)*r*.45],[cos(a)*r*.8,.7,sin(a)*r*.8]],t=>.15-.09*t,{c:'#62412f',n:5,seg:6})}
 for(const [x,y,z,q] of [[0,1.2,0,.8],[-.75,.82,-.15,.55],[.72,.9,.2,.6],[.1,.8,-.75,.55],[-.15,.85,.75,.55],[.35,1.6,-.1,.5]])b.ball(q*r*.75,x*r,y,z*r,{c:[c.leaf,c.leaf2],detail:0,s:[1.15,.7,1.15]})
 for(let i=0;i<16;i++){const a=R()*tau,q=r*(.55+R()*.55);leaf(b,cos(a)*q,.55+R()*.95,sin(a)*q-.1,.3,PI+(R()-.5)*2.4,R()>.5?c.leaf2:c.leaf,.18)}
 for(let i=0;i<9;i++){const a=i*tau/9;b.ball(.09,cos(a)*r*.86,.75+(i%3)*.3,sin(a)*r*.86,{c:c.bloom,detail:0})}
}
function freightCrown(b,w,d){ // a quiet winch head, no lamp to draw a queue
 b.box(w*.9,.3,d*.9,0,.15,0,{c:'#2c4560',bevel:.08})
 for(const x of [-1,1]){b.box(.14,.7,.14,x*w*.28,.6,0,{c:'#5d7f9a',bevel:.03});b.box(.1,.1,d*.6,x*w*.28,.5,0,{c:'#1d2a3c'})}
 b.cyl(.3,w*.5,0,.95,0,{c:'#ff9a52',rz:PI/2,n:10});for(const x of [-1,1])b.cyl(.4,.08,x*w*.22,.95,0,{c:'#1d2a3c',rz:PI/2,n:10})
 b.box(w*.72,.12,.12,0,1.38,0,{c:'#ff9a52',bevel:.03})
}
