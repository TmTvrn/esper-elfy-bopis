// The visitor's passport has a post in every land: a slim pedestal, an ink pad on its slanted top and a brass stamp on a
// sprung arm whose head carries the land's crest. Post and arm are two parts, placed on the same spot (plan_front.py),
// so touch.mjs can bring the arm down without rebuilding anything. Front is -z here, as for every kit part.
import {LANDS} from '../style/lands.mjs'
import {define,PI} from '../core/prop-kit.mjs'
import {crest} from './guest-amenities.mjs'

const INK='#2b2146',PAD='#4a3a8c'
for(const k of Object.keys(LANDS)){const L=LANDS[k]
 define('stamp_'+k,b=>{
  b.cyl(.2,.06,0,.03,0,{c:L.metal[1],n:10});b.cyl(.14,.05,0,.085,0,{c:L.metal[0],n:10})
  b.chamfer(.17,.68,.17,0,.45,0,{c:L.wall[1],r:.035});b.chamfer(.11,.46,.012,0,.45,-.087,{c:L.wall[0],r:.004})
  b.ring(.115,.018,0,.78,0,{c:L.metal[0],rx:PI/2,m:4,n:10})
  b.at(0,.84,-.01,0,()=>{ // the slanted top, leaning to the reader
   b.chamfer(.46,.06,.36,0,0,0,{c:L.wall[2],r:.02});b.chamfer(.48,.022,.38,0,-.03,0,{c:L.metal[0],r:.006})
   b.chamfer(.24,.03,.18,0,.04,-.055,{c:L.metal[1],r:.008});b.box(.2,.012,.14,0,.058,-.055,{c:PAD})
   for(const s of[-1,1])b.chamfer(.04,.09,.05,s*.085,.06,.12,{c:L.metal[1],r:.01}) // the hinge cheeks
  })
  // a little lamp in the land's own light
  b.bar([[.2,.82,.1],[.235,.98,.1]],.011,{c:L.metal[1],n:5,smooth:false});b.ball(.042,.235,1.01,.1,{c:L.glow,glow:true,detail:1});b.cyl(.032,.015,.235,1.05,.1,{c:L.metal[0],n:8})
 })
 define('stamparm_'+k,b=>{ // hinged at (0, .91, .11); it rests just off the pad
  b.cyl(.022,.2,0,.91,.11,{c:L.metal[0],rz:PI/2,n:8})
  for(const s of[-1,1])b.bar([[s*.06,.91,.11],[s*.045,1.0,.03],[s*.02,.985,-.065]],.012,{c:L.metal[0],n:5,seg:6})
  for(let i=0;i<4;i++)b.ring(.026,.006,0,.93+i*.012,.075-i*.008,{c:'#d9dee4',rx:PI/2,m:3,n:8}) // the spring
  b.cyl(.068,.035,0,.945,-.065,{c:L.metal[1],n:12});b.cyl(.06,.03,0,.975,-.065,{c:'#f2c25a',n:12});b.cyl(.026,.04,0,1.005,-.065,{c:'#f2c25a',n:8})
  crest(b,k,0,1.03,-.065,.34)
 },{ground:false})
}
