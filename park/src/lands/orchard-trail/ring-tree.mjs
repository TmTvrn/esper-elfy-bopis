// The tall slender tree in its seating ring at the west end of the terrace nook (x 4.3-7.4).
import {cos,sin} from '../../core/scene-context.mjs'
import {FY,STONE,PI,MOSS,BARK,BARKD,LEAFG,C,BRASS} from './terrace-palette.mjs'
import {tau} from '../../core/math.mjs'

export function buildRingTree({put,tube,beam,glow}){
 // =====================================================================================================================
 // 6. YARD SOLUTIONS tree silhouette: a tall slender tree as the focal point of a small seating ring at the west end of the nook,
 //    x 4.3-7.4. Buttressed root flare, a long clean trunk, one broad flat canopy. Branding, chainsaw, cut log and lettering are left out.
 // =====================================================================================================================
 {
  const cx=5.85,cz=49.25
  // planter ring of stone blocks with moss, then the flared roots
  for(let i=0;i<14;i++){const t=i/14*tau;put('box',cx+cos(t)*.95,FY+.19,cz+sin(t)*.95,.46,.38,.34,STONE[i%5],0,t+PI/2,0)}
  put('post',cx,FY+.3,cz,.9,.04,.9,'#5d4129');put('round',cx,FY+.36,cz,.78,.05,.78,MOSS[0])
  for(let i=0;i<5;i++){const t=i*tau/5+.3;tube([[cx+cos(t)*.62,FY+.34,cz+sin(t)*.62],[cx+cos(t)*.32,FY+.45,cz+sin(t)*.32],[cx+cos(t)*.16,FY+1.0,cz+sin(t)*.16]],.07,BARK,false,true)}
  tube([[cx,FY+.4,cz],[cx+.05,FY+1.6,cz-.03],[cx-.06,FY+2.8,cz+.04],[cx,FY+3.9,cz]],.15,BARK,false,true)
  tube([[cx,FY+3.2,cz],[cx-.7,FY+3.7,cz+.3],[cx-1.2,FY+4.0,cz+.5]],.06,BARKD,false,true);tube([[cx,FY+3.4,cz],[cx+.7,FY+3.9,cz-.3],[cx+1.2,FY+4.15,cz-.5]],.06,BARKD,false,true)
  const lay=[[0,4.3,0,1.45,.42],[-.6,4.15,.35,1.0,.36],[.65,4.2,-.35,1.05,.36],[0,4.65,0,.9,.3],[-1.0,4.05,-.1,.6,.28],[1.0,4.1,.1,.6,.28]]
  lay.forEach(([dx,dy,dz,r,h],i)=>put('round',cx+dx,FY+dy,cz+dz,r,h,r*.95,LEAFG[(i+1)%4]))
  // two curved stone benches with timber seats facing the tree; the east and south sides stay open
  for(const [a0,a1] of [[135,238],[28,108]]){
   const n=Math.round((a1-a0)/17)
   for(let i=0;i<=n;i++){
    const t=(a0+(a1-a0)*i/n)*PI/180,r=1.65,x=cx+cos(t)*r,z=cz+sin(t)*r,ry=t+PI/2
    put('box',x,FY+.22,z,.42,.44,.5,STONE[(i+1)%5],0,ry,0)
    put('box',x,FY+.47,z,.5,.06,.58,C.wood,0,ry,0)
    put('box',x+cos(t)*.26,FY+.78,z+sin(t)*.26,.46,.5,.06,C.wood,0,ry,0)
   }
  }
  // a small amber lantern on a post between the benches (lit)
  beam([cx+cos(PI*.4)*1.7,FY,cz+sin(PI*.4)*1.7+.5],[cx+cos(PI*.4)*1.7,FY+1.1,cz+sin(PI*.4)*1.7+.5],.03,BRASS)
  put('seed',cx+cos(PI*.4)*1.7,FY+1.2,cz+sin(PI*.4)*1.7+.5,.09,.11,.09,'#ffd56a',0,0,0,true)
  glow(cx,FY+.04,cz,2.2)
 }
}
