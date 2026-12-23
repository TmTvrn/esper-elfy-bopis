// The laundry room on floor B (x -70..-63.6, z 31..41), with its hat shelf and pressing counter.
import {ctx} from '../../core/scene-context.mjs'
import {AQUA2,AQUAD,mixc,AQUA,WHITE,INK,GREEN,AMBER,SIG,PLUM2,GOLD,BRASS,JEWEL,ROSE,TEAL2,IVORY,PLUM,PI,SLATE,STEELD,HAZ} from '../room-kit.mjs'
import {randomAt} from '../../core/random.mjs'

export function buildLaundryRoom({group,rect,bx,discZ,dot,cyl,beam,put,sign,tube}){
 // =====================================================================================================
 // LEVEL B: LAUN LAUNDRY (x -70..-63.6, z 31..41)    laundry aqua, bubble wall
 // Washers and dryers face each other across a drained aisle; clean costume rail by the lift.
 // =====================================================================================================
 group('crewfitB')
 const SB=-4.42, CB=-.52
 if(!ctx.P.streets){ // the present plan draws this room in park/crew-laundry.mjs
  rect([-70,31],[-63.6,41],SB,AQUA2,.01)
  rect([-69.6,38.45],[-64,38.6],SB+.01,'#3a4a5c',.008)
  bx(-70,-63.6,SB,SB+.15,40.9,41,AQUAD)
  // bubble wall on the north end
  bx(-70,-63.6,SB+.15,SB+3.7,40.9,41,mixc(AQUAD,'#ffffff',.12))
  for(let i=0;i<22;i++){
     const x=-69.7+6.0*randomAt(i*3+1), y=SB+.6+2.9*randomAt(i*5+2), r=.12+.34*randomAt(i*7+3)
     discZ(x,y,40.88,r,.03,[AQUA,WHITE,'#9edff0',AQUA2,'#b9a8e8'][i%5]);discZ(x-r*.3,y+r*.3,40.86,r*.28,.03,WHITE,true)
  }
  // washers (south faces) and dryers (north faces) as full fronts
  for(let i=0;i<6;i++){
     const x=-69.13+.93*i
     discZ(x,SB+.58,39.16,.29,.05,AQUAD);discZ(x,SB+.58,39.13,.23,.03,'#9edff0');discZ(x,SB+.58,39.11,.14,.03,mixc('#9edff0',['#ff8063','#ad73db','#f9bd44','#39c6cb','#d84178','#95dba3'][i],.65))
     bx(x-.38,x+.38,SB+1.0,SB+1.25,39.13,39.16,INK);dot(x-.22,SB+1.12,39.12,.022,i%2?GREEN:AMBER,true);dot(x-.1,SB+1.12,39.12,.022,SIG,true)
     discZ(x,SB+.58,38.04,.29,.05,AQUAD);discZ(x,SB+.58,38.07,.23,.03,i%2?'#ffd9a0':'#ffb36a',i%2===0)
     bx(x-.38,x+.38,SB+1.0,SB+1.25,38.04,38.07,INK);dot(x-.22,SB+1.12,38.08,.022,AMBER,true)
  }
  // folding table: stacks of towels and costume linen, plus a clean rail by the lift side
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)bx(-68.4+i*.95,-68.4+i*.95+.6,SB+1.38+j*.07,SB+1.44+j*.07,33.2,33.9,[AQUA,WHITE,PLUM2,GOLD,'#d84178'][(i+j*2)%5])
  for(const x of [-69.3,-66.5,-64.1])cyl(x,SB,SB+1.9,31.5,.035,BRASS);beam([-69.3,SB+1.88,31.5],[-64.1,SB+1.88,31.5],.03,BRASS)
  for(let i=0;i<12;i++){const x=-69.1+.42*i;const c=JEWEL[(i*3)%7];if(i%2)put('flute',x,SB+1.2,31.5,.18,1.3,.16,c);else put('spire',x,SB+1.18,31.5,.18,1.3,.16,c)}
  // sorting trolleys at the south edge, costume chute from the Wardrobe above
  for(const [i,x] of [-69.2,-68.3,-67.4].entries()){
     bx(x-.3,x+.3,SB+.2,SB+.8,32.0,32.6,[AQUA,PLUM2,GOLD][i]);bx(x-.32,x+.32,SB+.8,SB+.84,31.98,32.62,AQUAD)
     put('round',x,SB+.9,32.3,.25,.12,.22,[WHITE,ROSE,'#fff1c4'][i])
     for(const [dx,dz] of [[-.25,-.2],[.25,-.2],[-.25,.2],[.25,.2]])dot(x+dx,SB+.1,32.3+dz,.06,INK)
  }
  put('post',-64.6,(SB+1.2+CB)/2,35.2,.34,CB-SB-1.2,.34,'#8a96a8');put('post',-64.6,SB+1.2,35.2,.45,.06,.45,AQUAD)
  bx(-65.1,-64.1,SB,SB+1.0,34.7,35.7,AQUA);bx(-65.15,-64.05,SB+1.0,SB+1.05,34.65,35.75,AQUAD)
  sign('From wardrobe',-64.6,SB+2.9,34.6,1.5,.3,AQUAD,0,WHITE)
  for(const x of [-65.2,-64.0])beam([x,CB,34.6],[x,SB+3.05,34.6],.012,INK)
  // overhead: duct and pipes, hanging sign
  tube([[-69.8,CB-.25,31.3],[-69.8,CB-.25,40.7]],.17,'#8a96a8');tube([[-68.3,CB-.2,31.3],[-68.3,CB-.2,40.7]],.1,AQUA);tube([[-66.0,CB-.2,31.3],[-66.0,CB-.2,40.7]],.1,AQUAD)
  sign('Laundry',-66.8,SB+3.2,31.1,2.2,.5,AQUAD,0,WHITE)
  for(const x of [-67.6,-66.0])beam([x,CB,31.1],[x,SB+3.45,31.1],.012,INK)
  for(const z of [34.5,37.5])bx(-69.9,-63.8,CB-.1,CB,z,z+.2,'#fffbe8',true)
 }
 return {SB,CB}
}

