// Places the crowd: single people, and families, friends, pairs, queues and watchers. Models are built once and instanced.
// Neighbours differ in species and in the tint of their cloaks.
import {place,PI,tau,sin,cos,SOUTH,EAST,NORTH,WEST} from '../core/prop-kit.mjs'
import {seededRandom} from '../core/random.mjs'
import {CREW,GUEST_POSES,SPECIES,TINTS} from './traveller-figures.mjs'
export {SPECIES,TINTS,STRIDE} from './traveller-figures.mjs' // forward

const luma=TINTS.map(h=>{const n=parseInt(h.slice(1),16);return .21*(n>>16)+.72*(n>>8&255)+.07*(n&255)})
// Species and tint so that no near neighbour matches: fewest clashes wins, ties go to chance.
export function dresser(rnd){
 const seen=[]
 return (x,z,sp,tint)=>{
   const near=seen.filter(p=>Math.hypot(p.x-x,p.z-z)<2.6)
   const best=(list,cost)=>list.map(v=>[cost(v)+rnd(),v]).sort((a,b)=>a[0]-b[0])[0][1]
   sp??=best(SPECIES.map(s=>s.key),k=>near.reduce((n,p)=>n+(p.sp===k?3/(.5+Math.hypot(p.x-x,p.z-z)):0),0)*3+seen.filter(p=>p.sp===k).length*.12)
   tint??=best(TINTS.map((_,i)=>i),i=>near.reduce((n,p)=>n+(p.tint===i?8:Math.max(0,1-Math.abs(luma[p.tint]-luma[i])/30)*2),0)+seen.filter(p=>p.tint===i).length*.25)
   seen.push({x,z,sp,tint});return [sp,tint]
 }
}
function put(level,y,p){
 const age=p.age==='child'?'child':'adult'
 let pose=p.pose||'stand';if(!GUEST_POSES[age].includes(pose))pose='stand'
 const name=`guest_${p.species}_${age}_${pose}`
 // seats and cart handles are fixed heights, so those poses are never rescaled
 place(name,level,p.x,y,p.z,p.ang||0,pose==='sit'||pose==='push'?1:p.s||1,TINTS[p.tint%12])
 return {...p,age,pose,name}
}
// spots: [{x,z,ang,pose,age, species?, tint?}] -> the same spots with name, species and tint filled in.
export function crowd(level,y,spots,seed=1){
 const rnd=seededRandom(seed),dress=dresser(rnd)
 return spots.map(p=>{const [species,tint]=dress(p.x,p.z,p.species,p.tint);return put(level,y,{...p,species,tint,s:p.s??.96+rnd()*.06})})
}
// A ready-made cluster centred on x,z and facing ang. kind: 'family' | 'friends' | 'pair' | 'queue' | 'watching',
// or {type, n, r}. queue: x,z is the head of the line, which runs back from it. watching: x,z is the thing watched
// and the arc stands on the side ang points to, at radius r, facing it.
export function group(level,y,x,z,ang,kind,seed=1){
 const {type,n,r}=typeof kind==='string'?{type:kind}:kind,rnd=seededRandom(seed),dress=dresser(rnd),out=[]
 // local (right, ahead) seen from the group, to park x,z
 const at=(a,f)=>[x+a*-cos(ang)+f*sin(ang),z-a*sin(ang)-f*cos(ang)]
 const add=(a,f,turn,pose,age,sp)=>{const [px,pz]=at(a,f),[species,tint]=dress(px,pz,sp);out.push(put(level,y,{x:px,z:pz,ang:ang+turn,pose,age,species,tint,s:.96+rnd()*.06}))}
 const pick=l=>l[rnd()*l.length|0]
 if(type==='family'){
   const sp=pick(SPECIES).key,walking=rnd()<.5
   add(-.46,0,0,walking?'walk1':'carry','adult',sp);add(.46,-.05,walking?0:-.12,walking?'walk2':'stand','adult',sp)
   // the tugger reaches to its own +x, so it stands with that grown-up on its +x side
   const [px,pz]=at(.46+.64,.04),[,tint]=dress(px,pz,sp);out.push(put(level,y,{x:px,z:pz,ang,pose:'tug',age:'child',species:sp,tint,s:1}))
   add(.08,.62,.15,walking?'walk2':'look','child',sp)
   if(n===3||(n===undefined&&rnd()<.5))add(-.95,.45,.25,walking?'walk1':'stand','child',sp)
 }else if(type==='friends'){
   const k=n||3+(rnd()<.5)
   for(let i=0;i<k;i++){const a=tau*i/k+rnd()*.4,R=.7;add(sin(a)*R,cos(a)*R,a+PI,pick(['stand','stand','carry','look']),rnd()<.15?'child':'adult')}
 }else if(type==='pair'){
   const walking=rnd()<.6;add(-.4,0,walking?0:.5,walking?'walk1':'stand','adult');add(.4,0,walking?0:-.5,walking?'walk2':'carry','adult')
 }else if(type==='queue'){
   for(let i=0;i<(n||5);i++)add((rnd()-.5)*.22,-i*.82,(rnd()-.5)*.35,pick(['stand','stand','carry','push']),i&&rnd()<.22?'child':'adult')
 }else if(type==='watching'){
   const k=n||6,R=r||2.2,span=Math.min(2.4,k*.72/R)
   for(let i=0;i<k;i++){const a=-span/2+span*(k>1?i/(k-1):.5)+(rnd()-.5)*.1,q=R+(rnd()-.5)*.35,age=rnd()<.3?'child':'adult'
     add(sin(a)*q,cos(a)*q,a+PI,pick(age==='child'?['look','look','stand']:['look','stand','stand','carry']),age)}
 }else throw Error('No group '+type)
 return out
}

