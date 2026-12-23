// Orchard Trail, the outdoor land of the Attic: a rock gate, the stone giant that holds a small mountain, a cooled lava path,
// the camp under Twinmoon Ridge and the lookout over the train. Plan coordinates, floor at 12.08.
import {LANDS} from '../../style/lands.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {solid,lit,glass,mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import * as T from 'three'
import {Gem,hash,ramp,smooth,lerp,leafBlade,bell} from '../../building/spring.mjs'
import {mass,shard,SAND,RIDGE,BASALT} from '../../core/rock-geometry.mjs'
const F=12.08,GOLD='#e8ae48',BARK='#7a5238'
const GREEN=['#1f7f5c','#2f9a68','#5fbf6e','#23705c']
// The modules paint every metal part in brass. Here it becomes the metal of the land it stands in; round the spring it stays brass.
const line=c=>new T.Color(c),BRASS=[line('#8d5a2b'),line('#e8ae48')],OWN=Object.fromEntries(['cloud','paper','orchard'].map(k=>[k,LANDS[k].metal.map(line).reverse()]))
const landAt=(x,z)=>Math.hypot(x,z-28)<17.2?null:x>-9.1&&x<22&&z<12.7?'paper':x<(z<17?-9.1:-13.7)?'cloud':'orchard'
function metals(g){const P=g.attributes.position.array,C=g.attributes.color.array,[a,b]=BRASS,d=[b.r-a.r,b.g-a.g,b.b-a.b],q=d[0]**2+d[1]**2+d[2]**2
 for(let i=0;i<P.length;i+=3){const v=[C[i]-a.r,C[i+1]-a.g,C[i+2]-a.b],t=(v[0]*d[0]+v[1]*d[1]+v[2]*d[2])/q;if(t<-.01||t>1.01||Math.hypot(v[0]-t*d[0],v[1]-t*d[1],v[2]-t*d[2])>.004)continue
  const k=landAt(P[i],-P[i+2]);if(!k)continue;const [e,f]=OWN[k];C[i]=e.r+(f.r-e.r)*t;C[i+1]=e.g+(f.g-e.g)*t;C[i+2]=e.b+(f.b-e.b)*t}}
export function put(b,name,level='2',ground=false){const g=b.done(ground);for(const [k,m] of [['solid',solid],['glow',lit],['glass',glass]])if(g[k]){if(k==='solid'&&level==='2')metals(g[k]);const o=new T.Mesh(g[k],m);o.name=name;ctx.group('trail'+level).add(o)}}
export const rocks=(g,name)=>ctx.group('trail2').add(g.mesh(solid,name))
export function tuft(b,x,y,z,s,seed,n=6){for(let i=0;i<n;i++)leafBlade(b,[x+(hash(seed,i)-.5)*.2*s,y,z+(hash(seed,i+7)-.5)*.2*s],hash(seed,i+3)*tau,(.38+.3*hash(seed,i+20))*s,.085*s,GREEN[i%4],.7)}
export function bloom(b,x,y,z,s,c){b.bar([[x,y,z],[x+.03*s,y+.2*s,z]],.012*s,{c:'#3f8f5a',n:4,seg:2});for(let j=0;j<5;j++){const a=tau*j/5;b.ball(.055*s,x+.03*s+.055*s*cos(a),y+.22*s,z+.055*s*sin(a),{c,s:[1.15,.6,1.15],gem:true})}b.ball(.035*s,x+.03*s,y+.24*s,z,{c:'#ffe28a',glow:true,detail:0})}
export function vine(b,x,y,z,l,seed,dx=0,dz=0){const n=Math.ceil(l/.16);for(let i=0;i<n;i++){const u=i/n;b.ball(.085-.045*u,x+.04*sin(i*1.9+seed)+dx*u,y-i*.16,z+.04*cos(i*1.3+seed)+dz*u,{c:i%4===3?'#ff93c0':GREEN[(i+Math.floor(seed))%4],s:[1.15,1.5,.7],gem:true})}}

