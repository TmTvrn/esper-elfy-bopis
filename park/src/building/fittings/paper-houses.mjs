import {ctx,cos} from '../../core/scene-context.mjs'
import {ivory} from './shared.mjs'

// Two slim lights frame the street of folded houses. The gap between
// houses four and five leaves the centre screen free, including its top edge.
export function paperHouses(){
 const {box,put,beam}=ctx
 const colours=['#3bbccd','#f26167','#b577ef','#ffb139']
 for(const z of [2.4,5.85])box(.5,15.59,z,36,.05,.056,'#ffe0a3',0,0,0,true)
 for(let i=0;i<8;i++){
   const x=-14.25+4*i+(i<4?0:.5),y=14.74+.055*(i%3),z=4.58+.36*cos(i*2.7)
   const col=colours[i%4],ridge=i%2?.282:.202
   const eave=y+.47
   box(x,y+.225,z,1.08,.45,.69,col)
   box(x,y,z,1.23,.05,.8,'#592349')
   put('tri',x,eave-.02,z,1.08,ridge,.69,ivory)
   for(const s of [-1,1]){
     const a=x+s*.32
     box(a,eave+ridge*.423,z,Math.hypot(.64,1.18*ridge),.056,.84,'#452649',0,0,-s*Math.atan2(ridge,.54))
     beam([x+s*.4,eave+ridge*.25,z],[x+s*.4,15.7,z],.014,'#fcc578')
     const v=z+s*.35
     box(x,y+.19,v,.203,.371,.03,'#563052')
     box(x,y+.251,v+s*.017,.114,.156,.02,'#ffdb75',0,0,0,true)
     for(const k of [-1,1]){
        box(x+k*.335,y+.263,v,.211,.202,.039,'#ffe9ac',0,0,0,true)
        box(x+k*.335,y+.263,v+s*.02,.022,.207,.018,'#974163')
        box(x+k*.335,y+.149,v+s*.009,.276,.038,.069,ivory)
     }
   }
 }
}
