// Edges of the sleep garden: egg chair, meditation deck, reading nook, moss wall, entrance arbor,
// hanging acoustic petals, tea trolley and pennants.
import {Y,CEIL,BARK,TAU,PEACH,WOOD,AMBER,LEAF} from './campus-kit.mjs'
import {cos,sin} from '../core/scene-context.mjs'
import {randomAt} from '../core/random.mjs'

export function buildSleepGardenEdges({beam,quad,tri,stem,o,disc,block,halo,spray,put,rect,box,seat,fern,planter,shadeTree,bush,lantern,sign,polar,well}){
    // hammock-style egg chair
    {
       const ex=-55.2,ez=9.4
       beam([ex,Y+2.38,ez],[ex,CEIL,ez],.02,BARK)
       // A cut-away woven shell opens toward the tree.
       for(let i=0;i<12;i++){
          const shell=k=>{
             const a=TAU*k/12
             return [ex-.24+.34*cos(a),1.4+.94*sin(a),ez+.26+.44*cos(a)]
          }
          const back=k=>{
             const a=TAU*k/12
             return [ex+.245+.37*cos(a),1.4+.7*sin(a),ez-.24+.44*cos(a)]
          }
          quad(shell(i),shell(i+1),back(i+1),back(i),'#f7c780','#d8915a','#187779','#54bf9a')
          tri(back(i),back(i+1),[ex+.45,1.45,ez-.45],'#237278','#599981','#305567')
          stem([[...shell(i),.023],[...shell(i+1),.023]],['#8d453b','#ef9756'],4)
       }
       stem([[ex,2.38,ez,.03],[ex-.24,2.34,ez+.26,.035]],['#7f4931','#f49651'])
       o(ex,.65,ez,.55,.18,.52,PEACH)
       o(ex+.11,1.04,ez-.13,.31,.38,.18,'#de6975',-.31,-.7)
       disc(ex,.006,ez,.74,.74,'#332744','#807397')
       block(ex+.9,.25,ez+.1,.4,.5,.4,WOOD[2])
       o(ex+.9,.62,ez+.1,.1,.12,.1,AMBER,0,0,0,true)
       halo(ex+.9,.64,ez+.1,.26,.24,'#ffaa52',0,0)
       spray(ex-.6,.01,ez+.8,.5,1);spray(ex+.7,.01,ez-.7,.5,2,true)
    }
    // meditation deck
    put('post',-55.6,Y+.06,14.9,1.7,.12,1.7,WOOD[1]);put('post',-55.6,Y+.14,14.9,1.55,.04,1.55,WOOD[0])
    for(let i=0;i<3;i++){const a=i*2.1+.4;o(-55.6+cos(a)*.7,.26,14.9+sin(a)*.7,.26,.12,.26,['#9b8fc4','#7fa398','#ffc58a'][i])}
    o(-55.6,.25,14.9,.1,.07,.1,AMBER,0,0,0,true)
    // reading nook against the north wall: shelves, armchairs, a standing lamp
    for(let b=0;b<3;b++){
       rect(-65.35+b*1.2,17.45,-64.2+b*1.2,17.95,Y,2.4,WOOD[b%3])
       for(let j=0;j<4;j++)for(let k=0;k<5;k++)box(-65.15+b*1.2+k*.19,Y+.45+j*.55,17.5,.12,.4,.04,['#ff7583','#5fc9bf','#f6aa53','#b898d8','#fff1c4'][(j*5+k+b)%5])
    }
    // [s04-07] Two designed reading armchairs (shell, seat, timber feet), a striped pouf and a woven rug.
    function armchair(x,z,ry,hue){
       const L=(lx,ls)=>[x+lx*cos(ry)+ls*sin(ry),z+lx*sin(ry)-ls*cos(ry)]
       const at=(lx,ls,h,w,hh,d,c,rx=0,rz=0,lit=false)=>{const [px,pz]=L(lx,ls);put('round',px,Y+h,pz,w,hh,d,c,rx,ry,rz,lit)}
       const shell=['#5b4a8d','#3f6e86'][hue], arm=['#7a66b4','#59a0a0'][hue], seat=['#ff9a62','#ffc66e'][hue], pil=['#e76c6e','#9c96dc'][hue]
       for(const sx of [-1,1])for(const sl of [-1,1]){const [px,pz]=L(sx*.34,sl*.28);put('post',px,Y+.09,pz,.045,.18,.045,'#8a4a32');put('post',px,Y+.012,pz,.05,.025,.05,'#f2b25c')}
       const [bx,bz]=L(0,0);box(bx,Y+.26,bz,.86,.2,.78,shell,0,ry,0)
       at(0,.04,.42,.4,.1,.36,seat)
       at(0,-.31,.74,.43,.36,.1,shell,-.18)
       at(0,-.34,.98,.3,.07,.07,arm)
       for(const sx of [-1,1]){at(sx*.43,0,.5,.1,.18,.36,arm);at(sx*.43,.3,.6,.07,.07,.07,'#ffd180')}
       at(.17,-.1,.62,.17,.15,.07,pil,-.5,.2)
       const [hx2,hz2]=L(0,-.4);halo(hx2,1.0,hz2,.18,.16,'#ffaa56',0,0)
    }
    armchair(-64.0,15.2,.55,0);armchair(-62.45,15.55,-.45,1)
    // striped pouf with brass band, woven round rug beneath the pair
    {
       const px=-63.25,pz=14.55
       for(const [r,c] of [[.5,'#2f2552'],[.45,'#6b4f8f'],[.34,'#e89a62'],[.22,'#3d6e78'],[.1,'#ffd08a']])disc(px,.023-r*.03,pz,r*3,r*2.4,c,c,14)
       put('post',px,Y+.2,pz,.22,.3,.22,'#b97fd0');put('post',px,Y+.22,pz,.225,.05,.225,'#f4ba5e');put('post',px,Y+.12,pz,.225,.07,.225,'#ffb27a')
       put('round',px,Y+.38,pz,.21,.07,.21,'#e7a8e8')
    }
    beam([-61.3,Y,16.9],[-61.3,Y+1.7,16.9],.025,BARK);put('dome',-61.3,Y+1.7,16.9,.3,.22,.3,PEACH,0,0,0,true)
    // moss wall on the north return
    for(let i=0;i<10;i++)for(let j=0;j<6;j++)box(-65.2+i*.55,Y+.45+j*.55+.12*randomAt(i+j*7),17.83,.5,.5,.12+.1*randomAt(i*3+j),LEAF[0][(i+j)%4])
    for(let i=0;i<4;i++)fern(-64.7+i*1.5,Y+1.2+i%2*1.1,17.6,.5,i%3,i)
    // west hedge and stair screen
    planter(-65.5,6.3,-64.95,8.3,.45,WOOD[2]);planter(-65.5,15.2,-64.95,17.2,.45,WOOD[2])
    for(let i=0;i<4;i++){spray(-65.2,.45,6.7+i*.5,.42,i);spray(-65.2,.45,15.6+i*.5,.42,i+1,true)}
    shadeTree(-65,13.6,true)
    // entrance arbor on the north opening
    for(const s of [-1,1]){box(-56.1+s*2.2,Y+1.4,17.6,.2,2.8,.2,WOOD[0]);bush(-56.1+s*2.2,Y,17.6,.45,0,null,s)}
    put('half',-56.1,Y+2.7,17.65,4.6,.9,.22,WOOD[1])
    for(let i=0;i<8;i++)put('round',-58+i*.55,Y+3.4+.2*sin(i*1.7),17.65,.34,.22,.3,LEAF[i%2][i%3])
    for(const dx of [-1.2,.4,1.6])lantern(-56.1+dx,Y+2.2,17.5,AMBER,.15)
    sign('Hush',-56.1,Y+2.2,17.35,1.3,.38,'#2b2e55',Math.PI,PEACH)
    // Sculpted pleated lilac-violet suspended acoustic umbrella petals with brass hub finials.
    for(const [x,z,r,dropH] of [[-63.5,11,1.58,4.62],[-56,5,1.8,4.58],[-62,3.5,1.4,4.62],[-55.6,14.6,1.6,4.6],[-62.7,15.6,1.25,4.64],[-58.8,7.5,1.34,4.55],[-61.55,9.05,.92,4.48]]){
       block(x,4.91,z,.026,.42,.026,'#c8884e')
       for(let i=0;i<24;i++){
          const ridge=i%2===0
          const p=k=>[x+cos(k*TAU/24)*r,dropH+.36-(k%2?.075:0),z+sin(k*TAU/24)*r*.82]
          tri([x,dropH,z],p(i),p(i+1),'#f2a88c',ridge?'#ba9be3':'#7a549e',ridge?'#d4b8f2':'#9a74be')
       }
       put('post',x,Y+dropH,z,.14,.06,.14,'#f0b364',0,0,0,true)
       put('stone',x,Y+dropH-.04,z,.07,.045,.07,'#ffe5a2',0,0,0,true)
    }
    // [s04-07] Trailing ivy off each acoustic petal: tapered stems with folded diamond leaves.
    for(const [x,z,r,dropH] of [[-63.5,11,1.58,4.62],[-56,5,1.8,4.58],[-62,3.5,1.4,4.62],[-55.6,14.6,1.6,4.6],[-62.7,15.6,1.25,4.64],[-58.8,7.5,1.34,4.55]])
       for(let i=0;i<4;i++){
          const a=TAU*(i+.3*randomAt(x+i))/4+x, vx=x+cos(a)*r*.9, vz=z+sin(a)*r*.74, len=.5+.55*randomAt(i+z)
          stem([[vx,dropH+.25,vz,.014],[vx+.05,dropH+.25-len*.5,vz+.03,.01],[vx+.02,dropH+.25-len,vz-.02,.006]],['#365f4f','#4f8f6a','#9bd28a'],3)
          for(let k=0;k<4;k++){
             const h=dropH+.2-len*(.15+k*.22), px=vx+.03*k*.5, c=k%2?'#7cc27a':'#b8e08f'
             tri([px,h,vz],[px+.1,h-.05,vz+.04],[px,h-.14,vz],'#2d6b55',c,'#4a9a6c')
             tri([px,h,vz],[px-.1,h-.07,vz-.04],[px,h-.14,vz],'#2d6b55',c,'#4a9a6c')
          }
       }
    // soft fireflies drifting between trunk and pool (tiny lit stones, no light cost)
    for(let i=0;i<46;i++)put('stone',-64+9*randomAt(i*3+1),Y+.9+2.6*randomAt(i*3+2),4.5+11*randomAt(i*3+3),.022,.022,.022,i%3?'#ffe8a0':'#9ff0d8',0,0,0,true)
    // tea trolley and blanket cubby against the west hedge, near the left doorway
    {
       const tx=-64.65,tz=11.3
       rect(tx-.3,tz-.7,tx+.3,tz+.7,Y,.04,'#8a4a32');rect(tx-.3,tz-.7,tx+.3,tz+.7,Y+.6,.04,'#b9824f');rect(tx-.3,tz-.7,tx+.3,tz+.7,Y+1.2,.04,'#d19a62')
       for(const sx of [-1,1])for(const sz of [-1,1])box(tx+sx*.27,Y+.62,tz+sz*.67,.04,1.24,.04,'#6e4630')
       for(let i=0;i<4;i++){const c=['#e76c6e','#f6c46d','#9c96dc','#5fc9bf'][i];box(tx,Y+.07+.065*i,tz-.35,.5,.06,.5,c,0,.1*i,0)}
       for(let i=0;i<3;i++)box(tx,Y+.67+.065*i,tz-.4,.5,.06,.46,['#ffb27a','#7fa398','#ff8b66'][i],0,-.08*i,0)
       put('round',tx,Y+1.4,tz+.2,.14,.12,.12,'#3eb5a8');put('post',tx,Y+1.54,tz+.2,.05,.06,.05,'#ffe8b8')
       put('stone',tx,Y+1.62,tz+.2,.03,.03,.03,'#f4ba5e')
       for(const [dz,c] of [[-.35,'#ffb27a'],[-.1,'#9c96dc'],[.38,'#ff8478']]){put('post',tx,Y+1.28,tz+dz,.05,.08,.05,c);put('post',tx,Y+.68,tz+dz*.7,.05,.08,.05,c)}
       halo(tx,1.5,tz+.2,.22,.2,'#ffaa56',0,0)
    }
    // sleeping three-lobed seed pennants hung over the pool and the daybeds
    for(const [x,z] of [[-60.4,6.0],[-57.4,6.3],[-63.9,13.3],[-61.2,15.2]]){
       const top=CEIL-Y
       stem([[x,top,z,.01],[x,top-.7,z,.01]],['#8a5a3a'],3)
       for(let i=0;i<3;i++){const a=i*TAU/3+x;const u=polar(x,top-.82,z,.12,a),v=polar(x,top-1.12,z,.05,a+.3)
          tri([x,top-.7,z],u,polar(x,top-.82,z,.12,a+TAU/3),'#ffd7a0',['#ff8f5c','#ffb878','#f0728a'][i],'#ffc67a')
          tri(u,v,polar(x,top-.82,z,.12,a+TAU/3),'#ff8f5c','#ffe39a','#e0587a')}
       halo(x,top-.95,z,.2,.2,'#ffaa56',0,0)
    }
    well(-62.5,4,1.8,1.4,'#b6a98f',false);well(-56.4,3.6,1.8,1.4,'#b6a98f',false)
}
