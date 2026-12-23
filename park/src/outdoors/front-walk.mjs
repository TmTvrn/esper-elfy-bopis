// The split-seed arrival arch and the walk to the doors. Plan coordinates. Holds the painted-mesh helpers its parts share.
import * as T from 'three'
import {ctx, tau, sin, cos} from '../core/scene-context.mjs'
import {addScaled,cross} from '../core/points.mjs'
import {aroundCircle} from '../core/lists.mjs'
import {buildArrivingTravellers} from './arriving-travellers.mjs'
import {buildFrontWalkGarden} from './front-walk-garden.mjs'
import {buildFrontWalkWindows} from './front-walk-windows.mjs'
import {buildSeedArch} from './seed-arch.mjs'
import {layFrontWalkPaving} from './front-walk-paving.mjs'
import {pi,gold,honey,light,bronze,ink,teal,mint,pearl,unit,diff,mid,up} from './front-walk-palette.mjs'

export function buildFrontWalk(){
 const site=ctx.group('Site')
 const colors=new Map(), rgb=c=>{
   if(typeof c!=='string')return c
   if(!colors.has(c))colors.set(c,new T.Color(c).toArray())
   return colors.get(c)
 }
 const tone=(c,k)=>rgb(c).map(ch=>ch*k)
 // One baked colour stream per visibility group. Narrow piping uses open-ended polygon sweeps.
 const xyz=[], tints=[], shadowPos=[], shadowColor=[]
 function tri(a,b,c,A,B=A,C=A){
   xyz.push(...a,...b,...c);tints.push(...rgb(A),...rgb(B),...rgb(C))
 }
 function quad(a,b,c,d,A,B=A,C=A,D=A){tri(a,b,c,A,B,C);tri(c,d,a,C,D,A)}
 function flush(group,name){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
   const o=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
   o.name=name;o.scale.z=-1;group.add(o)
   xyz.length=tints.length=0
 }
 // Grounded, softly feathered apricot penumbra and tighter violet contact.
 function shade(x,z,w,d,y=.014,opacity=.48,col='#341847'){
   const ring=aroundCircle(12,a=>[x+w*cos(a),y,z+d*sin(a)])
   for(let i=0;i<12;i++){
     shadowPos.push(x,y,z,...ring[i],...ring[(i+1)%12])
     shadowColor.push(...rgb(col),opacity,...rgb(col),0,...rgb(col),0)
   }
 }
 function skin(a,b,c,d=c,rim=true){
   for(let j=0;j<a.length;j++){
     let k=(j+1)%a.length, fac=rim?.78+.23*cos(tau*(j+.5)/a.length+1.45):1
     const lo=tone(c,fac),hi=tone(d,fac)
     quad(a[j],a[k],b[k],b[j],lo,lo,hi,hi)
   }
 }
 // Revolve an eccentric section table. Last two entries shift the centres for pose and lean.
 function lathe([x,y,z],table,n=9){
   let prev,last,col
   for(let [h,w,d,c,u=0,v=0] of table){
     const p=[x+u,y+h,z+v],ring=aroundCircle(n,a=>addScaled(p,[cos(a)*w,0,sin(a)*d]))
     if(prev){
       if(!w)prev.forEach((q,i)=>tri(q,prev[(i+1)%n],p,col,tone(col,.72+.24*cos(i*tau/n)),c))
       else if(!last)ring.forEach((q,i)=>tri(q,ring[(i+1)%n],prev[0],c,tone(c,.78),col))
       else skin(prev,ring,col,c)
     }
     prev=ring;last=w;col=c
   }
 }
 function oval(p,w,h,d,c,hi=tone(c,1.35),n=8){
   lathe(p,[[-h,0,0,tone(c,.39)],[-h*.62,w*.79,d*.79,tone(c,.66)],[.06*h,w,d,c],[.73*h,w*.71,d*.71,hi],[h,0,0,hi]],n)
 }
 function pipe(path,r,c,n=5){
   let prev,normal
   for(let i=0;i<path.length;i++){
     const p=path[i],t=unit(diff(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]))
     const u=unit(cross(t,normal||(Math.abs(t[1])>.93?[1,0,0]:up))),v=cross(u,t)
     normal=v
     const ring=aroundCircle(n,a=>addScaled(addScaled(p,u,cos(a)*r),v,sin(a)*r))
     if(prev)skin(prev,ring,c)
     prev=ring
   }
 }
 function blade(root,tip,span,c,edge=light,bulge=[0,0,-.08]){
   const m=addScaled(mid(root,tip,.42),bulge), l=addScaled(m,span),r=addScaled(m,span,-1),vein=addScaled(m,bulge)
   for(const [j,b] of [l,r].entries()){
     const side=tone(c,j?.52:.95)
     tri(root,b,vein,tone(c,.36),side,edge)
     tri(b,tip,vein,side,edge,edge)
     tri(root,b,tip,tone(c,.45),side,edge)
   }
 }
 function cutBox([x,y,z],w,h,d,c){
   const v=([a,b,e])=>[x+a*w*.5,y+b*h*.5,z+e*d*.5]
   const a=[[1,-1,1],[1,-1,-1],[-1,-1,-1],[-1,-1,1]].map(v),b=a.map(p=>addScaled(p,up,h))
   skin(a,b,tone(c,.72),c)
   quad(...a,tone(c,.55));quad(...b,tone(c,1.25))
 }
 function jewel(p,s,c=pearl){oval(p,s,s*1.14,s,c,pearl,5)}
 function eye(p,w,dx=0){
   oval(p,w,1.26*w,w*.82,'#140e28','#382941',10)
   oval(addScaled(p,[-w*.23+dx,w*.54,-w*.68]),w*.32,w*.36,w*.24,pearl,'#ffffff',6)
   oval(addScaled(p,[w*.23+dx,-w*.31,-w*.75]),w*.14,w*.14,w*.14,mint,pearl,5)
 }
 // Five-sided pointed quartz crystal prism for split geode cavities and cliff mineral blooms.
 function crystal(root,dir,r,len,lo='#46186e',midC='#b457f5',tipC='#fff2fd'){
   const d=unit(dir),u=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:up)),v=cross(u,d)
   const base=aroundCircle(5,a=>addScaled(addScaled(root,u,cos(a)*r),v,sin(a)*r))
   const shoulder=aroundCircle(5,a=>addScaled(addScaled(addScaled(root,d,len*.72),u,cos(a)*r*.84),v,sin(a)*r*.84))
   const tip=addScaled(root,d,len)
   for(let i=0;i<5;i++){
     const k=(i+1)%5, f=.72+.34*cos(tau*(i+.4)/5+1.1)
     quad(base[i],base[k],shoulder[k],shoulder[i],tone(lo,f),tone(lo,f*.9),tone(midC,f*1.05),tone(midC,f))
     tri(shoulder[i],shoulder[k],tip,tone(midC,f),tone(midC,f*1.12),tipC)
   }
 }
 // Faceted wrought-brass hanging lantern with warm glowing core.
 function lantern(p,s,warm='#fff184'){
   const [x,y,z]=p
   lathe([x,y,z],[[.34*s,0,0,gold],[.24*s,.22*s,.22*s,bronze],[.18*s,.25*s,.25*s,honey],[.08*s,.19*s,.19*s,warm],[-.14*s,.15*s,.15*s,pearl],[-.22*s,.18*s,.18*s,gold],[-.34*s,0,0,bronze]],6)
   for(let j=0;j<6;j++){
     const a=j*pi/3
     pipe([[x+.21*s*cos(a),y+.18*s,z+.21*s*sin(a)],[x+.17*s*cos(a),y-.2*s,z+.17*s*sin(a)]],.022*s,bronze,3)
   }
 }
 // Catenary lantern garland with alternating glowing teardrop lanterns and mint/gold beads.
 function garland(a,b,sag,n,s=.26){
   const pts=Array.from({length:n*2+1},(_,i)=>{
     const t=i/(n*2), p=mid(a,b,t)
     return [p[0],p[1]-4*sag*t*(1-t),p[2]]
   })
   pipe(pts,.02,bronze,4)
   for(let i=1;i<pts.length-1;i++){
     if(i%2===1){
       const q=pts[i]
       pipe([q,addScaled(q,up,-.12*s)],.014,gold,3)
       lantern(addScaled(q,up,-.44*s),s)
     }else jewel(pts[i],.052,i%4===0?mint:honey)
   }
 }
 // Miniature low-poly toy rocket for illuminated shop shelves and display recesses.
 function rocketToy(p,s,bodyCol='#f9576d',finCol=mint){
   const [x,y,z]=p
   lathe(p,[[0,.09*s,.09*s,ink],[.12*s,.15*s,.15*s,bodyCol],[.44*s,.17*s,.17*s,tone(bodyCol,1.15)],[.68*s,.1*s,.1*s,honey],[.88*s,0,0,pearl]],7)
   for(let j=0;j<3;j++){
     const a=j*tau/3+.4
     blade([x+.1*s*cos(a),y+.26*s,z+.1*s*sin(a)],[x+.28*s*cos(a),y-.02*s,z+.28*s*sin(a)],[0,.07*s,0],finCol,light)
   }
   jewel([x,y+.4*s,z-.16*s],.055*s,mint)
 }
 // Framed printed-sleeve toy box set for shop shelves and window counters.
 function boxSet(p,w,h,d,boxCol,accentCol=honey){
   const [x,y,z]=p
   cutBox(p,w,h,d,boxCol)
   cutBox([x,y,z-d*.51],w*.82,h*.66,.02,pearl)
   cutBox([x,y-.04*h,z-d*.525],w*.62,h*.28,.025,accentCol)
   jewel([x-w*.18,y+.08*h,z-d*.54],h*.13,teal)
 }
 function tuft(x,y,z,r,kind=0){
   const [shadeCol,tip]=[['#1e8268','#c6fa3f'],['#146763','#4af4ba'],['#a31a5d','#ff8298']][kind]
   for(let i=0;i<9;i++){
     const a=i*2.4+x,H=(.46+i*.09)*r,b=(1.08-i*.082)*r
     blade([x,y,z],[x+b*cos(a),y+H,z+b*sin(a)],[-.2*r*sin(a),.045*r,.2*r*cos(a)],shadeCol,tip,[0,.15*r,0])
   }
 }
 const {cut}=layFrontWalkPaving({tone,quad,site,tri,cutBox,shadowPos,shadowColor,rgb})
 buildSeedArch({tuft,quad,jewel,cutBox,cut,lathe,pipe,rocketToy,oval,blade,tri,tone,crystal,shade,garland})
 const {engine,parcel}=buildFrontWalkWindows({oval,blade,pipe,cutBox,quad,lantern,tone,tri,boxSet,jewel,rocketToy,eye,lathe})
 buildFrontWalkGarden({tuft,blade,pipe,lathe,jewel,oval,crystal,shade,eye})
 flush(site,'Split seed arch, promenade and terrace springs')

 function softShadows(group){
   const shadows=new T.BufferGeometry()
   shadows.setAttribute('position',new T.Float32BufferAttribute(shadowPos,3))
   shadows.setAttribute('color',new T.Float32BufferAttribute(shadowColor,4))
   const penumbra=new T.Mesh(shadows,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,forceSinglePass:true}))
   penumbra.name='Contact and dapple on promenade';penumbra.scale.z=-1;group.add(penumbra)
   shadowPos.length=shadowColor.length=0
 }
 softShadows(site)
 buildArrivingTravellers({shade,pipe,oval,lathe,tone,blade,jewel,cutBox,eye,engine,parcel,tri,flush,softShadows})
 ctx.group('Site')
}
export {buildFrontWalk as arrival} // forward
