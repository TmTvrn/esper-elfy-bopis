// Shardlings (crystal crawlers) and the recessed geode pocket they frame, painted with the Understone rock kit.
import {cos,sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'

const PI=Math.PI

export function createShardlings(cave){
 const {lean,tri,glowDisc,cycle,join,fan,slate,teal,mint,gold,fire,grape,candy,orchid,shard}=cave
 // Expressive slanted diamond eyes with blazing core, faceted amber iris, and
 // overhanging crystalline brow ridges.
 function eyes(p,s=1,brows=true){
   for(const side of [-1,1]){
     const tilt=-side*.34
     const q=(x,y,d)=>{
       const rx=x*cos(tilt)-y*sin(tilt),ry=x*sin(tilt)+y*cos(tilt)
       return p((rx+side*.112)*s,(ry-.004)*s,d*s)
     }
     const outer=cycle(6,a=>q(.068*cos(a),.048*sin(a),.016))
     const inner=cycle(6,a=>q(.046*cos(a),.032*sin(a),.032))
     join(outer,inner,['#b83a00','#ff6e0c','#ff9a1a'],fire)
     fan(q(0,.002,.046),inner,fire,'#ffffd4')
     tri(q(-.022,.008,.052),q(.012,.024,.052),q(.008,-.008,.052),'#ffffff','#fffbe0','#ffe47a')
     if(brows){
       const b0=p(side*.022*s,.056*s,.048*s),b1=p(side*.195*s,.112*s,.042*s),b2=p(side*.142*s,.152*s,.012*s)
       tri(b0,b1,b2,'#260842','#7816b5','#e87bff')
     }
   }
 }
 // Shardling hero & hatchlings: sweeping faceted crystal crown, dramatic curved
 // pincer claws, jagged blazing amber-gold tooth maw, and expressive glowing eyes.
 function crawler(p,s=1,lean=0){
   const q=(x,y,h=0)=>p((x+lean*y)*s,(y-.07*x)*s,h*s)
   // Layered crystal crown: tall sweeping back spires + bold mid-crest + spiky brow horns
   const backCrest=[
     [-.22,.08,-.56,.54,.145,grape,candy],
     [-.10,.10,-.26,.76,.165,grape,orchid],
     [.02,.11,.02,.88,.175,grape,candy],
     [.12,.12,.38,1.08,.225,orchid,candy],
     [.20,.10,.70,.72,.162,grape,orchid],
     [.24,.04,.74,.32,.135,grape,candy]
   ]
   for(const [x,y,X,Y,r,pal,tip] of backCrest)shard(q,x,y,X,Y,r,-.175,pal,tip)
   const frontCrest=[
     [-.16,.14,-.40,.42,.118,orchid,candy],
     [-.02,.18,-.08,.56,.125,grape,orchid],
     [.10,.16,.24,.64,.138,orchid,candy],
     [.22,.12,.48,.46,.116,grape,candy]
   ]
   for(const [x,y,X,Y,r,pal,tip] of frontCrest)shard(q,x,y,X,Y,r,-.075,pal,tip)
   // Sweeping two-segment faceted crystalline pincer arms & bracing spurs
   for(const side of [-1,1]){
     const isEast=side<0
     // Upper shoulder crystal & sweeping forearm
     const shY=isEast?-.08:.06
     shard(q,.16*side,.05,.52*side,shY,.158,-.15,grape,orchid)
     shard(q,.46*side,shY,.78*side,shY-.28,.125,-.075,orchid,candy)
     // Dramatic downward-lunging lower pincer claws framing the floating coupler
     const hipY=isEast?-.06:-.04
     const elbowX=isEast?-.42:.44,elbowY=isEast?-.26:-.20
     const clawX=isEast?-.70:.28,clawY=isEast?-.66:-.72
     shard(q,.14*side,hipY,elbowX,elbowY,.138,-.065,grape,candy)
     shard(q,elbowX*.9,elbowY*.92,clawX,clawY,.142,.015,orchid,candy)
     // Extra flared side cheek spikes
     shard(q,.24*side,-.16,.58*side,-.04,.095,-.12,grape,candy)
   }
   // Faceted crystalline cheek collar framing the grinning geode maw
   const outer=cycle(18,(a,i)=>q((.42+(i%2)*.075)*cos(a),(.32+(i%2)*.078)*sin(a),-.105))
   const rim=cycle(18,(a,i)=>q((.345+(i%2)*.022)*cos(a),(.252+(i%2)*.018)*sin(a),.025+(i%2)*.026))
   const teeth=cycle(18,(a,i)=>q((i%2?.198:.282)*cos(a),(i%2?.126:.206)*sin(a),.048-(i%2)*.01))
   join(outer,rim,grape,orchid)
   join(rim,teeth,gold,fire)
   // Crisp tooth highlight facets catching the inner fire
   for(let i=1;i<18;i+=2){
     const prev=teeth[(i+17)%18],next=teeth[(i+1)%18]
     tri(prev,teeth[i],next,'#ff9b1c','#fff9b8','#ff7c10')
   }
   fan(q(0,0,-.055),teeth,['#1e071a','#0d0415'],'#05020b')
   eyes(q,1,true)
 }
 // Wall-scale adaptation of art-cast's Shardling #8. Two pairs of folded
 // diamond legs, staggered six-prism crest and a honey quartz face opening.
 function wallShardling(p){
   const violet=['#270850','#6214a2','#351274','#9126bb','#4e0876','#330753']
   const edges=['#9221c0','#eb68fb','#ab29d5','#5d1294','#ce43e5','#64069c']
   const flash=['#e668ff','#fff3ff','#a51ebd','#ca48e7','#8b23c8','#fa9cfc']
   // Each section runs across a bent limb. Only the ridge facing the fault
   // catches the hot reflection, leaving a long unlit outer silhouette.
   function prism(rows){
     let last
     for(const [x,y,d,w,h,col] of rows){
       const row=cycle(6,a=>p(x+w*cos(a),y+h*cos(a),d+Math.hypot(w,h)*.45*sin(a)))
       if(last)join(last,row,col,col)
       last=row
     }
   }
   for(const [x,y,w] of [[-.61,.59,.142],[-.37,.86,.146],[.04,.99,.174],[.53,1.16,.185],[.78,.77,.14],[.81,.42,.123]]){
     const dx=w*y,dy=-w*x
     prism([[x*.29,.08,-.16,dx*.48,dy*.48],
            [x*.56,y*.52,-.085,dx,dy,violet],
            [x*.79,y*.74,-.034,dx*.83,dy*.83,edges],
            [x,y,0,0,0,flash]])
   }
   // Rear legs brace against the exposed rock. Forelegs reach past the
   // fracture towards the suspended socket, with a clear gap between tips.
   for(const s of [-1,1]){
     prism([[s*.18,.07,-.11,0,.06],[s*.56,.11,-.05,.034,.136,violet],
            [s*.71,.042,-.02,.092,.072,edges],[s*.82,-.27,.01,0,0,edges]])
     const tip=s<0?-.76:.26
     prism([[s*.21,-.04,-.09,.025,.055],[s*.42,-.13,.002,.056,.11,violet],
            [s*.54,-.233,.04,.142,.046,edges],[s*.535,-.384,.048,.157,-.032,edges],
            [s*.49+tip*.15,-.50,.067,.098,-.018,violet],[tip,s<0?-.665:-.8,.093,0,0,flash]])
     shard(p,s*.12,.08,s*.34,.52,.105,-.036,violet,edges)
   }
   const loop=(x,y,d,w)=>cycle(22,(a,i)=>p(x*cos(a)*(i%2?1:w),y*sin(a)*(i%2?1:w)-.05*cos(a),d))
   const shell=loop(.48,.392,-.068,.84)
   const bevel=loop(.386,.31,.02,.93)
   const goldLip=loop(.348,.27,.043,.96)
   const socket=loop(.296,.214,.063,.93)
   join(shell,bevel,violet,edges)
   join(bevel,goldLip,['#46094d','#7d1594'],['#9f2b12','#d45614'])
   join(goldLip,socket,['#b23d0a','#e0640d'],['#ff930a','#ffda57'])
   fan(p(0,0,.026),socket,['#320915','#130412'],'#090211')
   for(let i=0;i<22;i+=2){
     const a=(i+1)*PI/11
     const tip=p(.235*cos(a),.165*sin(a)-.05*cos(a),.087)
     tri(socket[i],socket[i+1],tip,'#f97609','#ffca23','#fff59e')
     tri(socket[i+1],socket[(i+2)%22],tip,'#ff9933','#ad3912','#ffe950')
   }
   const gaze=(x,y,d)=>p(x,y-.09*x,.068+d)
   eyes(gaze,1.18,false)
   for(const s of [-1,1])glowDisc((x,y,d)=>gaze(x+.13*s,y,d),.107,.094,.06,'#ffad12',.37,'#ff6a17',.11)
 }
 // Deep recessed multi-hue geode cavity: fractured basalt lip, molten amber agate
 // band, 3D emerald-teal-mint druzy crystal ring, and recessed amethyst/starburst core.
 function pocket(p,open){
   let prev
   const bands=[
     [1.08,-.072],
     [.97,.020,slate,slate],
     [.935,.032,gold,fire],
     [.84,-.012,teal,teal],
     [.77,.048,teal,mint],
     [.66,-.018,mint,teal],
     [.55,-.095,teal,['#1d0d2e']],
     [.33,-.135,['#120822'],open?grape:fire]
   ]
   for(const [r,d,edge,inner] of bands){
     const row=cycle(20,(a,i)=>{
       const k=r*(.928+.102*randomAt(i+9))+(r===.77&&i%2?.068:0)
       return p(k*cos(a),k*sin(a),d+.012*randomAt(i))
     })
     if(prev)join(prev,row,edge,inner)
     prev=row
   }
   fan(p(0,0,-.06),prev,open?grape:fire,open?'#3c0c64':'#fff4b8')
   // Ring of 3D inward-pointing faceted emerald/mint druzy crystal teeth
   for(let i=0;i<12;i++){
     const a=i*2*PI/12+.14,k=.76+.06*randomAt(i+23)
     const rx=k*cos(a),ry=k*sin(a)
     const len=.16+.06*randomAt(i+41)
     shard(p,rx,ry,rx*(1-len/k),ry*(1-len/k),.072+.02*randomAt(i+5),.01,teal,mint,5)
   }
   if(open){
     // Deep recessed amethyst crystal needles behind Shardling + teal-violet cavity bloom
     for(let i=0;i<8;i++){
       const a=i*2*PI/8+.25,r0=.56
       shard(p,r0*cos(a),r0*sin(a),(r0-.22)*cos(a),(r0-.22)*sin(a),.082,-.075,grape,orchid,5)
     }
     glowDisc(p,.92,.88,.025,'#2cf0d4',.16,'#8c24e8',.06,16)
   }else{
     // East bend geode: blazing 3D amber-gold & magenta starburst crystal core
     for(let i=0;i<10;i++){
       const a=i*2*PI/10+.12,L=.34+.16*(i%2)
       const isMag=i%3===1
       shard(p,.05*cos(a),.05*sin(a),L*cos(a),L*sin(a),.085+(i%2)*.022,.025,isMag?grape:gold,isMag?candy:fire,5)
     }
     glowDisc(p,.56,.62,.07,'#ffbe38',.28,'#2cecd2',.09,16)
   }
 }
 return {eyes,crawler,wallShardling,pocket}
}