// ---- the giant --------------------------------------------------------------------------------------------------------
function giant(){
 const g=new Gem(),b=builder(),ang=-.62                      // looks south-west, to the gate and the lifts
 g.at(28.8,F,30.6,ang,()=>b.at(28.8,F,30.6,ang,()=>{
   // Seated body: hips, belly, chest and a great rounded back. Front is -z.
   mass(g,[0,.62,.55],[1.75,.72,1.25],{seed:3,detail:3});mass(g,[0,1.75,.62],[1.5,1.2,1.15],{seed:9,detail:3});mass(g,[0,2.75,.62],[1.72,1.05,1.1],{seed:14,detail:3,step:.09});mass(g,[.05,3.5,.85],[1.35,.8,.95],{seed:21,detail:2,lift:.05})
   // head hangs forward, heavy brow, small jaw
   mass(g,[.12,3.12,-.62],[.86,.72,.7],{seed:31,detail:3,band:.24,lift:.07,step:.045});mass(g,[.12,2.62,-.82],[.56,.32,.48],{seed:33,detail:2,lift:.1,step:.04});mass(g,[.12,3.5,-1],[.82,.2,.36],{seed:35,detail:2,lift:.13,step:.05,pitch:.2});mass(g,[.12,2.98,-1.34],[.17,.22,.16],{seed:37,detail:1,lift:.16})
   for(const s of [-1,1]){mass(g,[.12+s*.84,3.02,-.5],[.2,.36,.3],{seed:40+s,detail:1});mass(g,[.12+s*.47,2.82,-1.12],[.27,.2,.2],{seed:44+s,detail:1,lift:.12,step:.02})}
   // mane of tilted slabs from the brow over the back
   for(let r=0;r<5;r++)for(let i=0;i<5-(r>3);i++){const u=(i-(r>3?1.5:2))/2,y=3.62+.42*Math.min(r,2)-.32*Math.max(0,r-2),z=-.95+r*.52,x=.1+u*(1+.16*r);shard(g,[x*.8,y-.12*u*u,z],[x*1.15+.1*u,y+.72-.42*u*u-.08*r,z+.78],.52,.24,{seed:r*7+i,lift:.02+.08*hash(r,i)})}
   // near arm: shoulder, forearm, open palm held low in front
   mass(g,[-1.62,2.75,.2],[.78,.72,.74],{seed:51,step:.1});mass(g,[-1.98,1.85,-.32],[.6,.86,.6],{seed:53,pitch:-.25});mass(g,[-1.72,1,-1.12],[.62,.55,.86],{seed:55,turn:-.45});mass(g,[-1.05,.72,-1.72],[.62,.42,.6],{seed:57,turn:-.5})
   mass(g,[-.32,.55,-1.92],[1,.36,.78],{seed:59,detail:3,step:.05,lift:.06})
   for(const [x,z,t,l] of [[.62,-1.5,.35,.62],[.72,-1.92,.1,.7],[.6,-2.34,-.18,.64],[.28,-2.62,-.6,.5]]){mass(g,[x,.56,z],[l*.62,.24,.21],{seed:x*50|0,turn:t,lift:.1,step:.05});mass(g,[x+l*.62*cos(t),.82,z+l*.4*sin(t)],[.22,.36,.2],{seed:z*70|0,detail:1,lean:.25,lift:.14,step:.04})}
   mass(g,[-.72,.86,-1.28],[.24,.46,.24],{seed:77,detail:1,lean:.4,lift:.12})                // thumb
   // far arm rests on the knee
   mass(g,[1.66,2.72,.2],[.76,.7,.72],{seed:61,step:.1});mass(g,[2,1.95,-.35],[.54,.74,.56],{seed:63,pitch:-.35});mass(g,[1.72,1.42,-1],[.52,.46,.66],{seed:65,turn:.35})
   for(let i=0;i<4;i++)mass(g,[1.36+i*.25,1.24-.03*i,-1.58+.05*i],[.14,.3,.2],{seed:67+i,detail:1,lift:.12})
   mass(g,[1.5,.72,-.62],[.7,.68,1.05],{seed:71,turn:.2});mass(g,[1.55,.3,-1.62],[.5,.3,.62],{seed:73,turn:.15});mass(g,[-1.45,.5,-.1],[.66,.5,.9],{seed:75,turn:-.3})
   for(let i=0;i<4;i++)mass(g,[1.22+i*.22,.18,-2.14+.06*Math.abs(i-1.5)],[.13,.16,.16],{seed:80+i,detail:1,lift:.1})
   // blue eyes under heavy lids, looking at the mountain in the hand
   for(const s of [-1,1]){const x=.12+s*.4,y=3.2,z=-1.23;b.ball(.185,x,y,z,{c:'#2a1a2c',s:[1.2,.85,.5],detail:2});b.ball(.145,x-.02,y-.02,z-.06,{c:'#eafcff',glow:true,s:[1.15,.8,.5],detail:2});b.ball(.1,x-.05,y-.045,z-.115,{c:'#3f9ee8',glow:true,s:[1,.95,.4],detail:2});b.ball(.055,x-.06,y-.05,z-.15,{c:'#142045',s:[1,1,.4],detail:1});b.ball(.022,x-.03,y,z-.172,{c:'#ffffff',glow:true});mass(g,[x,y+.13,z-.03],[.24,.08,.17],{seed:90+s,detail:1,lift:.1,lean:-s*.22,step:.01});b.ball(.15,x,y-.17,z+.01,{c:'#b9835a',s:[1.2,.35,.6]})}
   b.bar([[-.16,2.6,-1.29],[.12,2.64,-1.33],[.4,2.58,-1.28]],.028,{c:'#4a2b26',n:5})
   // straps, belt with pouches, and a woven sash
   b.bar([[-1.42,1.5,-.15],[-.8,1.42,-.55],[0,1.38,-.66],[.8,1.42,-.55],[1.42,1.5,-.15]],.13,{c:['#4b2c28','#8a5238'],n:6});for(const [x,z] of [[-.82,-.7],[.82,-.7],[1.2,-.5]])b.chamfer(.34,.36,.2,x,1.3,z,{c:['#6d3f30','#b06c44'],r:.05});b.ball(.17,0,1.4,-.82,{c:GOLD,gem:true,s:[1,1.1,.5]})
   b.bar([[1.35,3.3,-.25],[.9,2.5,-.72],[.3,1.7,-.72],[-.2,1.4,-.72]],.1,{c:['#5a332c','#96583a'],n:5});b.slab([[-.2,.0],[.2,.0],[.3,-.72],[0,-.98],[-.3,-.72]],.07,.02,1.3,-.8,{c:'#7f3b3e'});for(let i=0;i<4;i++)b.box(.42-.02*i,.05,.02,.02,1.12-i*.17,-.845,{c:i%2?'#e2a34e':'#d8c49a'})
   // the small mountain in the palm, with meadow and seedlings
   const peak=(x,y,z,r,h,s)=>{const n=8,R=[[1,0],[.72,.28],[.42,.62],[0,1]],pt=(k,i)=>{const [q,u]=R[k],a=tau*(i+.4*hash(k,s))/n,j=1+.22*(hash(i%n,k+s)-.5);return [x+r*q*j*cos(a),y+h*u*(1+.12*(hash(i%n+3,k+s)-.5)*(k<3)),z+r*q*j*sin(a)]}
     for(let k=0;k<3;k++)for(let i=0;i<n;i++){const c=k===2?['#d9d0f5','#ffffff']:k===1?['#7f6bc4','#b7a2ec']:['#54409a','#8a72c8'],ink=(nn,p,q)=>new T.Color(mix(c[0],c[1],Math.max(0,Math.min(1,.45+.5*nn.y-.4*nn.x+(q-.5)*.3))));g.quad(pt(k,i),pt(k+1,i),pt(k+1,i+1),pt(k,i+1),ink)}}
   peak(-.3,.86,-1.9,.55,.82,2);peak(.12,.84,-2.02,.36,.46,5);peak(-.72,.85,-1.98,.33,.4,8)
   for(let i=0;i<26;i++){const a=tau*i/26,x=-.3+cos(a)*(.72+.16*hash(i)),z=-1.92+sin(a)*(.5+.1*hash(i,2));b.ball(.11,x,.88,z,{c:GREEN[i%4],s:[1.3,.6,1.1],detail:0});if(i%2)bloom(b,x,.9,z,.8+.4*hash(i,3),['#ff9ac8','#ffffff','#c7a0ff'][i%3])}
   // moss, flowers and a sapling on the shoulders
   for(let i=0;i<46;i++){const s=i%2?1:-1,a=hash(i)*tau,r=hash(i,2)*.62,x=s*(1.5+.1*hash(i,4))+r*cos(a),z=.25+r*sin(a),y=3.36-.55*r*r+.05*hash(i,5);b.ball(.14+.08*hash(i,6),x,y-.02,z,{c:GREEN[(i>>1)%4],s:[1.3,.5,1.2],detail:0});if(i%3===0)bloom(b,x,y+.04,z,1.1,i%9?'#c7a0ff':'#ff9ac8')}
   for(let i=0;i<8;i++)vine(b,-2.2-.12*hash(i),2.7+.3*hash(i,3),-.3+i*.12,.5+.7*hash(i,8),i)
   b.bar([[1.5,3.3,.4],[1.6,3.8,.42],[1.5,4.25,.4]],t=>.07-.03*t,{c:BARK});for(let i=0;i<5;i++){const a=tau*i/5;b.ball(.26,1.5+.24*cos(a),4.3+.1*(i%2),.4+.24*sin(a),{c:i%2?'#ff9ac8':'#ffc9e0',s:[1,.75,1],detail:0})}
   // A small guide stands on the fingertips: pod body, two eyes on stalks, a leaf coat and a brass spyglass.
   b.at(.84,1.16,-2.02,.7,()=>{
     b.lathe([[.05,0],[.17,.05],[.24,.2],[.19,.42],[.1,.56],[0,.6]],0,.1,0,{n:9,c:['#dff0a0','#8fc65a']});for(const s of [-1,1]){b.ball(.08,s*.1,.05,-.05,{c:'#5f9a44',s:[1,.6,1.5]});b.bar([[s*.18,.42,-.02],[s*.3,.4,-.14],[s*.16,.5,-.3]],.035,{c:'#8fc65a',n:5})
       b.bar([[s*.07,.66,-.02],[s*.12,.8,-.04]],.03,{c:'#8fc65a',n:5,seg:2});b.ball(.095,s*.13,.87,-.06,{c:'#fff7df',detail:2});b.ball(.05,s*.13,.87,-.135,{c:'#26163e',detail:1});b.ring(.1,.018,s*.13,.87,-.1,{c:GOLD,n:12})}
     for(let i=0;i<7;i++){const a=PI*.65+i*PI*1.7/7;b.slab([[-.1,0],[0,-.42],[.1,0],[0,.06]],.02,.2*cos(a),.56,.2*sin(a),{c:i%2?'#8a3f6e':'#b0578a',ry:-a+PI/2,rx:-.25})}
     b.cyl(.035,.34,.02,.55,-.4,{c:GOLD,rx:PI/2-.2,n:8});b.ring(.045,.012,.02,.585,-.56,{c:'#fff0b0',n:10})
   })
 }))
 // foot of the clearing: boulders, grass and flowers that hide the join with the floor
 for(let i=0;i<30;i++){const a=tau*i/30+.1,r=2.25+.22*hash(i,3),x=28.8+r*cos(a),z=30.6+r*1.02*sin(a);if(hash(i,9)>.45)mass(g,[x,F+.1,z],[.24+.16*hash(i),.2+.1*hash(i,2),.24],{seed:i+200,detail:1,pal:RIDGE});else tuft(b,x,F,z,1.1,i);if(i%3===0)bloom(b,x+.1,F+.08,z,1.4,'#ff9ac8')}
 rocks(g,'giant');put(b,'giant dressing')
}
// ---- the gate ---------------------------------------------------------------------------------------------------------
function ridgeGate(){
 const g=new Gem(),b=builder(),z=14.2
 // each leg is three tall leaning boulders with smaller ones wedged between, the lintel five long ones
 for(const s of [-1,1]){const X=s<0?14.95:20.08
   for(const [dx,y,dz,w,h,d,l,k] of [[.1,.8,0,.72,1.05,.95,.1,1],[-.08,2.2,.12,.6,1.1,.8,-.16,2],[.02,3.5,-.08,.62,.95,.82,-.3,3],[-.3,1.5,-.55,.36,.5,.4,.4,4],[.3,.35,-.7,.4,.42,.4,0,5],[-.32,.4,.7,.42,.5,.4,.2,6],[.26,2.9,-.5,.3,.45,.34,-.5,7]])mass(g,[X+s*dx,F+y,z+dz],[w,h,d],{seed:k*5+s*2+11,detail:k<4?3:2,pal:RIDGE,band:.42,dip:.35*s,step:.045,rough:.1,square:.72,turn:k*.8,lean:s*l,lift:.17})}
 for(const [u,w,h,l] of [[.08,.95,.62,.75],[.3,.95,.6,.4],[.52,.9,.66,0],[.72,.95,.58,-.4],[.93,.95,.62,-.75]])mass(g,[lerp(15.1,19.95,u),F+4.1+.8*sin(PI*u),z+.1*sin(u*20)],[w,h,.84],{seed:u*90|0,detail:3,pal:RIDGE,band:.4,dip:.2,step:.045,rough:.1,square:.74,lean:l,lift:.17})
 for(const [x,h,w] of [[14.9,1.25,.7],[16.1,1.7,.8],[17.5,2.15,1],[18.7,1.55,.8],[20.1,1.1,.6]]){const y=F+4.4+.55*sin(PI*(x-14.9)/5.3);shard(g,[x,y,z],[x+.35,y+.1+h,z+.15],w,.7,{pal:RIDGE,seed:x*9|0})}
 // crystals in the seams, moss on top, vines and one seed lantern on a chain
 for(let i=0;i<9;i++){const s=i%2?1:-1,x=s<0?15.35+.1*hash(i):19.7-.1*hash(i);b.ball(.1+.06*hash(i,2),x,F+.5+i*.4,z-.8,{c:['#ff9ae0','#7ff0ff','#c99bff'][i%3],gem:true,glow:true,s:[.6,1.8,.6],rz:s*.5})}
 for(let i=0;i<20;i++){const u=i/19,x=lerp(14.8,20.3,u),y=F+4.75+.85*sin(PI*u);b.ball(.24+.1*hash(i),x,y,z-.35+.7*hash(i,4),{c:GREEN[i%4],s:[1.3,.55,1.2],detail:0});if(i%2)bloom(b,x,y+.1,z-.4,1.5,i%4===1?'#ff9ac8':'#ffffff')}
 for(let i=0;i<13;i++){const u=(i+.5)/13;vine(b,lerp(15.4,19.6,u),F+3.85+.7*sin(PI*u),z-.75+.1*hash(i),.35+.9*hash(i,7)*(Math.abs(u-.5)*1.5+.25),i)}
 b.bar([[17.45,F+4.5,z-.3],[17.45,F+4,z-.3]],.014,{c:GOLD,n:4,seg:2});b.lathe([[0,-.3],[.17,-.12],[.2,.08],[.1,.26],[0,.3]],17.45,F+3.75,z-.3,{n:6,c:['#ffb24a','#fff2c0'],glow:true});b.ring(.2,.02,17.45,F+3.8,z-.3,{c:GOLD,rx:PI/2,n:6})
 for(const x of [14.9,20.2]){tuft(b,x,F,z-1.05,1.4,x*3|0);tuft(b,x,F,z+1.05,1.4,x*5|0)}
 rocks(g,'ridge gate');put(b,'gate dressing')
}
// ---- cooled lava runs flush in the paving from the peak past the giant to the Lava Cube ----------------------------------
function lavaPath(){
 const g=new Gem(),n=40,spine=smooth([[29,17],[27.2,19.2],[25.7,21.6],[25.3,24.4],[25.4,27.6],[25.2,31],[23.2,32.6],[20.9,33.8]].map(([x,z])=>[x,0,z]),n),lava=new T.MeshBasicMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 for(let i=0;i<n;i++){
   const [ax,,az]=spine[i],[bx,,bz]=spine[i+1],L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L,w=.72+.16*sin(i*.9)
   const q=(u,v,y)=>[ax+dx*u*L-dz*v,F+y,az+dz*u*L+dx*v],c=ramp(['#ff5a1c','#ff8a24','#ffc14a'],hash(i)*.8+.1)
   g.quad(q(0,-w,.004),q(0,w,.004),q(1.02,w,.004),q(1.02,-w,.004),()=>c)
   // worn plates of basalt with lit joints between them
   for(let k=0;k<3;k++){const v0=lerp(-w-.1,w+.1,k/3)+.035,v1=lerp(-w-.1,w+.1,(k+1)/3)-.035,j=e=>(hash(i*5+k,e)-.5)*.05
     const c0=ramp(BASALT,.2+.5*hash(i,k)),P=[[.03,v0+j(1)],[.5,v0-.02],[.97,v0+j(2)],[.99,(v0+v1)/2],[.96,v1],[.5,v1+.02],[.04,v1+j(3)],[.01,(v0+v1)/2]].map(([u,v])=>q(u,v,.009)),m=q(.5,(v0+v1)/2,.011)
     for(let e=0;e<8;e++)g.tri(P[(e+1)%8],P[e],m,(nn,p,h)=>c0.clone().multiplyScalar(.85+.35*h))}
 }
 lava.side=T.DoubleSide;ctx.group('trail2').add(g.mesh(lava,'lava path'))
}
// ---- the camp and the lookout -------------------------------------------------------------------------------------------
function camp(){
 const b=builder(),g=new Gem()
 // canvas roof on poles over the pack rack, dyed in bands, with a scalloped edge and lamps
 b.at(34.2,F,25,0,()=>{
   const W=2.05,D=1.75,H=2.75,ridge=3.75,cols=['#e0683c','#f6c766','#1f8f86','#f7e3b8']
   for(const s of [-1,1])for(const q of [-1,1]){b.bar([[s*W,0,q*D],[s*W*.96,H,q*D*.96]],.06,{c:BARK,n:6,seg:2});b.ball(.1,s*W*.96,H+.06,q*D*.96,{c:GOLD});b.bar([[s*W*.96,H,q*D*.96],[s*(W+.35),.02,q*(D+.3)]],.014,{c:'#e9d3a6',n:4,seg:2})}
   for(const s of [-1,1])for(let i=0;i<8;i++){const z0=lerp(-D-.15,D+.15,i/8),z1=lerp(-D-.15,D+.15,(i+1)/8),c=cols[i%4],P=u=>[s*(W+.2)*u,lerp(ridge,H-.05,u)-.22*sin(PI*u)]
     for(let k=0;k<4;k++){const [x0,y0]=P(k/4),[x1,y1]=P((k+1)/4),f=[[x0,y0,z0],[x1,y1,z0],[x1,y1,z1],[x0,y0,z1]];for(const t of [[0,1,2],[0,2,3],[0,2,1],[0,3,2]])b.tri(f[t[0]],f[t[1]],f[t[2]],{c:mix(c,'#3a1a30',.05*k)})}
     const [x,y]=P(1),f=[[x,y,z0],[x,y,z1],[x+.02*s,y-.26,(z0+z1)/2]];b.tri(...f,{c});b.tri(f[0],f[2],f[1],{c})}
   b.bar([[0,ridge+.03,-D-.35],[0,ridge+.03,D+.35]],.05,{c:BARK,n:6,seg:2});for(const q of [-1,1]){b.ball(.12,0,ridge+.03,q*(D+.38),{c:GOLD,gem:true});b.bar([[0,ridge-.05,q*(D+.2)],[0,ridge-.55,q*(D+.2)]],.012,{c:GOLD,n:4,seg:2});b.lathe([[0,-.18],[.13,-.06],[.15,.08],[0,.2]],0,ridge-.7,q*(D+.2),{n:6,c:['#ffb24a','#fff2c0'],glow:true})}
 })
 // fire ring with a kettle
 const X=33.6,Z=21.9,R=.5
 for(let i=0;i<9;i++){const a=tau*i/9;mass(g,[X+R*cos(a),F+.1,Z+R*sin(a)],[.17,.14,.15],{seed:300+i,detail:1,pal:RIDGE})}
 for(let i=0;i<4;i++)b.cyl(.06,.7,X,F+.12+.04*i,Z,{c:BARK,rz:PI/2,ry:i*PI/4,n:6})
 for(let i=0;i<7;i++){const a=tau*i/7,r=i?.13:0;b.lathe([[.11,0],[.13,.12],[.05,.34],[0,.5-.12*(i>0)]],X+r*cos(a),F+.15,Z+r*sin(a),{n:6,c:['#ff6a1c',i?'#ffc04a':'#fff2b0'],glow:true})}
 for(let s=0;s<3;s++){const a=tau*s/3+.4;b.bar([[X+.62*cos(a),F,Z+.62*sin(a)],[X,F+1.45,Z]],.03,{c:BARK,n:5,seg:2})}b.bar([[X,F+1.42,Z],[X,F+.95,Z]],.01,{c:GOLD,n:4,seg:2});b.lathe([[0,0],[.2,.03],[.24,.16],[.16,.3],[.05,.34],[0,.38]],X,F+.6,Z,{n:9,c:['#14555c','#3cb6b0']});b.bar([[X+.2,F+.72,Z],[X+.34,F+.82,Z],[X+.36,F+.9,Z]],.03,{c:'#3cb6b0',n:5,seg:4})
 // lookout: a timber floor, two brass scopes and a shade of leaves
 for(let i=0;i<15;i++)b.box(.23,.03,3.1,36.32+i*.245,F+.012,33.75,{c:i%3?'#8f6444':'#a5764f'});for(const z of [32.2,35.3])b.box(3.66,.05,.09,38.03,F+.02,z,{c:GOLD})
 for(const z of [32.7,35]){b.lathe([[.24,0],[.2,.08],[.07,.2],[.06,1.05],[.11,1.12]],39.25,F,z,{n:8,c:['#3a2a45','#7a5a86']});b.cyl(.09,.62,39.28,F+1.28,z,{c:['#c98a3c','#ffe0a0'],rz:PI/2-.12,n:10});b.ring(.13,.02,39.58,F+1.32,z,{c:'#fff2c0',ry:PI/2,n:12});b.ring(.1,.018,38.97,F+1.24,z,{c:'#2a1a3a',ry:PI/2,n:12})}
 for(const z of [32.25,35.4]){b.bar([[39.55,F,z],[39.4,F+2.6,z],[38.6,F+3.5,z],[37.4,F+3.75,z]],t=>.1-.05*t,{c:BARK,n:6,seg:10});b.bar([[36.4,F,z],[36.5,F+2.6,z],[36.9,F+3.45,z],[37.4,F+3.75,z]],t=>.09-.04*t,{c:BARK,n:6,seg:10})}
 b.bar([[37.4,F+3.75,32.1],[37.4,F+3.95,33.8],[37.4,F+3.75,35.5]],.07,{c:BARK,n:6,seg:6});for(let i=0;i<22;i++){const z=32.2+3.2*hash(i,2),s=i%2?1:-1;leafBlade(b,[37.4+s*.1,F+3.8,z],(s>0?0:PI)-.3+hash(i)*.6,1.35+.5*hash(i,4),.28,GREEN[i%4],-.12)}
 for(let i=0;i<5;i++){const x=36.8+i*.55,z=32.6+i*.5;b.bar([[x,F+3.6,z],[x,F+3.1,z]],.008,{c:GOLD,n:4,seg:2});bell(b,x,F+3.15,z,1)}
 rocks(g,'camp stones');put(b,'camp')
}
// ---- a bean trellis covers the backs of the shop shelves that face the giant ----------------------------------------------
function trellis(x0,x1,z,y0,h){
 const b=builder(),n=Math.round((x1-x0)/.75);b.chamfer(x1-x0+.1,h+.1,.05,(x0+x1)/2,F+y0+h/2,z+.05,{c:['#123b3f','#1f5f55'],r:.02})
 const fruit=['#ff9a4a','#ff6f8f','#ffd25a','#8fe0a0']
 for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n);b.cyl(.035,h,x,F+y0+h/2,z,{c:BARK,n:6});b.ball(.06,x,F+y0+h+.03,z,{c:GOLD})}
 for(const s of [-1,1])for(let i=-3;i<n;i++){const a=[lerp(x0,x1,(s>0?i:n-i)/n),y0],e=[a[0]+s*(x1-x0)/n*3,y0+h],t0=Math.max(0,s>0?(x0-a[0])/(e[0]-a[0]):(x1-a[0])/(e[0]-a[0])),t1=Math.min(1,s>0?(x1-a[0])/(e[0]-a[0]):(x0-a[0])/(e[0]-a[0]));if(t1-t0>.05)b.bar([[lerp(a[0],e[0],t0),F+lerp(a[1],e[1],t0),z-.02],[lerp(a[0],e[0],t1),F+lerp(a[1],e[1],t1),z-.02]],.018,{c:'#a5764f',n:4,seg:2})}
 for(let i=0;i<n*46;i++){const x=lerp(x0,x1,hash(i,90)),y=F+y0+h*hash(i,91);leafBlade(b,[x,y,z-.05-.12*hash(i,95)],-PI/2+(hash(i,92)-.5)*2.4,.44+.26*hash(i,93),.225,['#4fc4a8','#6fd07a','#a0dc74','#35ab8e'][i%4],-.75+.45*hash(i,94));if(i%7===0)b.ball(.12,x,y-.08,z-.14,{c:fruit[(i/7|0)%4],s:[1,1.25,1],glow:i%3===0,detail:1})}
 // the side towards the bonsai: laths, fewer leaves and some of the same fruit
 for(let i=0;i<=n*2;i++)b.box(.045,h-.1,.02,lerp(x0+.1,x1-.1,i/n/2),F+y0+h/2,z+.09,{c:i&1?'#a5764f':BARK});for(const v of [.12,.5,.88])b.box(x1-x0,.06,.02,(x0+x1)/2,F+y0+h*v,z+.108,{c:'#c08a5c'})
 for(let i=0;i<84;i++){const x=lerp(x0+.1,x1-.1,hash(i,190)),y=F+y0+h*(.1+.9*Math.sqrt(hash(i,191)));leafBlade(b,[x,y,z+.13+.1*hash(i,195)],-PI/2+(hash(i,192)-.5)*2.4,.46+.26*hash(i,193),.24,['#4fc4a8','#6fd07a','#a0dc74','#35ab8e'][i%4],.75-.45*hash(i,194));if(i%7===0)b.ball(.12,x,y-.08,z+.2,{c:fruit[(i/7|0)%4],s:[1,1.25,1],glow:i%3===0,detail:0})}
 put(b,'bean trellis')
}
export function trail(){giant();ridgeGate();lavaPath();camp();trellis(26.6,32.1,34.98,.35,3.0)}
