// The charm row of the Opal Atelier (floor 2): the Charmstorm Studio bead bar, velvet cases, two alien fashion dolls and the
// boutique shelves under a faceted ribbon canopy. Art sources are noted beside the pieces.
import * as T from 'three'
import {V,cos,sin} from '../../core/scene-context.mjs'
import charmInset from '../../../assets/logos/prevn37-charmstorm-inset.jpg?inline'
import {PI} from '../../core/math.mjs'
import {displayGroup,frame,ped,riser,FY,SOUTH,SILVER,STEEL,GOLD,GOLD2,tex} from '../../props/product-display.mjs'
export function buildCharmRow(){
  const f=frame(29.25,FY,31.3,SOUTH)
  ped(f,3.4,1.1,'#441357','#ff4fb0','Charmstorm Studio')
  const plum='#271036',deepPlum='#180927',mulberry='#691350',berry='#9b1d6d',pink='#ff258a',rose='#ff68b6',blush='#ff99de',
    coral='#ff7866',amethyst='#8e35e8',lilac='#ba76ff',periwinkle='#9e96ff',lavender='#d4b8ff',aqua='#22ecff',teal='#00b7c2',
    sea='#008593',emerald='#16d47e',mint='#73ffd0',lime='#d5ff14',citrine='#ffd828',gold='#ffa826',brass='#d49328',
    brassLo='#8c5414',honey='#ffe569',cream='#fff5cf',pearl='#f5f0ff',white='#fff9de',pureWhite='#ffffff',ice='#c8fbff',
    peach='#ffad9d',night='#140d2f'
  const confetti=[pink,aqua,honey,lilac,lime,white],tau=2*PI
  const xyz=[],rgb=[],paints=new Map()
  const tri=(a,b,c,A,B=A,C=A)=>{
   xyz.push(...a,...b,...c)
   for(const tint of [A,B,C]){
    if(!paints.has(tint))paints.set(tint,new T.Color(tint))
    const col=paints.get(tint)
    rgb.push(col.r,col.g,col.b)
   }
  }
  const quad=(a,b,c,d,A,B=A,C=B,D=A)=>{tri(a,b,c,A,B,C);tri(c,d,a,C,D,A)}
  const ring=(n,point)=>Array.from({length:n},(_,i)=>point(i*tau/n,i))
  const around=(ps,fn)=>ps.forEach((p,i)=>fn(p,ps[(i+1)%ps.length],i,(i+1)%ps.length))
  const band=(a,b,c,d=c,closed=true)=>around(a,(p,q,i,j)=>{if(closed||j)quad(p,q,b[j],b[i],c,c,d,d)})
  const fan=(o,ps,c,d=c)=>around(ps,(p,q,i)=>tri(o,p,q,c,Array.isArray(d)?d[i%d.length]:d,Array.isArray(d)?d[(i+1)%d.length]:d))
  const face=(x,y,z)=>(u=0,h=0,v=0)=>[x+u,y+h,z+v]
  const top=(x,y,z)=>(u=0,h=0,v=0)=>[x+u,y+v,z-h]
  const worldPt=(wx,wy,wz)=>[wx-29.25,wy,31.3-wz]
  const oval=(p,w,h,d=0,n=12)=>ring(n,t=>p(w*cos(t),h*sin(t),d))
  const star=(p,r,c=gold,n=5)=>fan(p(0,0,.14*r),ring(n*2,(t,i)=>p(r*sin(t)*(i%2?.42:1),r*cos(t)*(i%2?.42:1))),white,c)
  const star3d=(p,r,d,hi=pureWhite,mid=honey,lo=gold,n=5)=>{
   const pts=ring(n*2,(t,i)=>p(r*sin(t)*(i%2?.42:1),r*cos(t)*(i%2?.42:1),0))
   fan(p(0,0,d),pts,hi,[mid,lo])
   fan(p(0,0,-d),pts,lo,[mid,plum])
  }
  const jewel=(p,w,h,d,c,lo,hi=white,n=8)=>{
   const ridge=oval(p,w,h,0,n),cap=oval(p,w*.72,h*.72,d*.72,n)
   fan(p(0,0,-d),ridge,lo,c)
   around(ridge,(a,b,i,j)=>quad(a,b,cap[j],cap[i],lo,c,i<n/2?hi:c,i<n/2?c:lo))
   fan(p(0,0,d),cap,c,[c,hi,hi,c,c,lo,c,c])
  }
  const rim=(p,w,h,d,c,edge,n=12)=>{
   const hi=oval(p,w,h,d,n)
   band(oval(p,w,h,0,n),hi,edge,c)
   fan(p(0,0,d),hi,c)
  }
  const strip=(p,w,h,cut)=>[[-w+cut,h],[w-cut,h],[w,h-cut],[w,-h+cut],[w-cut,-h],[-w+cut,-h],[-w,-h+cut],[-w,h-cut]].map(([u,v])=>p(u,v))
  const bPrism=(p,w,h,d,cF,cS=plum,cT=cF,cB=deepPlum)=>{
   const hw=w/2,hh=h/2,hd=d/2
   const f0=p(-hw,-hh,hd),f1=p(hw,-hh,hd),f2=p(hw,hh,hd),f3=p(-hw,hh,hd)
   const b0=p(-hw,-hh,-hd),b1=p(hw,-hh,-hd),b2=p(hw,hh,-hd),b3=p(-hw,hh,-hd)
   quad(f0,f1,f2,f3,cF,cF,cT,cF);quad(b1,b0,b3,b2,cS,cS,cS,cS)
   quad(f3,f2,b2,b3,cT,cT,cS,cS);quad(b0,b1,f1,f0,cB,cB,cB,cB)
   quad(f1,b1,b2,f2,cS,cB,cS,cF);quad(b0,f0,f3,b3,cB,cS,cF,cS)
  }
  const tubeSeg=(a,b,r,cA,cB=cA,n=6)=>{
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||1
   const tx=dx/len,ty=dy/len,tz=dz/len
   const ref=Math.abs(ty)>.85?[1,0,0]:[0,1,0]
   let ux=ty*ref[2]-tz*ref[1],uy=tz*ref[0]-tx*ref[2],uz=tx*ref[1]-ty*ref[0]
   const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul
   const vx=ty*uz-tz*uy,vy=tz*ux-tx*uz,vz=tx*uy-ty*ux
   const capAt=o=>ring(n,t=>[o[0]+r*(ux*cos(t)+vx*sin(t)),o[1]+r*(uy*cos(t)+vy*sin(t)),o[2]+r*(uz*cos(t)+vz*sin(t))])
   band(capAt(a),capAt(b),cA,cB)
  }
  const crystalDrop=(x,y,z,rx,ry,rz,cols,n=6)=>{
   const eq=ring(n,t=>[x+rx*cos(t),y,z+rz*sin(t)])
   fan([x,y+ry*.55,z],eq,pureWhite,cols)
   fan([x,y-ry,z],eq,cols[0],cols)
  }
  const bow3d=(p,w,h,d,hi,mid,lo)=>{
   for(const s of [-1,1]){
    const lp=[p(0,0,d*.3),p(s*w*.65,h*.52,d),p(s*w,h*.12,d*.6),p(s*w*.88,-h*.38,d*.4),p(s*w*.38,-h*.18,d*.2)]
    fan(p(s*w*.52,.05*h,d*.9),lp,hi,[mid,lo,mid,hi,lo])
    quad(p(s*.12*w,-.1*h,d*.25),p(s*.45*w,-.12*h,d*.35),p(s*.68*w,-.82*h,d*.2),p(s*.22*w,-.74*h,d*.1),mid,hi,lo,mid)
   }
   jewel(p,w*.24,h*.24,d*.9,hi,lo,pureWhite,6)
  }
  function finishBatch(name){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
   mesh.position.copy(V(...f.at(0,0,0)))
   mesh.name=name
   displayGroup().add(mesh)
   xyz.length=rgb.length=0
  }
  f.box(0,1.55,-.32,3.4,2.1,.14,'#481451')
  // Stepped lacquer, silver shadow gap, rose-gold bezel and five warm recessed lamps.
  const frameRim=(w,h,z)=>strip(face(0,1.55,z),w,h,.042)
  const molding=[[1.70,1.08,-.26,plum],[1.70,1.08,-.13,mulberry],[1.674,1.067,-.102,pink],
    [1.63,1.06,-.102,plum],[1.62,1.056,-.111,white],[1.608,1.05,-.112,gold],[1.542,1.015,-.116,'#190d32'],[1.529,1.006,-.198,'#19506a']]
  for(let i=1;i<molding.length;i++){
   const prev=molding[i-1],next=molding[i]
   band(frameRim(...prev),frameRim(...next),prev[3],next[3])
  }
  for(let k=-2;k<=2;k++){
   const p=top(k*.626,2.57,-.155)
   rim(p,.055,.032,-.014,gold,plum)
   fan(p(0,0,-.018),oval(p,.043,.027,-.016),white,'#fff0bd')
  }
  // N37 r2. Cut each letter out of the existing artwork in texture space, then lift the
  // same UVs onto a raised cap. The negative spaces and drop shadows stay in their wells.
  {
   const logo=[],uv=[],holes=[],paper=[[0,0],[512,0],[512,341],[0,341]]
   const world=([x,y],v)=>[(x/512-.5)*3.1,1.55+(.5-y/341)*3.1/1.5,v]
   const cap=(contour,v,cutouts=[])=>{
    const points=contour.concat(...cutouts),vec=ps=>ps.map(([x,y])=>new T.Vector2(x,y))
    for(const ids of T.ShapeUtils.triangulateShape(vec(contour),cutouts.map(vec)))for(const i of ids){
     const pt=points[i]
     logo.push(...world(pt,v));uv.push(pt[0]/512,1-pt[1]/341)
    }
   }
   function lift(c,points,depth=.037){
    const ps=Array.from({length:points.length/2},(_,i)=>points.slice(i*2,i*2+2))
    holes.push(ps)
    cap(ps,-.2+depth)
    const skirt=ps.map(p=>world(p,-.2)),edge=ps.map(p=>world(p,-.2+depth))
    around(skirt,(a,b,i,j)=>{
     const t=edge[j][0]-edge[i][0]
     quad(a,b,edge[j],edge[i],'#131637','#053b50',t>.005?c:plum,c)
    })
   }
   lift(pink,[98,73,80,75,69,81,67,98,73,104,80,103,91,96,99,100,99,119,89,131,70,135,52,130,39,117,32,99,34,81,43,63,57,51,76,44,93,45,101,54],.05)
   lift(lilac,[102,121,103,57,109,46,120,44,127,50,125,80,138,81,145,91,146,121,141,128,129,128,124,122,120,131,108,130],.048)
   lift(aqua,[148,83,154,71,168,67,181,71,187,88,195,115,190,122,180,121,162,125,151,118,148,105,154,95,169,89,166,80,156,90])
   lift(SILVER,[181,67,190,60,201,64,210,59,221,62,223,71,216,77,208,75,215,116,211,122,201,122,190,78])
   lift(honey,[219,111,226,74,234,66,244,70,257,67,271,70,278,79,276,117,269,124,260,120,258,102,254,121,245,123,240,115,237,99,233,121,225,122])
   lift(pink,[282,77,289,60,312,55,321,65,320,77,310,78,304,82,318,92,324,106,319,120,301,127,281,119,281,106,287,104,303,111,298,101,281,92])
   lift(pink,[324,62,331,60,333,48,343,48,346,60,352,62,352,73,344,76,344,108,351,117,345,125,331,124,326,111,328,76,323,75])
   lift(blush,[348,96,354,79,367,69,383,73,391,88,391,110,382,122,364,125,352,118])
   lift(lime,[392,70,395,60,407,59,413,66,423,61,431,66,430,82,414,85,412,118,406,126,395,122])
   lift(honey,[421,116,434,71,448,65,455,69,465,65,475,69,483,68,488,80,487,116,481,126,467,122,464,101,458,124,448,125,445,102,436,122,428,124])
   for(const [x,y,w,h,c,style] of [[155,180,26,26,white,0],[207,180,24,23,pink,1],[256,182,22,22,aqua,2],[304,178,19,23,SILVER,2],[347,178,19,25,lilac,0],[393,180,23,24,gold,0]]){
    const pts=style===2?strip(face(x,y,0),w,h,4).map(p=>p.slice(0,2)):ring(style?20:14,t=>{
     const r=style?1-.135*(1-cos(5*t)):1
     return [x+w*r*sin(t),y-h*r*cos(t)]
    })
    lift(c,pts.flat(),.042)
   }
   cap(paper,-.2,holes)
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(logo,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   const inset=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex(charmInset),side:T.DoubleSide}))
   inset.position.copy(V(...f.at(0,0,0)))
   inset.name='Charmstorm Studio · die-cut letter tray'
   displayGroup().add(inset)
   // Cord follows the printed sag. Flared silver clasps bridge the drop to the raised tiles.
   const cord=[[91,131],[110,144],[126,146],[159,148],[208,149],[255,151],[304,149],[347,146],[392,147],[410,141],[425,129]]
   const rope=(dy,v)=>cord.map(([x,y])=>world([x,y+dy],v))
   band(rope(-2.9,-.199),rope(-.8,-.18),pink,blush,false)
   band(rope(-.8,-.18),rope(2.8,-.199),pink,'#830047',false)
   for(const [x,y] of cord.slice(3,9)){
    const p=face(...world([x,y+3],-.156))
    band(oval(p,.021,.052),oval(p,.009,.037,.008),STEEL,white)
   }
  }
  // ---- Pass 2: Rainbow crystal bead bar on glossy chrome rod + brass end-caps, velvet cases, pouches & stands --------
  const bead=(x,y,z,l,r,profile,n=10)=>{
   const layer=([u,s])=>ring(n,t=>[x+u*l,y+r*cos(t)*s,z+r*sin(t)*s])
   around(profile,(a,b)=>{
    const outer=layer(a),inner=layer(b)
    around(outer,(p,q,k,m)=>{
     const c=Array.isArray(a[2])?a[2][k%a[2].length]:a[2],d=a[3]||c
     quad(p,q,inner[m],inner[k],c,d,d,c)
    })
   })
  }
  const shell=(c,hi,lo)=>[[-1,.32,lo,hi],[-1,.74,c,hi],[-.63,1,[hi,c,lo,c,c,hi,c,lo,c,hi],c],[.63,1,hi,c],[1,.74,c,lo],[1,.32,night]]
  const facetBead=(x,y,z,l,r,cols,n=8)=>{
   const a=ring(n,t=>[x-l*.52,y+r*cos(t),z+r*sin(t)]),b=ring(n,t=>[x+l*.52,y+r*cos(t+.5*tau/n),z+r*sin(t+.5*tau/n)])
   const e0=ring(n,t=>[x-l,y+r*.56*cos(t),z+r*.56*sin(t)]),e1=ring(n,t=>[x+l,y+r*.56*cos(t+.5*tau/n),z+r*.56*sin(t+.5*tau/n)])
   const bore0=ring(n,t=>[x-l,y+r*.28*cos(t),z+r*.28*sin(t)]),bore1=ring(n,t=>[x+l,y+r*.28*cos(t+.5*tau/n),z+r*.28*sin(t+.5*tau/n)])
   around(a,(p,q,i,j)=>{
    const c0=cols[i%cols.length],c1=cols[(i+1)%cols.length],c2=cols[(i+2)%cols.length]
    tri(p,q,b[i],c0,c1,pureWhite)
    tri(q,b[j],b[i],c1,c2,c0)
    quad(e0[i],e0[j],q,p,c2,c0,c1,pureWhite)
    quad(b[i],b[j],e1[j],e1[i],c0,pureWhite,c2,c1)
    quad(bore0[i],bore0[j],e0[j],e0[i],night,plum,c0,c2)
    quad(e1[i],e1[j],bore1[j],bore1[i],c1,c2,plum,night)
   })
  }
  const chrome=[pureWhite,'#bfefff','#4b4b70',pureWhite,SILVER,'#413054',SILVER,pureWhite,'#6e6092',SILVER]
  const cordSection=[[-1,1,['#fff6eb','#ff78cf',pink,'#a0054a','#790349',pink]],[1,1,plum],[1,.3,plum],[-1,.3,plum]]
  // Turned brass wall rosettes, sculpted end-caps & supporting stanchions
  for(const u of [-1.52,.93,1.26]){
   const p=face(u,.93,-.198)
   rim(p,.095,.095,.018,brass,brassLo,14)
   rim(face(u,.93,-.180),.078,.078,.014,honey,gold,14)
   rim(face(u,.93,-.166),.054,.054,.012,deepPlum,cream,12)
   f.disc(u,.93,-.110,.017,.142,GOLD)
   riser(f,u,.566,u>1?.805:.902,-.05,.013,GOLD,GOLD2)
  }
  // Glossy chrome rod + braided pink entrance cord + brass end-cap collars
  bead(-.29,.93,-.05,1.21,.031,[[-1,1,chrome],[1,1,chrome],[1,.3,night],[-1,.3,night]],10)
  bead(-1.43,.93,-.05,.10,.043,cordSection,8)
  bead(-1.50,.93,-.05,.026,.064,shell(gold,cream,brassLo),10)
  bead(.915,.93,-.05,.062,.042,[[-1,1,chrome],[.45,1,pureWhite],[.78,1,gold],[1,.65,honey],[1,.15,brassLo],[-1,.15,night]],10)
  bead(1.26,.93,-.05,.024,.062,shell(gold,cream,brassLo),10)
  // Nine chunky faceted iridescent rainbow jewel beads + beveled brass/pearl spacers
  // 1. Amethyst-pearl hex-cut iridescent crystal bead (near left hero)
  facetBead(-1.31,.93,-.05,.118,.150,[pearl,ice,lilac,blush,amethyst,aqua,pureWhite,lavender],10)
  // 2. Plush royal-violet flocked donut bead with dense spiky tufts
  bead(-1.05,.93,-.05,.112,.146,shell('#8b2fd8','#eab4ff','#4b1278'),14)
  for(let k=0;k<76;k++){
   const t=k*2.39,x=-1.05+.092*sin(k*3.9)
   const tuft=(u,a,r)=>[x+u,.93+r*cos(a),-.05+r*sin(a)]
   tri(tuft(-.025,t-.09,.141),tuft(.022,t+.13,.140),tuft(.003,t,.164),lilac,'#6f1498','#f5b8ff')
  }
  // 3. Glossy chrome & brass flanged spacer ring
  bead(-.83,.93,-.05,.066,.136,[[-1,.36,brassLo],[-1,.88,honey],[-.86,1,gold],[-.70,1,chrome],[-.48,1,'#4d3262'],[-.38,1,chrome],[.68,1,pureWhite],[.86,1,gold],[1,.85,honey],[1,.36,brassLo]],12)
  // 4. Teal-emerald faceted octagonal crystal barrel
  facetBead(-.58,.93,-.05,.114,.146,[ice,aqua,emerald,teal,mint,sea,pureWhite,aqua],8)
  // 5. Rose-magenta faceted crystal heart bead
  const heart=(p,r,cLo=mulberry,cMid=pink,cHi=blush)=>{
   const outline=[[0,-1],[-.86,-.12],[-1,.41],[-.72,.82],[-.32,.88],[0,.56],[.32,.88],[.72,.82],[1,.41],[.86,-.12]]
   const contour=(s,v)=>outline.map(([x,y])=>p(x*r*s,y*r*s,v*r))
   const front=contour(.78,.60),mid=contour(1,0)
   band(contour(.75,-.52),mid,cLo,cMid)
   fan(p(0,0,-.80*r),contour(.75,-.52),cMid,cLo)
   around(mid,(a,b,i,j)=>quad(a,b,front[j],front[i],cLo,cMid,cHi,i%2?pureWhite:cMid))
   fan(p(0,0,.84*r),front,'#f70055',[cMid,cHi,'#cc0370',pureWhite,cHi])
  }
  heart(face(-.27,.933,-.05),.170)
  // 6. Emerald-lime checkerboard prism sphere
  const apple=['#72da00','#eeff78'],pear=['#16d47e','#2b8820']
  bead(.06,.93,-.05,.122,.142,[[-1,.32,gold,honey],[-1,.75,apple],[-.74,.96,pear],[-.26,1,apple],[.26,1,pear],[.74,.96,apple],[1,.75,honey],[1,.32,night]],12)
  // 7. Rose-pearl iridescent diamond rondelle
  facetBead(.36,.93,-.05,.088,.124,[rose,blush,pearl,peach,pink,pureWhite,coral,blush],8)
  // 8. Amethyst-teal faceted crystal bead right before chrome aglet
  facetBead(.65,.93,-.05,.094,.128,[amethyst,lilac,aqua,ice,periwinkle,pureWhite,teal,lavender],8)
  // 9. Loose citrine-gold glitter donut bead waiting across the threading gap
  bead(1.14,.93,-.05,.114,.143,[[-1,.38,chrome],[-1,.74,brass,citrine],[-.72,1,[citrine,honey,'#ff7a0e',pureWhite,gold],honey],[.68,1,honey,citrine],[1,.76,citrine,gold],[1,.38,brassLo]],12)
  for(let j=0;j<10;j++){
   const a=j*tau/10
   star((u=0,h=0,d=0)=>[1.015-d,.93+.082*cos(a)+u,-.05+.082*sin(a)+h],.016,j%2?pureWhite:citrine,4)
  }
  // Turned brass & pearl micro-spacers between beads
  for(const [x,isPearl] of [[-1.18,false],[-.92,true],[-.72,false],[-.43,true],[-.09,false],[.22,true],[.51,false],[.80,true]]){
   bead(x,.93,-.05,.015,.072,isPearl?shell(pearl,pureWhite,lilac):shell(gold,cream,brassLo),8)
  }
  // Faceted iridescent rose-opal pearl worktop with dark contact shadow & champagne-gold trim
  const shellPink=['#ffb8c4','#f28ab4','#ffe2de','#ffa4d2','#f8d2f4','#e8b6ff']
  for(let k=0;k<20;k++){
   const x=-1.74+k*3.48/20,X=x+3.48/20,xm=(x+X)/2,t=shellPink[k%6],v=shellPink[(k+2)%6],w=shellPink[(k+4)%6]
   tri([x,.561,-.17],[X,.561,-.17],[xm,.561,.21],'#540e44','#7d1852',t)
   tri([x,.561,-.17],[xm,.561,.21],[x,.561,.59],'#540e44',w,v)
   tri([X,.561,-.17],[X,.561,.59],[xm,.561,.21],'#7d1852',t,pureWhite)
   tri([x,.561,.59],[xm,.561,.21],[X,.561,.59],v,t,w)
   quad([x,.561,.59],[X,.561,.59],[X,.512,.59],[x,.512,.59],t,v,'#c34f9b',peach)
   quad([x,.513,.59],[X,.513,.59],[X,.498,.59],[x,.498,.59],cream,honey,gold,brass)
  }
  // Six sculpted purple-velvet recessed trinket cases along the foreground left counter
  for(let k=0;k<6;k++){
   const x=-1.34+k*.365
   const p=(u=0,h=0,d=0)=>[x+.914*u+.295*h-.28*d,.68+.665*h+.747*d,.334+.408*u-.683*h+.61*d]
   const edge=strip(p,.174,.162,.042)
   band(edge,edge.map(([u,y,v])=>[u,.563,v]),'#b44286',plum)
   const bevel=strip((u,h)=>p(u,h,.014),.154,.144,.037)
   band(edge,bevel,mulberry,blush)
   const seat=oval(p,.140,.129,-.016,8)
   band(bevel,oval(p,.142,.130,.014,8),mulberry,deepPlum)
   band(oval(p,.142,.130,.014,8),seat,'#8e367a',night)
   fan(p(0,0,-.016),seat,mulberry,deepPlum)
   const slot=(u,h,d)=>(a=0,b=0,v=0)=>p(u+a,h+b,d+v)
   // Finger-scoop notch + gold front-lip style pip
   fan(p(0,-.138,.018),oval(slot(0,-.138,.018),.034,.019,0,8),night,deepPlum)
   jewel(slot(.115,-.135,.018),.012,.010,.008,honey,brass,pureWhite,6)
   if(k===0){
    // Open velvet star-medallion compact: hinged gold case + starry violet mirror lid + smiling citrine star
    rim(slot(0,-.018,-.014),.112,.092,.040,gold,brassLo,14)
    rim(slot(0,-.018,.026),.095,.078,.006,deepPlum,honey,14)
    const lid=(a=0,b=0,d=0)=>p(a,.108+.66*b,.094+.75*b+d)
    rim(lid,.104,.074,.012,honey,gold,14)
    fan(lid(0,0,.014),oval(lid,.091,.063,.013,12),'#59259c',night)
    for(let s=0;s<6;s++)star(slot(-.05+.02*s,.11+.022*(s%3),.098+.024*(s%3)),.012,honey,4)
    star3d(slot(0,-.018,.034),.078,.016,pureWhite,citrine,gold,5)
    for(const s of [-1,1])fan(p(s*.014,-.012,.052),oval(slot(s*.014,-.012,.052),.006,.009,0,5),night)
    tri(p(-.013,-.028,.053),p(0,-.036,.053),p(.013,-.027,.053),plum)
   }else if(k===1){
    // Twin orange-gold enamel thunderbolt drop earrings with gold jump rings & hooks
    for(const s of [-1,1]){
     const bolt=slot(s*.058,-.004,.036)
     const pts=[[-.030,.076],[.034,.082],[.005,.017],[.042,.020],[-.018,-.098],[-.006,-.009],[-.045,-.013]]
     const boltEdge=(r,d)=>pts.map(([u,h])=>bolt(u*r,h*r,d))
     band(boltEdge(1,0),boltEdge(.84,.020),gold,pureWhite)
     fan(bolt(0,.003,.021),boltEdge(.84,.020),'#ff6200',citrine)
     const hook=slot(s*.058,.094,.042)
     band(oval(hook,.022,.030),oval(hook,.014,.022,.004),gold,pureWhite)
    }
   }else if(k===2){
    // Tiny jeweled confetti handbag charm with curved gold handle & ruby-heart clasp
    const handle=slot(0,.054,.026)
    band(oval(handle,.068,.070),oval(handle,.054,.056,.011),gold,cream)
    const bag=(r,d)=>strip(slot(0,-.024,d),.104*r,.074*r,.022)
    band(bag(1,.006),bag(.86,.050),gold,pink)
    fan(p(0,-.024,.052),bag(.86,.050),blush,pink)
    heart(slot(0,-.022,.060),.048)
    for(const [u,h,c] of [[-.062,.012,aqua],[.062,.012,citrine],[-.056,-.046,lilac],[.056,-.046,pearl]])jewel(slot(u,h,.054),.014,.014,.010,c,plum,pureWhite,6)
   }else if(k===3){
    // Flower of five glossy cyan-teal 4-hole resin buttons
    for(let i=0;i<5;i++){
     const t=i*tau/5,q=slot(.074*sin(t),.074*cos(t),.002)
     rim(q,.043,.042,.025,aqua,sea,10)
     rim(slot(.074*sin(t),.074*cos(t),.025),.033,.032,.004,ice,teal,10)
     for(const sx of [-1,1])for(const sy of [-1,1])fan(q(sx*.011,sy*.010,.030),oval(slot(.074*sin(t)+sx*.011,.074*cos(t)+sy*.010,.030),.0045,.0045,0,4),night)
    }
   }else if(k===4){
    // Open velvet rainbow-crystal bracelet case with 11 faceted jewel beads & star medallion
    rim(slot(0,0,-.006),.128,.116,.018,deepPlum,gold,12)
    const rainbow=[amethyst,pink,aqua,citrine,emerald,rose,pearl,lilac,teal,coral,honey]
    for(let i=0;i<11;i++){
     const a=i*tau/11
     jewel(slot(.094*cos(a),.088*sin(a),.016),.028,.029,.024,rainbow[i],plum,pureWhite,6)
    }
    star3d(slot(0,0,.020),.054,.014,pureWhite,honey,gold,5)
   }else{
    // Miniature lavender quilted satchel handbag + golden star-wing hairpin
    const sat=slot(-.036,-.012,.016)
    band(oval(slot(-.036,.042,.026),.044,.042),oval(slot(-.036,.042,.026),.034,.032,.008),gold,cream)
    bPrism(sat,.125,.092,.048,lavender,amethyst,blush,plum)
    jewel(slot(-.036,.004,.044),.018,.018,.014,pearl,gold,pureWhite,6)
    // Star-wing hairpin beside satchel
    const wp=slot(.068,-.008,.026)
    tri(wp(-.01,0,0),wp(.055,.062,.012),wp(.018,-.042,.008),aqua,pureWhite,lilac)
    tri(wp(-.01,0,0),wp(.018,-.042,.008),wp(.046,-.062,.010),blush,rose,pearl)
    star3d(slot(.056,.008,.034),.028,.010,pureWhite,citrine,gold,5)
   }
  }
  // Plush lilac Velvet Comet dome zipper pouch on gold-rimmed pad (matching 06.png mid-left counter)
  {
   const px=.96,py=.562,pz=.28
   rim(top(px,py,pz),.235,.195,.016,plum,gold,14)
   const pouch=(u=0,h=0,d=0)=>[px+u*.94-d*.34,py+.018+h,pz+u*.34+d*.94]
   const layers=[[.0,.195,.152],[.07,.208,.160],[.17,.196,.148],[.27,.152,.118],[.34,.078,.062]]
   const ringL=([h,w,d])=>ring(12,t=>pouch(w*cos(t),h,d*sin(t)))
   for(let k=1;k<layers.length;k++){
    const lo=ringL(layers[k-1]),hi=ringL(layers[k])
    around(lo,(a,b,i,j)=>quad(a,b,hi[j],hi[i],k===1?plum:amethyst,k===1?amethyst:lilac,k>2&&i%3===0?lavender:lilac,amethyst))
   }
   fan(pouch(0,.358,0),ringL(layers[4]),lavender,lilac)
   // Partially open arched gold zipper mouth + peeking sparkling jewels inside
   for(let j=-5;j<=5;j++){
    const a=j*.22,rx=.145*sin(a),ry=.275+.065*cos(a)
    bPrism((u=0,h=0,d=0)=>pouch(rx+u,ry+h,.085+d),.022,.016,.024,j%2?honey:gold,brassLo,cream,plum)
   }
   for(const [u,c] of [[-.05,aqua],[0,rose],[.05,citrine]])jewel((a=0,b=0,d=0)=>pouch(u+a,.29+b,.072+d),.024,.024,.022,c,plum,pureWhite,6)
   // Shooting comet & star emblem on front belly + dangling pink ribbon & star zipper pull
   star3d((a=0,b=0,d=0)=>pouch(-.025+a,.13+b,.162+d),.042,.014,pureWhite,citrine,gold,5)
   quad(pouch(-.01,.135,.160),pouch(.13,.165,.138),pouch(.135,.138,.140),pouch(-.005,.112,.162),honey,peach,rose,citrine)
   quad(pouch(-.16,.18,.125),pouch(-.12,.18,.138),pouch(-.15,.03,.175),pouch(-.21,.04,.160),pink,blush,rose,mulberry)
   star3d((a=0,b=0,d=0)=>pouch(-.155+a,.17+b,.142+d),.028,.010,pureWhite,honey,gold,5)
  }
  // Curved gold spiral hanging charm stand (suspending a faceted crystal heart) + companion cascading stand
  {
   const sx=1.35,sz=.24
   rim(top(sx,.562,sz),.102,.102,.016,brass,brassLo,12)
   rim(top(sx,.578,sz),.082,.082,.014,honey,gold,12)
   const crook=[[sx,.59,sz],[sx,.98,sz],[sx+.02,1.12,sz],[sx+.09,1.19,sz],[sx+.16,1.15,sz],[sx+.17,1.06,sz],[sx+.12,1.04,sz]]
   for(let i=1;i<crook.length;i++)tubeSeg(crook[i-1],crook[i],.011,gold,i%2?cream:honey,6)
   tubeSeg([sx+.12,1.04,sz],[sx+.12,.94,sz],.005,cream,gold,4)
   heart(face(sx+.12,.86,sz),.088,amethyst,pink,ice)
   star3d(face(sx+.12,.87,sz+.078),.028,.010,pureWhite,ice,aqua,4)
   // Companion slender T-bar charm stand at far end of left counter with 3 dangling jewel charms
   const tx=1.57,tz=.13
   rim(top(tx,.562,tz),.076,.076,.014,plum,gold,10)
   tubeSeg([tx,.576,tz],[tx,1.06,tz],.009,gold,cream,6)
   tubeSeg([tx-.12,1.06,tz],[tx+.12,1.06,tz],.008,cream,gold,6)
   for(const [du,len,col] of [[-.09,.15,aqua],[0,.21,citrine],[.09,.14,rose]]){
    tubeSeg([tx+du,1.06,tz],[tx+du,1.06-len,tz],.004,honey,gold,4)
    crystalDrop(tx+du,1.06-len-.035,tz,.026,.042,.024,[col,pureWhite,blush,lilac,col,cream],6)
   }
  }
  // Flush aisle floor polish (y <= 0.009, 100% clear walkable path): rose-opal sheen, curved gold seam & starry velvet runner
  {
   const roseFloor=['#e993b8','#f3acc6','#dfa0cf','#f6bfd0','#d98eb8','#eab0d6']
   for(let i=0;i<8;i++){
    const x0=27.35+i*.76,x1=x0+.76,xm=(x0+x1)/2
    const z0=29.49,z1=30.69,zm=(z0+z1)/2
    const cA=roseFloor[i%6],cB=roseFloor[(i+2)%6],cC=roseFloor[(i+4)%6]
    tri(worldPt(x0,.004,z0),worldPt(x1,.004,z0),worldPt(xm,.004,zm),cA,cB,cC)
    tri(worldPt(x1,.004,z0),worldPt(x1,.004,z1),worldPt(xm,.004,zm),cB,cC,peach)
    tri(worldPt(x1,.004,z1),worldPt(x0,.004,z1),worldPt(xm,.004,zm),cC,cA,blush)
    tri(worldPt(x0,.004,z1),worldPt(x0,.004,z0),worldPt(xm,.004,zm),cA,cB,cC)
   }
   // Sweeping fine curved gold inlaid floor seam leading down the aisle
   const seamPts=Array.from({length:12},(_,i)=>{
    const t=i/11,wx=27.6+t*5.8,wz=29.74+.52*sin(t*PI*.68)
    return [wx,wz]
   })
   for(let i=1;i<seamPts.length;i++){
    const [x0,z0]=seamPts[i-1],[x1,z1]=seamPts[i]
    quad(worldPt(x0,.007,z0-.013),worldPt(x1,.007,z1-.013),worldPt(x1,.007,z1+.013),worldPt(x0,.007,z0+.013),gold,cream,honey,gold)
   }
   // Flush aubergine velvet runner rug with gold border & central 8-point starburst (leading cleanly to Jewelry court)
   const rx0=30.95,rx1=33.42,rz0=29.84,rz1=30.42,rxm=(rx0+rx1)/2,rzm=(rz0+rz1)/2
   quad(worldPt(rx0,.008,rz0),worldPt(rx1,.008,rz0),worldPt(rx1,.008,rz1),worldPt(rx0,.008,rz1),gold,honey,gold,brass)
   quad(worldPt(rx0+.04,.009,rz0+.04),worldPt(rx1-.04,.009,rz0+.04),worldPt(rx1-.04,.009,rz1-.04),worldPt(rx0+.04,.009,rz1-.04),deepPlum,plum,mulberry,deepPlum)
   quad(worldPt(rx0+.08,.0095,rz0+.08),worldPt(rx1-.08,.0095,rz0+.08),worldPt(rx1-.08,.0095,rz1-.08),worldPt(rx0+.08,.0095,rz1-.08),gold,cream,gold,honey)
   quad(worldPt(rx0+.10,.010,rz0+.10),worldPt(rx1-.10,.010,rz0+.10),worldPt(rx1-.10,.010,rz1-.10),worldPt(rx0+.10,.010,rz1-.10),'#34155c','#270f47','#3e196c','#270f47')
   star((u=0,h=0,v=0)=>worldPt(rxm+u,.011+v*.05,rzm+h),.21,honey,8)
   for(const sx of [-.82,.82])star((u=0,h=0,v=0)=>worldPt(rxm+sx+u,.011+v*.05,rzm+h),.07,gold,4)
  }
  finishBatch('Charmstorm · enamel, gel, chrome and six velvet scoops')

  // ---- Pass 2: Right showcase counter, star-halo compact mirror, two upgraded alien dolls & lit boutique shelves -----
  // All north-face additions stay strictly <= z 29.475 (preserving > 1.22 m clear aisle to Charmstorm slab at z 30.71).
  const north=(x,y,z)=>(u=0,h=0,d=0)=>[x-29.25-u,y+h,31.3-z-d]
  // Continuous beveled rose-opal & gold showcase countertop deck capping the y=1.80 wardrobe mirror rim cleanly
  {
   const x0=28.56,x1=32.38,zB=29.02,zF=29.475
   for(let k=0;k<12;k++){
    const a=x0+k*(x1-x0)/12,b=x0+(k+1)*(x1-x0)/12,c1=k%2?'#d658a6':'#e56db6',c2=k%2?'#ff98d4':'#f080c4'
    quad(worldPt(a,1.838,zB),worldPt(b,1.838,zB),worldPt(b,1.838,zF),worldPt(a,1.838,zF),mulberry,berry,c2,c1)
    quad(worldPt(a,1.838,zF),worldPt(b,1.838,zF),worldPt(b,1.792,zF),worldPt(a,1.792,zF),c1,c2,mulberry,plum)
    quad(worldPt(a,1.792,zF+.003),worldPt(b,1.792,zF+.003),worldPt(b,1.766,zF+.003),worldPt(a,1.766,zF+.003),cream,honey,gold,brass)
   }
   // Warm recessed honey-peach under-counter LED light strip illuminating the upper boutique shelves
   quad(worldPt(x0+.04,1.762,29.41),worldPt(x1-.04,1.762,29.41),worldPt(x1-.04,1.762,29.468),worldPt(x0+.04,1.762,29.468),pureWhite,cream,honey,pureWhite)
   // Front-west corner chamfered magenta-and-gold counter return panel
   quad(worldPt(x0,1.838,zB),worldPt(x0,1.838,zF),worldPt(x0,.26,zF),worldPt(x0,.26,zB),berry,rose,plum,deepPlum)
   quad(worldPt(x0-.004,1.838,zF),worldPt(x0-.004,1.838,zF-.035),worldPt(x0-.004,.26,zF-.035),worldPt(x0-.004,.26,zF),honey,gold,brass,gold)
  }
  // Glowing Star-Halo Open Compact Mirror behind the Mint alien (angled directly toward the aisle camera)
  {
   const mx=29.08,my=2.12,mz=29.06
   // Stepped opal-pink & gold hinge pedestal grounded on counter top (y = 1.838)
   rim(top(mx-29.25,1.838,31.3-mz),.24,.12,.042,rose,mulberry,12)
   rim(top(mx-29.25,1.880,31.3-mz),.20,.10,.022,honey,gold,12)
   const mp=(u=0,h=0,d=0)=>[mx-29.25-.92*u-.39*d,my+h,31.3-mz+.39*u-.92*d]
   // 16-sided faceted diamond-cut rose-pink crystal oval mirror frame
   const rOut=oval(mp,.325,.355,-.028,16),rMid=oval(mp,.342,.372,.012,16),rIn=oval(mp,.275,.302,.044,16),rGold=oval(mp,.255,.280,.048,16)
   around(rOut,(a,b,i,j)=>{
    const cA=i%2?rose:pink,cB=i%2?blush:pureWhite
    quad(a,b,rMid[j],rMid[i],mulberry,cA,cB,cA)
    quad(rMid[i],rMid[j],rIn[j],rIn[i],cA,cB,pureWhite,blush)
    quad(rIn[i],rIn[j],rGold[j],rGold[i],gold,cream,honey,brass)
   })
   fan(mp(0,0,-.032),rOut,mulberry,pink)
   // Deep starry midnight-violet mirror well + radiant golden 8-point starburst halo + twinkling stars
   fan(mp(0,0,.049),rGold,'#241158',night)
   star((u=0,h=0,v=0)=>mp(u,h,.052+v*.15),.215,honey,8)
   star((u=0,h=0,v=0)=>mp(u,h,.056+v*.15),.115,pureWhite,8)
   for(let k=0;k<14;k++){
    const a=k*tau/14+.2,rr=.13+.095*(k%2)
    star((u=0,h=0,v=0)=>mp(rr*cos(a)+u,rr*1.08*sin(a)+h,.055+v*.15),k%3?.016:.030,k%2?pureWhite:honey,4)
   }
  }
  // Countertop Couture Accessories: royal gold tiara on plum velvet cushion, violet ribbon bow & far-end opal crystal burst
  {
   // Gold faceted royal tiara on tufted plum pincushion between the two dolls
   const tx=29.85,tz=29.26
   rim(top(tx-29.25,1.838,31.3-tz),.145,.105,.046,mulberry,deepPlum,12)
   rim(top(tx-29.25,1.884,31.3-tz),.138,.098,.012,gold,brassLo,12)
   const ti=(u=0,h=0,d=0)=>[tx-29.25+u,1.896+h,31.3-tz-d]
   for(let k=-2;k<=2;k++){
    const a=k*.42,h=.115-.022*Math.abs(k),x0=.105*sin(a-.18),z0=.075*cos(a-.18),x1=.105*sin(a+.18),z1=.075*cos(a+.18)
    const xm=.112*sin(a),zm=.080*cos(a)
    tri(ti(x0,0,z0),ti(x1,0,z1),ti(xm,h,zm),brass,gold,pureWhite)
    jewel((u=0,h0=0,d=0)=>ti(xm+u,h*.45+h0,zm+.008+d),.016,.018,.012,[aqua,rose,citrine,rose,aqua][k+2],plum,pureWhite,6)
   }
   // Sculpted glossy violet-and-lavender ribbon bow near the Mint alien's boots
   bow3d(north(28.94,1.898,29.34),.135,.075,.044,lavender,amethyst,deepPlum)
   // Sculpted iridescent opal starburst crystal cluster at the far east end of the doll showcase
   const cx=31.48,cz=29.22
   rim(top(cx-29.25,1.838,31.3-cz),.12,.12,.024,gold,plum,10)
   for(let k=0;k<7;k++){
    const a=k*tau/7,h=.26+.12*(k%3)
    const baseA=worldPt(cx+.04*cos(a),1.86,cz+.04*sin(a)),baseB=worldPt(cx+.04*cos(a+1.2),1.86,cz+.04*sin(a+1.2))
    const tip=worldPt(cx+.18*cos(a),1.86+h,cz+.18*sin(a))
    tri(baseA,baseB,tip,[ice,lilac,blush,aqua,pearl,periwinkle,rose][k],pureWhite,amethyst)
   }
  }
  // Five neatly packed two-tier lit boutique showcase shelves below (x 28.58..32.36, y 0.28..1.76, z 29.40..29.475)
  {
   const bayX=[28.60,29.30,30.08,30.86,31.62,32.36]
   const zBk=29.402,zFr=29.472
   // Horizontal champagne-gold beveled shelf decks & glowing warm honey under-shelf light strips
   for(const [y,isMid] of [[.31,false],[.89,true],[1.74,false]]){
    quad(worldPt(bayX[0],y,zBk),worldPt(bayX[5],y,zBk),worldPt(bayX[5],y,zFr),worldPt(bayX[0],y,zFr),mulberry,berry,rose,mulberry)
    quad(worldPt(bayX[0],y,zFr),worldPt(bayX[5],y,zFr),worldPt(bayX[5],y-.028,zFr),worldPt(bayX[0],y-.028,zFr),cream,honey,gold,brass)
    if(isMid)quad(worldPt(bayX[0]+.03,y-.030,zBk+.008),worldPt(bayX[5]-.03,y-.030,zBk+.008),worldPt(bayX[5]-.03,y-.030,zFr-.006),worldPt(bayX[0]+.03,y-.030,zFr-.006),pureWhite,cream,honey,pureWhite)
   }
   // Vertical plum & gold pilaster dividers between the 5 bays
   for(const x of bayX){
    bPrism((u=0,h=0,d=0)=>worldPt(x+u,1.025+h,29.438+d),.042,1.46,.070,gold,mulberry,cream,brassLo)
   }
   // Warm lit satin cubby backings + miniature boutique merchandise in each bay
   for(let k=0;k<5;k++){
    const xa=bayX[k]+.022,xb=bayX[k+1]-.022,xm=(xa+xb)/2
    // Upper cubby warm gold-to-plum lit gradient backing
    quad(worldPt(xa,1.72,zBk),worldPt(xb,1.72,zBk),worldPt(xb,.90,zBk),worldPt(xa,.90,zBk),'#88425e','#9e4d6c','#3e1549','#32103d')
    // Lower cubby warm lit gradient backing
    quad(worldPt(xa,.86,zBk),worldPt(xb,.86,zBk),worldPt(xb,.32,zBk),worldPt(xa,.32,zBk),'#7c3956','#924565','#341140','#260c32')
    // Helper: miniature ruffled doll dress on a curved gold hanger hanging from brass rail
    const miniDress=(cx,railY,cHi,cMid,cLo,tiers=3,isCoat=false)=>{
     tubeSeg(worldPt(xa+.02,railY,29.436),worldPt(xb-.02,railY,29.436),.008,cream,gold,6)
     const hp=north(cx,railY-.035,29.438)
     band(oval(hp,.024,.028),oval(hp,.017,.021,.005),gold,pureWhite,8)
     tubeSeg(worldPt(cx,railY-.06,29.438),worldPt(cx-.14,railY-.11,29.438),.007,gold,cream,5)
     tubeSeg(worldPt(cx,railY-.06,29.438),worldPt(cx+.14,railY-.11,29.438),.007,gold,cream,5)
     const dp=north(cx,railY-.26,29.442)
     // Bodice & puffed sleeves
     for(const s of [-1,1]){
      jewel((u=0,h=0,d=0)=>dp(s*.135+u,.115+h,.004+d),.048,.052,.022,cMid,cLo,cHi,6)
      quad(dp(0,.155,.006),dp(s*.105,.142,.008),dp(s*.085,.015,.014),dp(0,.015,.016),cHi,cMid,cMid,cLo)
     }
     if(isCoat){
      // Tailored lapel coat-dress + gold buttons
      for(const s of [-1,1])tri(dp(0,.155,.018),dp(s*.068,.145,.020),dp(s*.024,.065,.022),pureWhite,cHi,cMid)
      for(const by of [.095,.055,.015])jewel((u=0,h=0,d=0)=>dp(u,by+h,.022+d),.011,.011,.007,gold,brassLo,pureWhite,5)
     }else{
      star3d((u=0,h=0,d=0)=>dp(u,.078+h,.020+d),.030,.008,pureWhite,honey,gold,5)
     }
     // Layered angular ruffled skirt tiers
     for(let t=0;t<tiers;t++){
      const ty=.015-t*.088,tw=.115+t*.052,bw=.158+t*.060,th=.102,zd=.014+t*.004
      for(let j=0;j<6;j++){
       const u0=(j-3)/3,u1=(j-2)/3
       const colA=j%2?cHi:cMid,colB=j%2?pureWhite:cLo
       quad(dp(u0*tw,ty,zd),dp(u1*tw,ty,zd),dp(u1*bw,ty-th-(j%2?.018:0),zd+.012),dp(u0*bw,ty-th-((j+1)%2?.018:0),zd+.012),cMid,colA,colB,colA)
      }
     }
    }
    // Helper: pair of sculpted glittery miniature doll boots on a gold riser
    const miniBoots=(cx,by,cHi,cMid,cLo,sc=1)=>{
     bPrism((u=0,h=0,d=0)=>worldPt(cx+u,by+.028*sc+h,29.438+d),.34*sc,.052*sc,.062*sc,gold,brassLo,cream,plum)
     for(const s of [-1,1]){
      const bx=cx+s*.085*sc,bp=north(bx,by+.056*sc,29.442)
      bPrism((u=0,h=0,d=0)=>bp(u,.020*sc+h,.006+d),.098*sc,.040*sc,.046*sc,gold,brassLo,honey,plum)
      bPrism((u=0,h=0,d=0)=>bp(u,.125*sc+h,d),.082*sc,.175*sc,.040*sc,cMid,cLo,cHi,plum)
      bPrism((u=0,h=0,d=0)=>bp(u,.205*sc+h,.002+d),.088*sc,.026*sc,.044*sc,honey,gold,pureWhite,brassLo)
      star3d((u=0,h=0,d=0)=>bp(u,.12*sc+h,.026*sc+d),.024*sc,.008*sc,pureWhite,citrine,gold,5)
     }
    }
    // Helper: adorable jeweled alien-face or clasp keep purse
    const miniPurse=(cx,py,bodyC,trimC,isAlien=true)=>{
     const pp=north(cx,py,29.440)
     const out=strip((u,h)=>pp(u,h,0),.112,.092,.030),fr=strip((u,h)=>pp(u,h,.034),.098,.080,.026)
     band(out,fr,trimC,bodyC)
     fan(pp(0,0,.036),fr,bodyC,trimC)
     if(isAlien){
      // Mint alien face medallion + dark eyes + gold zipper stars
      jewel((u=0,h=0,d=0)=>pp(u,-.008+h,.038+d),.054,.044,.012,mint,sea,pureWhite,8)
      for(const s of [-1,1]){
       tri(pp(s*.042,.005,.046),pp(s*.075,.026,.044),pp(s*.046,-.018,.045),mint,pureWhite,sea)
       jewel((u=0,h=0,d=0)=>pp(s*.020+u,-.004+h,.050+d),.011,.014,.005,night,night,pureWhite,5)
      }
      for(const sx of [-.055,0,.055])star((u=0,h=0,d=0)=>pp(sx+u,.052+h,.040+d),.014,honey,4)
     }else{
      band(oval((u=0,h=0,d=0)=>pp(u,.092+h,.016+d),.048,.046),oval((u=0,h=0,d=0)=>pp(u,.092+h,.016+d),.036,.034,.008),gold,cream,8)
      heart((u=0,h=0,d=0)=>pp(u,.005+h,.042+d),.036)
     }
    }
    // Helper: sculpted iridescent star-wing hairpin
    const wingPin=(cx,py,cA,cB)=>{
     const wp=north(cx,py,29.442)
     for(const s of [-1,1]){
      tri(wp(0,0,.010),wp(s*.105,.068,.018),wp(s*.076,-.022,.014),pureWhite,cA,cB)
      tri(wp(0,0,.010),wp(s*.076,-.022,.014),wp(s*.048,-.056,.012),cB,rose,plum)
     }
     star3d((u=0,h=0,d=0)=>wp(u,.005+h,.020+d),.026,.008,pureWhite,honey,gold,5)
    }

    if(k===0){
     // Bay 1 (nearest right): Glitter platform boots on upper riser; star-wing hairpins + amethyst-star pearl earrings below
     miniBoots(xm,.94,ice,lilac,amethyst,1.12)
     bPrism((u=0,h=0,d=0)=>worldPt(xm+u,.46+h,29.436+d),.58,.24,.058,berry,mulberry,rose,deepPlum)
     wingPin(xm-.13,.66,aqua,lilac)
     for(const s of [-1,1]){
      const ex=xm+.13+s*.07
      tubeSeg(worldPt(ex,.78,29.442),worldPt(ex,.58,29.442),.005,gold,cream,4)
      star3d(north(ex,.71,29.446),.036,.012,pureWhite,amethyst,pink,5)
      jewel(north(ex,.60,29.446),.024,.026,.018,pearl,lavender,pureWhite,8)
     }
    }else if(k===1){
     // Bay 2: Ruffled lavender-periwinkle comet doll dress on hanger + two jeweled alien-face zip purses below
     miniDress(xm,1.62,lavender,periwinkle,amethyst,3,false)
     miniPurse(xm-.17,.54,rose,pink,true)
     miniPurse(xm+.17,.54,amethyst,mulberry,true)
    }else if(k===2){
     // Bay 3: Ruffled butter-yellow doll coat-dress on hanger + jeweled rose handbag, tiny coral boots & wing pin below
     miniDress(xm,1.62,cream,citrine,gold,2,true)
     miniPurse(xm-.17,.54,pink,gold,false)
     miniBoots(xm+.14,.34,peach,coral,mulberry,.78)
     wingPin(xm,.74,citrine,aqua)
    }else if(k===3){
     // Bay 4: Ruffled coral-peach tiered party dress on hanger + aqua keep purse, star compact & tiny amethyst boots below
     miniDress(xm,1.62,peach,coral,berry,3,false)
     miniPurse(xm-.16,.54,teal,aqua,true)
     miniBoots(xm+.15,.34,lavender,amethyst,deepPlum,.78)
     star3d(north(xm,.74,29.445),.038,.010,pureWhite,honey,gold,5)
    }else{
     // Bay 5: Iridescent mint-and-rose star dress on hanger + paired star-wing hairpins & mini jeweled purses below
     miniDress(xm,1.62,ice,mint,teal,3,false)
     miniPurse(xm-.16,.54,gold,citrine,false)
     miniPurse(xm+.16,.54,lavender,amethyst,true)
     wingPin(xm,.74,rose,aqua)
    }
   }
  }
  // Two distinct, adorable sparkling alien fashion dolls on stepped gold turntable stands
  for(let i=0;i<2;i++){
   const opal=i===1,X=opal?30.40:29.36,Z=opal?29.16:29.22,S=opal?.86:1
   const dx=opal?.28:.42,dz=Math.sqrt(1-dx*dx),skin=opal?'#f8eaff':'#73ffd0',shade=opal?'#a47ed8':'#078e95'
   const point=(u,h,d)=>[X-29.25+S*(-dx*u-dz*d),1.90+S*h,31.3-Z+S*(dz*u-dx*d)]
   const doll=(x,y,z)=>(u=0,h=0,d=0)=>point(x+u,y+h,z+d)
   const gem=(x,y,z,w,h,d,c,lo=plum,n=8)=>jewel(doll(x,y,z),w,h,d,c,lo,pureWhite,n)
   // Stepped gold-and-velvet turntable stand grounded cleanly on countertop (y = 1.838..1.90)
   const base=top(X-29.25,1.838,31.3-Z)
   rim(base,.225,.162,.024,brass,brassLo,14)
   rim(top(X-29.25,1.862,31.3-Z),.212,.152,.020,mulberry,plum,14)
   rim(top(X-29.25,1.882,31.3-Z),.205,.148,.018,honey,gold,14)
   fan(base(0,0,.063),oval(base,.184,.132,.063,12),plum,'#a74b7d')
   // Legs, sparkling boots & Opaline's flowing glacial-aqua cape
   for(const s of [-1,1]){
    gem(s*.058,.127,0,.037,.111,.047,skin,shade)
    gem(s*.062,.049,.018,.054,.054,.080,opal?gold:'#9d1abd',opal?brassLo:plum)
    bPrism(doll(s*.062,.012,.018),.084,.024,.128,gold,brassLo,honey,plum)
    star(doll(s*.061,.068,.085),.024,honey)
    if(opal){
     tri(point(s*.055,.306,-.042),point(s*.185,.142,-.048),point(s*.052,.098,.062),pureWhite,aqua,shade)
     tri(point(s*.055,.306,-.042),point(s*.142,.188,-.072),point(s*.185,.142,-.048),ice,lavender,amethyst)
    }
   }
   // Double-tiered ruffled skirt (Mint alien: hot-magenta & coral-orange ruffled tutu; Opaline: iridescent aqua-pearl flare)
   const pleats=(y,r)=>ring(12,(t,k)=>point(r*sin(t),y-.026*(k%2),r*cos(t)))
   const hem=pleats(.196,.168),waist=pleats(.250,.074)
   band(hem,pleats(.168,.148),gold,opal?pureWhite:'#ff7222')
   around(hem,(a,b,j,k)=>quad(a,b,waist[k],waist[j],j%2?pureWhite:mulberry,opal?aqua:pink,opal?periwinkle:rose,j%2?blush:plum))
   if(!opal){
    const hem2=pleats(.214,.148)
    around(hem2,(a,b,j,k)=>quad(a,b,waist[k],waist[j],j%2?blush:pink,rose,pink,mulberry))
   }
   // Fitted bodice: Mint alien = striped gold-citrine, magenta & ink-plum; Opaline = pearl-white with saffron origami collar
   const shirt=(h,r)=>ring(8,t=>point(sin(t)*r,h,cos(t)*r))
   for(let j=0;j<4;j++){
    const c=opal?(j<3?pearl:gold):[pink,citrine,night,citrine][j]
    const c2=opal?(j<3?ice:honey):[rose,gold,plum,honey][j]
    band(shirt(.232+j*.028,.072+j*.006),shirt(.260+j*.028,.078+j*.006),c,c2)
   }
   if(opal){
    // Folded saffron-gold origami collar + tiny pearl belt chain
    for(const s of [-1,1])tri(point(0,.334,.068),point(s*.108,.318,.042),point(s*.042,.266,.088),cream,gold,citrine)
    for(let k=-2;k<=2;k++)gem(k*.028,.235,.074,.010,.010,.008,pearl,gold,5)
   }
   star3d(doll(0,.284,.092),.052,.014,pureWhite,opal?gold:citrine,gold,5)
   // Tiny iridescent faceted fairy wings on Mint alien's upper back!
   if(!opal){
    for(const s of [-1,1]){
     // Upper fairy wing lobe
     tri(point(s*.042,.298,-.062),point(s*.215,.392,-.115),point(s*.185,.285,-.098),pureWhite,ice,aqua)
     tri(point(s*.042,.298,-.062),point(s*.185,.285,-.098),point(s*.105,.258,-.082),blush,lavender,lilac)
     // Lower fairy wing lobe
     tri(point(s*.038,.272,-.060),point(s*.158,.256,-.092),point(s*.128,.182,-.082),ice,blush,rose)
    }
   }
   // Arms, puff shoulders, stacked rainbow bangles & Opaline's rainbow crystal hand-fan
   for(const s of [-1,1]){
    const wave=(opal?-1:1)===s,hand=doll(s*(wave?.226:.156),wave?.414:.218,.069)
    gem(s*.092,.298,.004,.054,.054,.054,opal?gold:citrine,opal?brassLo:pink)
    const wrist=(d,r)=>ring(6,t=>point(s*(.092+d*(wave?.136:.065))+r*cos(t)*.65,.301+d*(wave?.114:-.084)+r*cos(t)*(wave?-.76*s:.76*s),.009+d*.06+r*sin(t)))
    band(wrist(0,.034),wrist(1,.027),shade,skin)
    jewel(hand,.035,.038,.038,skin,shade)
    if(wave){
     for(let k=0;k<4;k++)band(wrist(.37+.126*k,.046),wrist(.485+.126*k,.046),[pink,citrine,aqua,lilac][k],k%2?gold:pureWhite)
     if(!opal){
      // Dangling mini faceted fairy/butterfly charm from Mint alien's wrist
      for(const bs of [-1,1])tri(point(s*.174,.352,.098),point(s*.174+bs*.034,.368,.102),point(s*.174+bs*.024,.328,.098),pureWhite,lilac,aqua)
     }else{
      // 5-blade iridescent rainbow crystal fan held in Opaline's hand
      for(let k=-2;k<=2;k++){
       const t=k*.34-.35,c=[pink,citrine,emerald,aqua,amethyst][k+2]
       const a=hand(),b=hand(.162*sin(t),.162*cos(t)),l=hand(.098*sin(t-.18),.098*cos(t-.18)),r=hand(.098*sin(t+.18),.098*cos(t+.18))
       tri(a,l,b,shade,c,pureWhite);tri(a,r,b,c,pureWhite,c)
      }
     }
    }
   }
   // Sculpted faceted head, expressive alien eyes, blush cheeks & hair/ear-fins
   const profile=[[.338,.047,.061],[.393,.142,.124],[.486,.174,.143],[.558,.138,.118],[.592,.058,.070]]
   const head=([h,w,d])=>ring(12,t=>point(w*sin(t),h,d*cos(t)))
   for(let k=1;k<profile.length;k++){
    const lo=head(profile[k-1]),hi=head(profile[k])
    around(lo,(a,b,j,l)=>quad(a,b,hi[l],hi[j],k===1?shade:skin,k===1?shade:skin,k>2&&j%3===0?pureWhite:skin,k===4?pureWhite:skin))
   }
   fan(point(0,.606,0),head(profile[4]),pureWhite,skin)
   fan(point(0,.341,0),head(profile[0]),shade)
   for(const s of [-1,1]){
    const eye=doll(.071*s,.455,.132)
    if(s<0||opal){
     const iris=opal?gold:'#b5228c',height=opal?.028:.056
     jewel(eye,.048,height,.017,plum,night,night)
     gem(s*.071,.451,.149,.032,height*.74,.007,iris,night)
     gem(s*.068,.457,.155,.019,height*.50,.005,night,night,6)
     fan(eye(-.01,.012,.033),oval(eye,.012,.013,.034,4).map(([x,y,z])=>[x-.004,y+.012,z-.009]),pureWhite)
    }else{
     tri(eye(-.044,-.014,.012),eye(.006,.018,.014),eye(.052,.007,.010),night)
     tri(eye(.006,.018,.014),eye(.052,.007,.010),eye(.066,.036,.009),night)
    }
    gem(s*.104,.412,.106,.026,.012,.008,blush,pink,6)
    if(!opal){
     // Pointed elfin mint ear fins + faceted twin violet puff buns with golden stars + curved feeler antennae
     const tip=point(s*.232,.498,0),ear=point(s*.146,.474,.04)
     tri(ear,tip,point(s*.158,.402,.042),pureWhite,skin,shade)
     tri(ear,point(s*.210,.483,.01),point(s*.164,.429,.038),pink,pureWhite,blush)
     gem(s*.142,.554,-.038,.096,.100,.090,'#8421ce',mulberry,10)
     star3d(doll(s*.150,.574,.052),.044,.012,pureWhite,honey,gold,5)
     const root=point(s*.035,.562,.055),bend=point(s*.068,.670,.034),end=point(s*.118,.692,.023)
     quad(root,point(s*.048,.562,.060),point(s*.078,.664,.037),bend,skin,shade,pureWhite,skin)
     tri(bend,point(s*.078,.664,.037),end,pureWhite,skin,lime)
     gem(s*.118,.692,.023,.021,.021,.022,honey,gold,6)
    }else{
     // Sleek pearl-white Opaline's fanned rainbow crystal ear-fin hair flanking both sides of her head!
     const finCols=[pink,citrine,emerald,aqua,amethyst]
     for(let f0=0;f0<5;f0++){
      const ang=-.45+f0*.36,len=.145+.035*(f0%2),cF=finCols[f0]
      const r0=point(s*.138,.472+.018*f0,-.012),r1=point(s*.132,.448+.016*f0,.010)
      const ft=point(s*(.145+len*cos(ang)),.485+len*sin(ang),-.045-.012*f0)
      tri(r0,r1,ft,pearl,cF,pureWhite)
     }
    }
   }
   tri(point(-.035,.399,.132),point(.035,.400,.132),point(.002,.373,.121),plum,night,pink)
   if(opal){
    // Swept-back iridescent pearl droplet crest + three gold forehead pips
    const crest=[[0,.538,.014],[.086,.640,-.042],[.178,.592,-.054],[.200,.362,-.064]]
    const section=([u,h,v],k)=>ring(6,t=>point(u+.052*cos(t),h+.045*sin(t)*k,v+.054*sin(t)))
    for(let k=1;k<3;k++)band(section(crest[k-1],k-1),section(crest[k],k),k===1?skin:aqua,pureWhite)
    fan(point(...crest[3]),section(crest[2],2),shade,[skin,pureWhite,lilac,aqua])
    for(let k=-1;k<=1;k++)gem(k*.028,.538-.018*Math.abs(k),.135,.010,.012,.009,gold)
   }
  }
  finishBatch('Charmstorm · compact and dress-up charms')

  // ---- Pass 2: Overhead iridescent faceted prism-ribbon ceiling canopy + twin crystal & brass chandeliers (+1 draw call)
  {
   // Sweeping backlit faceted opal kite ribbons streaming overhead in forced perspective along Charmstorm aisle
   // Strictly above y >= 3.68 and clear of Bohemian Blends (x >= 30.96, z <= 29.10) & Charmstorm Studio sign (y <= 2.63).
   const opalRib=[ice,aqua,periwinkle,lilac,blush,peach,honey,pureWhite]
   const opalLo=['#46a8e8','#5266d8','#7f3ec4','#b8368f','#d95b96','#e88c68','#7f6ce0','#42c2d8']
   const prismWave=(x0,x1,z0,z1,yBase,amp,nx,nz,phase)=>{
    const pt=(i,j)=>{
     const u=i/nx,v=j/nz,wx=x0+(x1-x0)*u,wz=z0+(z1-z0)*v
     const fold=(j%2?.18:-.14)*sin(PI*u+.4)+amp*sin(u*PI*2.2+phase)*(.45+.55*sin(PI*v))
     const wy=yBase+fold+(i%2?.09:-.07)*sin(PI*v)
     return worldPt(wx,wy,wz)
    }
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
     const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1)
     const idx=(i*2+j+phase)%opalRib.length,idx2=(idx+2)%opalRib.length
     const hi=(i+j)%3===0?pureWhite:opalRib[idx]
     tri(a,b,c,opalRib[idx],hi,opalLo[idx2])
     tri(a,c,d,opalLo[idx],opalRib[idx2],(i+j)%4===0?pureWhite:opalRib[(idx+4)%opalRib.length])
    }
    // Deep mulberry-plum edge ribs + tiny gilt diamond clasps along ribbon boundaries
    for(const j of [0,nz]){
     for(let i=0;i<nx;i++){
      const a=pt(i,j),b=pt(i+1,j)
      tubeSeg([a[0],a[1]+.02,a[2]],[b[0],b[1]+.02,b[2]],.026,deepPlum,mulberry,5)
      if(i%2===0)jewel((u=0,h=0,v=0)=>[a[0]+u,a[1]-.015+h,a[2]+v],.045,.032,.038,gold,brassLo,pureWhite,6)
     }
    }
   }
   // Primary dramatic prism canopy wave sweeping directly over the Charmstorm aisle
   prismWave(27.4,34.4,29.52,32.45,4.18,.34,11,4,0)
   // Secondary flanking prism wave over the near right boutique (strictly west of Bohemian Blends at x 30.96)
   prismWave(27.2,30.72,27.85,29.38,4.08,.26,6,3,3)
   // Distant deeper prism wave stepping higher toward the Jewelry court
   prismWave(31.2,35.6,29.55,32.75,4.62,.24,7,3,5)
   // Two glowing electric-cyan architectural cove light slits tucked between dark soffit bands (matching 06.png upper ceiling)
   for(const [x0,x1,y,z] of [[28.4,31.2,3.88,31.95],[30.6,33.4,4.28,31.82]]){
    quad(worldPt(x0,y,z-.06),worldPt(x1,y+.08,z-.06),worldPt(x1,y+.08,z+.06),worldPt(x0,y,z+.06),aqua,pureWhite,ice,aqua)
   }
   // Twin delicate multi-tier faceted crystal & brass chandeliers hanging cleanly overhead above the open aisle
   for(const [cx,cy,cz,R,N,ceilY] of [
    [31.05,3.16,30.72,.56,16,4.55],   // Hero multi-tier chandelier over Charmstorm aisle
    [33.35,3.22,30.88,.38,12,4.72]    // Smaller receding sister chandelier toward Jewelry court
   ]){
    const big=R>.45,o=worldPt(cx,cy,cz),topO=worldPt(cx,ceilY,cz)
    // Turned brass ceiling medallion + slender central stem
    rim(top(o[0],ceilY,o[2]),big?.14:.10,big?.14:.10,.032,brass,brassLo,12)
    tubeSeg(topO,[o[0],cy-.18,o[2]],big?.012:.009,gold,cream,6)
    // 6 slender brass suspension spokes fanning to main hoop + upper crown ring
    const uR=R*.52,uY=cy+(big?.28:.21)
    for(let s=0;s<6;s++){
     const a=s*tau/6+.26
     const mainP=[o[0]+R*cos(a),cy+.03,o[2]-R*sin(a)],upP=[o[0]+uR*cos(a),uY,o[2]-uR*sin(a)]
     tubeSeg([o[0],ceilY-.04,o[2]],upP,.006,gold,cream,5)
     tubeSeg(upP,mainP,.006,cream,gold,5)
    }
    // Helper for double-beveled golden hoop ring
    const hoopRing=(rad,h,thick,ht,segs=24)=>{
     const rO=ring(segs,t=>[o[0]+(rad+thick)*cos(t),h-ht,o[2]-(rad+thick)*sin(t)])
     const rT=ring(segs,t=>[o[0]+(rad+thick)*cos(t),h+ht,o[2]-(rad+thick)*sin(t)])
     const rI=ring(segs,t=>[o[0]+(rad-thick)*cos(t),h+ht,o[2]-(rad-thick)*sin(t)])
     const rB=ring(segs,t=>[o[0]+(rad-thick)*cos(t),h-ht,o[2]-(rad-thick)*sin(t)])
     band(rO,rT,brass,honey);band(rT,rI,cream,gold);band(rI,rB,gold,brassLo);band(rB,rO,brassLo,gold)
    }
    hoopRing(R,cy,.022,big?.036:.028,24)
    hoopRing(uR,uY,.015,big?.022:.018,18)
    // Upper tier mini crystal prism drops
    const dropPalette=[[ice,aqua,pureWhite,lilac],[rose,blush,pureWhite,amethyst],[lilac,periwinkle,pureWhite,ice],[citrine,honey,pureWhite,rose]]
    for(let k=0;k<8;k++){
     const a=k*tau/8+.2,px=o[0]+uR*cos(a),pz=o[2]-uR*sin(a),len=big?.11:.08
     tubeSeg([px,uY-.02,pz],[px,uY-len,pz],.003,gold,cream,4)
     crystalDrop(px,uY-len-.035,pz,big?.030:.022,big?.062:.046,big?.030:.022,dropPalette[k%4],6)
    }
    // Main hoop finials, graduated faceted crystal prism drops & looped pearl festoons
    for(let k=0;k<N;k++){
     const a=k*tau/N,an=(k+1)*tau/N,px=o[0]+R*cos(a),pz=o[2]-R*sin(a)
     const len=(big?.13:.095)+(k%3)*(big?.055:.038)
     tubeSeg([px,cy-.03,pz],[px,cy-len,pz],.0035,gold,honey,4)
     crystalDrop(px,cy-len-(big?.048:.035),pz,big?.044:.032,big?.098:.072,big?.044:.032,dropPalette[k%4],6)
     // Tiny vertical brass crown pip on upper rim
     jewel((u=0,h=0,v=0)=>[px+u,cy+(big?.058:.044)+h,pz+v],.014,.024,.014,honey,brass,pureWhite,5)
     // Looped pearl & blush bead festoon swag between adjacent rim drops
     if(k%2===0)for(let m=1;m<6;m++){
      const t=m/6,ang=a+(an-a)*2*t,sag=(big?.125:.088)*sin(t*PI)
      jewel((u=0,h=0,v=0)=>[o[0]+R*cos(ang)+u,cy-.035-sag+h,o[2]-R*sin(ang)+v],.013,.014,.013,m%2?pearl:blush,lilac,pureWhite,5)
     }
    }
    // Radiant central 3D faceted 6-point opal-violet-and-white crystal star gem twinkling at chandelier core!
    const starY=cy-(big?.26:.20)
    const starR=big?.19:.13,starD=big?.065:.045
    // Crossed perpendicular 3D crystal starburst planes so it gleams brightly from any aisle angle
    star3d((u=0,h=0,v=0)=>[o[0]+u,starY+h,o[2]+v],starR,starD,pureWhite,blush,amethyst,6)
    star3d((u=0,h=0,v=0)=>[o[0]+v,starY+h,o[2]+u],starR,starD,pureWhite,ice,aqua,6)
    crystalDrop(o[0],starY-starR*.92,o[2],big?.042:.030,big?.095:.068,big?.042:.030,[ice,pureWhite,blush,amethyst,aqua,pureWhite],6)
   }
  }
  finishBatch('Charmstorm · prism canopy and crystal chandeliers')
 }