export function buildPressingCorner({group,bx,SB,put,sign,beam,dot}){
 // LAUN LAUNDRY (B, x -70..-63.6): the costume rail becomes a landmark; a pressing counter, an ironing board and baskets
 // ---------------------------------------------------------------------------------------------------
 group('crewfitB')
 if(!ctx.P.streets){
  // hat shelf over the rail, hat boxes, and a plate for the rail
  bx(-69.4,-64.0,SB+2.14,SB+2.2,31.15,31.85,'#46506e')
  for(let i=0;i<9;i++){const x=-69.1+.56*i,r=.14+.04*(i%3);put('post',x,SB+2.2+.1,31.5,r,.2,r,[PLUM2,GOLD,ROSE,TEAL2,'#d84178'][i%5]);put('post',x,SB+2.31,31.5,r+.01,.03,r+.01,IVORY)}
  for(const x of [-67.6,-65.8])bx(x-.03,x+.03,SB+2.2,SB+2.32,31.82,31.88,'#46506e')
  sign('Costume rail',-66.7,SB+2.47,31.9,2.0,.3,PLUM,PI,GOLD)
  for(let k=0;k<6;k++){const x=-68.89+.84*k;bx(x-.1,x+.1,SB+.4,SB+1.7,31.4,31.6,'#e8f3f2');bx(x-.01,x+.01,SB+.4,SB+1.7,31.6,31.61,'#b8d0d0')}
  // pressing counter: steam press head, ironing board, and a laundry basket by the folding table
  bx(-69.6,-67.9,SB,SB+.9,35.95,36.65,SLATE);bx(-69.65,-67.85,SB+.9,SB+.94,35.9,36.7,'#e8f3f2')
  bx(-69.4,-68.4,SB+.94,SB+1.2,36.05,36.55,STEELD);bx(-69.4,-68.4,SB+1.2,SB+1.26,36.05,36.55,INK);beam([-68.4,SB+1.1,36.3],[-68.0,SB+1.35,36.3],.03,HAZ)
  for(let i=0;i<4;i++)dot(-69.45+.1*i,SB+.94+.14,36.58,.02,i%2?AQUA:AMBER,true)
  bx(-67.6,-66.0,SB+.88,SB+.93,35.85,36.25,'#fff1c4');for(const x of [-67.4,-66.2])beam([x,SB+.88,36.05],[x+.15,SB,36.05],.02,STEELD)
  for(const z of [33.2,33.85]){bx(-69.35,-68.8,SB,SB+.42,z-.27,z+.27,'#c58f5a');bx(-69.37,-68.78,SB+.42,SB+.45,z-.29,z+.29,'#8a5a30');bx(-69.3,-68.85,SB+.45,SB+.58,z-.22,z+.22,[WHITE,AQUA][z>33.5?1:0])}
 }
}
