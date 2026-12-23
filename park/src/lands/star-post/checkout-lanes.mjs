// One checkout lane of Star Post: counter, clerk side and fascia.
import {ctx,sin,cos} from '../../core/scene-context.mjs'
import * as T from 'three'
import {PI,shadow,compass,deep,teal,shine,amber,bronze,CREAM,GOLD,W,face,candyJar,CAP,wings,turn,giftBox} from './star-post-shapes.mjs'
import {sundry} from './dispatch-clerk.mjs'
import {pack} from './postmaster.mjs'

export function lane(b,glass,prints,x0,i,addFascia,addLacquer){
 const {box,put}=ctx,x=x0+.35,px=x0+1.475,now=ctx.P.streets
 // Thin carrying handles need four sides, with the ends buried in the rim.
 const beam=(a,d,r,c)=>{
   const v=new T.Vector3(...d).sub(new T.Vector3(...a)).normalize()
   const side=new T.Vector3(1,0,0).cross(v).normalize(),up=side.clone().cross(v)
   const p=(o,i)=>new T.Vector3(...o).addScaledVector(side,r*sin(i*PI/2)).addScaledVector(up,r*cos(i*PI/2)).toArray()
   for(let i=0;i<4;i++)b.quad(p(a,i),p(a,i+1),p(d,i+1),p(d,i),c,.8,1,1.31,1)
 }
 // Painted floor contact shadow under each checkout counter pod (flat inlay, zero barrier).
 shadow(b,x,4.5,.74,3.04,.08)
 // Inset stripes end short of the existing JOIN arrows.
 for(const s of [-1,1]){
   for(const [off,w] of [[.57,.023],[.63,.04]])box(px+s*off,.117,7.3,w,.003,2.5,'#dd893a')
   for(const [z,d] of [[6.101,.025],[6.046,.047],[8.55,.024]])box(px+s*.283,.117,z,.567,.003,d,'#dd893a')
 }
 compass(b,(u,v,d)=>[px+v,.119+d,(7.3)-u],.259,.143,.003)
 // Clipped cornice, brass bump strip, dark toe kick and the lit shelf reveal.
 const body=(y,w,l,k=.064)=>[[-w,-l+k],[-w+k,-l],[w-k,-l],[w,-l+k],[w,l-k],[w-k,l],[-w+k,l],[-w,l-k]].map(([a,c])=>[x+a,y,4.5+c])
 const edge=[[.08,.36,1.513],[.126,.358,1.515,deep],[.297,.358,1.515,teal],[.317,.368,1.519,shine],[.358,.367,1.518,amber],[.371,.357,1.509,bronze],
             [.977,.357,1.509,'#ed6848'],[1.054,.364,1.517,'#fb784e'],[1.08,.371,1.52,amber],[1.178,.367,1.515,'#ffc482'],[1.198,.344,1.488,CREAM]]
 for(let j=1;j<edge.length;j++){
   const a=body(...edge[j-1].slice(0,3)),d=body(...edge[j].slice(0,3))
   let perim=0
   for(let k=0;k<8;k++){
     const t=(k+1)%8
     const seg=Math.hypot(a[t][0]-a[k][0],a[t][2]-a[k][2])
     const u0=perim/.6,u1=(perim+seg)/.6
     perim+=seg
     if(j===6&&(k===3||k===7))continue
     // M14 (#149): North (k=5, z=6.009) & South (k=1, z=2.991) till fascia bays (0.586 m x 0.606 m, 1x1 star repeat).
     if(j===6&&(k===1||k===5)){addFascia(a[k],a[t],d[t],d[k],0,0,k===1?1:-1);continue}
     // M14F (#158): Quiet peacock lacquer cabinet surround — lower plinth skirt (j=2), 45° returns flanking M14 enamel (j=6 k=0,2,4,6), and upper rail (j=7).
     if(j===2||j===7||(j===6&&k%2===0)){
       addLacquer(a[k],a[t],d[t],d[k],u0,u1,edge[j-1][0]/.6,edge[j][0]/.6,k%2?.86:.94,.9,k%2?1.02:1.08,1.04)
       continue
     }
     b.quad(a[k],a[t],d[t],d[k],edge[j][3],k%2?.56:.84,.72,k%2?.94:1.28,1)
   }
 }
 // End-panel brass bump-guards & corner rivets on north and south faces of each counter pod.
 for(const t of [-1,1]){
   box(x,.208,4.5+t*1.516,.48,.045,.018,bronze)
   for(const s of [-1,1])put('stone',x+s*.24,.208,4.5+t*1.52,.02,.024,.018,GOLD,0,0,0,true)
 }
 for(const s of [-1,1]){
   const fx=x+s*.333,dir=s<0?W:PI/2
   box(fx,.678,4.5,.01,.596,2.649,'#371932',0,0,0,true)
   box(fx+s*.007,.434,4.5,.024,.036,2.637,'#ecac78')
   for(const t of [-1,1]){
     box(x+s*.351,.677,4.5+t*1.362,.014,.604,.145,'#0b5261')
     put('stone',x+s*.362,.208,4.5+t*1.303,.018,.027,.027,GOLD,0,0,0,true)
     put('stone',x+s*.362,.208,4.5+t*.58,.015,.022,.022,GOLD,0,0,0,true)
   }
   {for(let j=0;j<5;j++){const z=4.5+(2-j)*.509;sundry(b,face(fx+s*.017,.453,z,dir),(j+i+(s>0?2:0))%5,i+j);box(fx+s*.01,.955,z,.022,.015,.149,'#fff7a0',0,0,0,true)};continue}
   if(i===7&&s<0)continue // bespoke double-deck display in postmaster
   for(let j=0;j<5;j++){
     const z=4.5+(2-j)*.509,id=[3,0,1,4,5][(j+i+4)%5]
     // Alternate slots show a glass candy jar.
     if(s<0&&j===0&&i%2===1){
       candyJar(b,glass,fx-.01,.453,z,.128,.415,CAP[(i+j)%6],i*5+j,.026)
     }else{
       pack(b,prints,face(fx+s*.017,.453,z,dir),id,.449,id===4?.425:.47,.012)
     }
     box(fx+s*.01,.955,z,.022,.015,.149,'#fff7a0',0,0,0,true)
     // Crisp brass price-rail tick & tiny hanging blind-box charm accent on alternating slots.
     if(j<4)box(fx+s*.02,.435,z-.255,.016,.042,.016,GOLD)
     if((i+j)%3===1)put('stone',fx+s*.026,.905,z+.17,.022,.028,.022,CAP[(i+j)%6][j%4],0,0,0,true)
   }
 }
 // Tactile conveyor brass trim rails, glowing scanner pad bezel, crimson upright scanner, and POS visor hood.
 for(const s of [-1,1]){
   box(x+s*.282,1.205,4.5,.028,.031,2.856,bronze)
   box(x+s*.282,1.224,4.5,.016,.009,2.82,shine,0,0,0,true)
   for(const tz of [3.12,4.35,5.15,5.88])put('stone',x+s*.282,1.228,tz,.018,.014,.018,GOLD,0,0,0,true)
   // Glowing scanner pad brass/navy collar & status corner LEDs around z 4.961.
   box(x+s*.198,1.218,4.961,.026,.024,.43,deep)
   box(x+s*.198,1.232,4.961,.014,.008,.41,amber)
   for(const tz of [4.76,5.16])put('stone',x+s*.198,1.238,tz,.014,.01,.014,'#6ef8e2',0,0,0,true)
 }
 // Crimson upright barcode scanner beside the receipt slot (matches lane 7 & 8 red scanner silhouette).
 box(x+.135,1.275,4.765,.115,.135,.095,'#b81e3b')
 box(x+.135,1.345,4.765,.122,.028,.102,'#e63452')
 box(x+.135,1.305,4.815,.085,.048,.012,'#ff829c',0,0,0,true)
 // POS monitor beveled navy-and-brass visor hood (keeps both cyan screens 100% clear).
 box(x,1.824,4.5,.555,.046,.165,deep)
 box(x,1.85,4.5,.568,.018,.155,amber)
 put('stone',x-.22,1.855,4.5,.016,.016,.016,'#43e963',0,0,0,true)

 // Celestial brass-and-navy lane header frame, fluted mast collars, and glowing star-orb finial.
 // Preserves BOTH original seven-segment faces (|dx|<=.29, |dy|<=.28, z=5.456±.077) completely clear.
 for(const s of [-1,1]){
   wings(b,face(x,2.53,5.456+s*.072,s<0?0:PI),.328,.257,.128)
   box(x+s*.318,2.53,5.456,.033,.557,.178,amber)
   box(x+s*.336,2.53,5.456,.016,.58,.15,shine,0,0,0,true)
   box(x,2.53+s*.332,5.456,.71,.048,.195,deep)
   box(x,2.53+s*.352,5.456,.735,.022,.182,amber)
   for(const t of [-1,1])put('stone',x+t*.338,2.53+s*.325,5.456,.024,.024,.095,shine,0,0,0,true)
 }
 // Single lathed mast sleeve and cut emerald cabochon. The original
 // numeral faces, green lamp height and four retaining ribs stay in place.
 const stem=(t,u,v)=>[x+u,t,5.456+v]
 turn(b,stem,[[1.207,.104],[1.286,.104,GOLD],[1.299,.087,shine],[1.38,.052,deep]],8)
 turn(b,stem,[[1.757,.058],[1.795,.058,GOLD]],8)
 turn(b,stem,[[2.116,.052],[2.194,.095,deep],[2.221,.105,GOLD]],8)
 turn(b,stem,[[2.851,.116],[2.895,.116,bronze],[2.914,.104,shine],[2.914,.095,GOLD]],8)
 for(let j=0;j<8;j++){
   const p=(k,y,r)=>stem(y,r*cos(k*PI/4),r*sin(k*PI/4))
   const a=p(j,2.914,.094),d=p(j+1,2.914,.094),e=p(j+.5,3.017,.108)
   b.tri(a,d,e,j%2?'#2ee762':'#aaff23',.52,.88,1.72)
   b.tri(a,e,p(j-.5,3.017,.108),j%2?'#77ff68':'#22d865')
   b.tri(e,p(j-.5,3.017,.108),stem(3.127,0,0),j%2?'#cbff47':CREAM,.75,1,1.5)
   if(j%2)beam(a,p(j,3.016,.105),.009,amber)
 }
 // A curled ticket with separate printed fines, feeding out beside the screen.
 if(i%3===0){
   const paper=[[4.53,1.369],[4.632,1.451],[4.694,1.443],[4.731,1.399],[4.783,1.259],[4.848,1.232],[4.912,1.244]]
   const p=(j,s)=>[x-.15+s*.066,paper[j][1],paper[j][0]]
   for(let j=1;j<paper.length;j++)b.quad(p(j-1,-1),p(j-1,1),p(j,1),p(j,-1),CREAM,.83,.91,1,1)
   for(let j=0;j<4;j++)box(x-.15,1.384-j*.023,4.742+j*.009,.093,.009,.004,'#a1604c')
 }
 // Bag-well props (strictly inside counter footprint x±.26, z=3.15..4.10, zero aisle overhang).
 if(i===6){
   box(x,1.414,3.34,.409,.389,.441,deep)
   box(x,1.414,3.34,.416,.045,.448,amber)
   put('post',x,1.635,3.34,.207,.063,.207,GOLD)
   compass(b,face(x-.206,1.434,3.34,W),.12,.126,.018)
 }
 if(i%3===0||i===8){
   const F=face(x,1.228,3.889,W)
   const p=(s,t,y)=>F(s*(.221-y*.038),y*.419,t*(.155-y*.04))
   for(const s of [-1,1]){
     b.quad(p(-1,s,0),p(1,s,0),p(1,s,1),p(-1,s,1),'#ffbc70',.73,.87,1.2,1)
     for(const t of [-1,1])b.tri(p(s,t,0),p(s,t,1),F(s*.161,.37,0),'#d3814d',.62,1,.67)
     b.tri(p(s,-1,0),p(s,1,0),F(s*.161,.37,0),'#eb985e')
     let prev
     for(let j=0;j<7;j++){
       const q=F(.105*cos(j*PI/6),.41+.162*sin(j*PI/6),s*.079)
       if(prev)beam(prev,q,.009,amber)
       prev=q
     }
   }
   // Pastel tissue paper peek tucked inside the shopping bag.
   b.tri(F(-.12,.41,0),F(.04,.52,.03),F(.11,.41,-.02),CAP[i%6][0],1.1,1.2,1)
   b.tri(F(-.08,.41,-.02),F(-.04,.50,.04),F(.13,.41,.02),CAP[i%6][2],1,1.15,1.05)
   compass(b,(u,v,d)=>F(u,.192+v,.14-v*.096+d),.107,.134,.018)
 }else if(i%3===1){
   // Colorful reusable Esper Elfy shopping tote + compact woven basket at the bag well.
   const tc=['#16b5a8','#ff627e','#7b4ae2','#f7a828'][i%4]
   const F=face(x,1.228,3.66,W)
   const p=(s,t,y)=>F(s*(.195-y*.02),y*.34,t*(.145-y*.02))
   for(const s of [-1,1]){
     b.quad(p(-1,s,0),p(1,s,0),p(1,s,1),p(-1,s,1),tc,.76,.9,1.18,1.04)
     b.quad(p(s,-1,0),p(s,1,0),p(s,1,1),p(s,-1,1),tc,.64,.78,.98,.85)
     let prev
     for(let j=0;j<6;j++){
       const q=F(.085*cos(j*PI/5),.335+.12*sin(j*PI/5),s*.075)
       if(prev)beam(prev,q,.011,CREAM)
       prev=q
     }
   }
   compass(b,(u,v,d)=>F(u,.165+v,.138-v*.05+d),.085,.095,.014)
   // Compact stacked woven basket on the south end of the bag well (including Lane 8!).
   const bx=x,bz=3.26,by=1.228
   box(bx,by+.09,bz,.34,.18,.26,i===7?'#ff6b7c':'#1a9c9a')
   box(bx,by+.185,bz,.36,.024,.28,CREAM)
   box(bx,by+.09,bz,.35,.03,.27,GOLD)
   for(const s of [-1,1])beam([bx+s*.13,by+.195,bz-.11],[bx+s*.13,by+.195,bz+.11],.012,amber)
 }else{
   // Pair of colorful reusable baskets holding a tiny wrapped blind-box purchase.
   const bc=['#8e4ce8','#1db8a6','#ff6482','#ff9e36'][i%4]
   const bx=x,bz=3.52,by=1.228
   box(bx,by+.095,bz,.36,.19,.32,bc)
   box(bx,by+.195,bz,.385,.026,.345,shine)
   box(bx,by+.095,bz,.37,.035,.33,deep)
   for(const s of [-1,1])beam([bx+s*.14,by+.21,bz-.13],[bx+s*.14,by+.21,bz+.13],.012,GOLD)
   giftBox(b,face(bx,by+.22,bz,W),.18,.15,.18,CAP[i%6][0],GOLD)
 }
}