// ---- review sheet ----
export const sheet=K=>{
 const L='0',POSES=['stand','walk1','walk2','sit','look','carry','push']
 SPECIES.forEach(({key},r)=>{
   POSES.forEach((pose,i)=>place(`guest_${key}_adult_${pose}`,L,i*1.3,0,r*2.1,0,1,TINTS[(r*5+i)%12]))
   GUEST_POSES.child.forEach((pose,i)=>place(`guest_${key}_child_${pose}`,L,10+i*1.05,0,r*2.1,0,1,TINTS[(r*5+i+3)%12]))
 })
 // crew row, south of the guests
 let i=0;for(const [role,[,poses]] of Object.entries(CREW))for(const pose of poses)place(`crew_${role}_${pose}`,L,(i++)*1.4,0,-9)
 // a height post for scale
 K.define('people_post',b=>{b.cyl(.025,1.7,0,.85,0,{c:'#e8e0c8'});for(const h of [.45,1,1.5,1.7])b.box(.14,.02,.02,0,h,0,{c:'#ff8a32'})})
 place('people_post',L,-1.2,0,0);place('people_post',L,-1.2,0,-9)
 // the busy square, about 40 people in 12 x 12 m, centred on x 30, z 6
 group(L,0,26.5,8.5,SOUTH,'family',3);group(L,0,33,3.2,WEST,'family',8)
 group(L,0,33.8,11,SOUTH,{type:'queue',n:6},5);group(L,0,30,7,SOUTH,{type:'watching',n:7,r:2},11)
 group(L,0,26,3.4,SOUTH,'friends',4);group(L,0,35,7,SOUTH,'pair',6);group(L,0,29.5,10.8,EAST,'pair',9)
 const spots=[[24.8,6,EAST,'walk1'],[25.5,11.2,EAST,'walk2','child'],[28,1.2,EAST,'walk1'],[29,1.4,EAST,'walk2','child'],[31,.8,WEST,'walk2'],
   [35.4,1.2,NORTH,'push'],[24.5,1.3,NORTH,'walk1'],[31.6,9.8,WEST,'walk1'],[24.6,9.6,SOUTH,'carry'],[35.6,9,SOUTH,'walk2'],[28,11.8,SOUTH,'stand']]
 crowd(L,0,spots.map(([x,z,ang,pose,age])=>({x,z,ang,pose,age})),21)
 K.define('people_statue',b=>{b.cyl(.5,.3,0,.15,0,{c:'#5d4a8c',n:8});b.ball(.45,0,1.25,0,{c:'#39d8e6',gem:true})});place('people_statue',L,30,0,7)
 K.define('people_bench',b=>{b.box(1.7,.1,.45,0,.4,0,{c:'#2a8f97',bevel:.02});for(const x of [-.7,.7])b.box(.1,.35,.38,x,.175,0,{c:'#e0a34a'})})
 place('people_bench',L,33,0,5.6);crowd(L,0,[{x:32.6,z:5.6,pose:'sit'},{x:33.4,z:5.6,pose:'sit',age:'child'}],31)
 place('crew_host_wave',L,27.5,0,5.4,0);place('crew_picker_push',L,31.5,0,3,EAST);place('crew_cleaner_mop',L,24.8,0,8,SOUTH)
}
