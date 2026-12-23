// The planting of the High Orchard camp: the Rootlight bloom bench, the Loamlight leaf badge pole and the frond spiral planter.
import {ctx,cos,sin,V} from '../../core/scene-context.mjs'
import {slab,PI,FY,frame,imgMat,GN} from './camp-kit.mjs'
import * as T from 'three'
import loamlightBadge from '../../../assets/logos/loamlight-badge.png?inline'
import {tau} from '../../core/math.mjs'
import {orientation} from '../../core/orientation.mjs'

// ---------------------------------------------------------------------------------------------------------------------
// 098-099, 103  PLANT SECTION in A4's open west half: Rootlight bloom bench, leaf-badge placeholder, frond spiral planter.
//   bench centre (28.6, 40.2), spiral planter r 0.85 at (27.2, 40.2), badge pole at (28.6, 41.35) (were inside the lamp alcove).
//   Complements the garden seat's tall Rootlight glass case in the north bay (34.0, 50.5): that is one retail unit, this is
//   a bed of blooms; and its Stillgrove brass inlay passes 0.85 m clear to the south (z <= 42.2).
// ---------------------------------------------------------------------------------------------------------------------
export function plants(){
 // the whole section moved out of the lamp alcove to the south side of the threshold corridor. Each piece is authored at its
 // old spot and shifted: the spiral planter to (27.2, 40.2), the bench to (28.6, 40.2) and the badge pole to (28.6, 41.35).
 let DX=0,DZ=0
 const sh=p=>[p[0]+DX,p[1],p[2]+DZ]
 const put=(k,x,y,z,...r)=>ctx.put(k,x+DX,y,z+DZ,...r),box=(x,y,z,...r)=>ctx.box(x+DX,y,z+DZ,...r)
 const tube=(pts,...r)=>ctx.tube(pts.map(sh),...r),beam=(a,b,...r)=>ctx.beam(sh(a),sh(b),...r)
 const sign=(t,x,y,z,...r)=>ctx.sign(t,x+DX,y,z+DZ,...r),slabS=(pts,d,c,x,y,z,a,...r)=>slab(pts,d,c,x+DX,y,z+DZ,a,...r)
 const A=-PI/2
 DX=.8;DZ=-5.9
 // ---- #98 Rootlight bloom bench: soil bed with seven stemmed three-petal blooms facing west (the Attic threshold side)
 put('box',27.8,FY+.25,46.1,.9,.5,1.8,'#d6c39f');put('box',27.8,FY+.52,46.1,.96,.05,1.86,'#d9a93c')
 put('box',27.8,FY+.57,46.1,.8,.08,1.7,'#4a3020');put('round',27.8,FY+.62,46.1,.34,.07,.8,'#3d281a')
 for(const [i,z,h] of [[0,45.45,.8],[1,45.75,1.25],[2,46.1,.95],[3,46.4,1.5],[4,46.7,1.05],[5,45.6,1.1],[6,46.55,.7]]){
   const x=27.7+.18*(i%2),y0=FY+.62,top=y0+h,F=frame(x-.03,top,z,A)
   tube([[x,y0,z],[x+.02,y0+h*.5,z+.04*(i%3-1)],[x-.03,top,z]],.022,'#3a8b4a',false,true)
   put('round',x,y0+h*.42,z-.12,.13,.022,.05,'#2f8a4a',0,0,-.4);put('round',x,y0+h*.55,z+.12,.12,.022,.05,'#2f8a4a',0,0,.4)
   for(let p=0;p<3;p++){const t=PI/2+p*tau/3;put('round',...F(cos(t)*.075,sin(t)*.075,.0),.09,.05,.022,'#ec4c9c',0,A,t)}
   put('seed',...F(0,0,.03),.035,.035,.03,'#ff9a2f',0,0,0,true)
 }
 // trowel stand-in (the Earth-style trowel of #99 is pending): a grey rod and flat blade in the soil
 beam([27.95,FY+.62,45.35],[27.95,FY+.92,45.35],.017,'#8b8b94');put('tri',27.95,FY+.6,45.35,.08,.14,.012,'#a6a6af',0,A,0)
 sign('Rootlight',27.33,FY+.3,46.1,1.1,.2,'#2f6c4f',A,'#ffe9a8')
 DX=.8;DZ=-5.8
 // ---- #99 Loamlight Gardens pole badge (N17): crisp two-sided cut-out curled-leaf sign + glowing golden root accents
 const bx=27.8,bz=47.15,by=FY+2.15,C=frame(bx,by,bz,A)
 beam([bx,FY+.05,bz],[bx,by+.36,bz],.035,'#5a4a2a')
 put('post',bx,FY+.09,bz,.075,.1,.075,'#b88b3a');put('post',bx,by-.63,bz,.052,.05,.052,'#c89a42')
 const bGeo=new T.PlaneGeometry(1.32*170/256,1.32),bMat=imgMat(loamlightBadge,T.FrontSide,.15)
 for(const [dw,yaw] of [[.042,A],[-.042,A+PI]]){
   const m=new T.Mesh(bGeo,bMat);m.position.copy(V(...sh(C(0,0,dw))));m.rotation.y=yaw;ctx.groups[GN].add(m)
 }
 // Subtle glowing golden root tendrils emerging from beneath the badge and twining softly down the pole
 const roots=[
   [C(-.06,-.50,.052),C(-.11,-.64,.065),C(-.04,-.77,.055),C(.06,-.90,.040)],
   [C(.05,-.52,.050),C(.12,-.66,.058),C(.08,-.80,.025),C(-.02,-.93,-.040)],
   [C(-.02,-.56,-.050),C(-.09,-.70,-.062),C(-.03,-.84,-.045),C(.05,-.95,.030)],
   [C(.07,-.54,-.048),C(.14,-.68,-.054),C(.07,-.82,-.038),C(.13,-.91,-.055)],
   [C(0,-.58,.048),C(-.04,-.72,.068),C(-.12,-.83,.058)]
 ]
 for(let i=0;i<roots.length;i++){
   tube(roots[i],i<2?.011:.0085,i%2?AMB_ROOT:'#ffd275',true,true)
   const tip=roots[i][roots[i].length-1]
   put('seed',...tip,.017,.017,.017,'#ffe49c',0,0,0,true)
 }
 DX=-.6;DZ=-3.7
 // ---- #103 frond spiral planter: a bark drum carrying a lid tilted 32 degrees towards the threshold, three turns of fronds
 //      swept along a spiral on dark soil, amber core. Tilting lets the spiral read from cart height.
 const cx=27.8,cz=43.9,lc=[cx,FY+.7,cz],be=.56,e1=[cos(be),sin(be),0],nn=[-sin(be),cos(be),0]
 const at=(a1,b1,h=0)=>[cx+a1*e1[0]+h*nn[0],lc[1]+a1*e1[1]+h*nn[1],cz+b1]
 put('post',cx,FY+.31,cz,.45,.62,.45,'#6b4a2e')
 for(let k=0;k<8;k++)put('stone',cx+cos(k*.785)*.44,FY+.12+.2*(k%2),cz+sin(k*.785)*.44,.12,.12,.1,'#7a5636',0,k)
 const lid=orientation(e1,nn)
 put('post',...lc,.82,.07,.82,'#6b4a2e',lid);put('post',...at(0,0,.04),.76,.03,.76,'#3d281a',lid)
 const GR=['#e8c53a','#b9c83a','#7fb53a','#4b9a3a','#2f7d3f'],pts=[]
 for(let i=0;i<40;i++){
   const th=i*.34,r=.06+.05*th,a1=cos(th)*r,b1=sin(th)*r,ph=th+PI/2,col=GR[Math.min(4,Math.floor(r/.7*4.99))]
   pts.push(at(a1,b1,.07))
   for(const side of [-1,1]){
     const d=ph+side*1.0,L=.08+.3*r,da=cos(d),db=sin(d)
     const dir=[da*e1[0]+.2*nn[0],da*e1[1]+.2*nn[1],db],ax=[-db*e1[0],-db*e1[1],da]
     put('tri',...at(a1,b1,.075+.012*side),.12,L,.012,col,orientation(ax,dir))
   }
 }
 tube(pts,.014,'#6f9a2f',false,true)
 put('seed',...at(0,0,.1),.09,.05,.09,'#ffb845',lid,0,0,true)
 sign('Spiral fern · working name',27.33,FY+.28,cz,.8,.15,'#3a2a1a',A,'#ffe9a8')
}
const AMB_ROOT='#f2b36a'
