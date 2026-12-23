// WebGL evaluates every visible point/spot for every lit fragment. Keep shader
// counts stable during a night walk. Leave sky, sun, emissive art and pools alone.
import {Vector3} from 'three'
export function nearbyLights(groups,pointLimit=12,spotLimit=6){
 const points=[],spots=[],eye=new Vector3(),ahead=new Vector3()
 for(const g of Object.values(groups))if(g.name.startsWith('night'))g.traverse(l=>{
   if(!l.isPointLight&&!l.isSpotLight)return
   const pos=l.getWorldPosition(new Vector3())
   // Prefer the illuminated subject to the projector (especially at skylights).
   if(l.isSpotLight)l.target.getWorldPosition(pos)
   const bucket=l.isSpotLight?spots:points
   bucket.push({l,pos})
 })
 const active=[]
 function select(list,limit){
   const start=active.length
   for(const item of list){
     const {l,pos}=item
     let parent=l
     while(parent&&parent.visible)parent=parent.parent
     if(parent)continue
     item.power=l.intensity
     // Distance to the eye and to a point down the aisle. Broad pools get a
     // longer reach. The cap prevents distant exterior lights dominating indoors.
     const d=Math.min(pos.distanceToSquared(eye),pos.distanceToSquared(ahead))
     item.score=(1+Math.min(l.distance,24)*.1)/(4+d)
     active.push(item)
   }
   const ranked=active.slice(start).sort((a,b)=>b.score-a.score)
   const edge=ranked[limit]?.score
   if(!edge)return
   for(let i=0;i<ranked.length;i++){
     const {l,score,power}=ranked[i]
     if(i>=limit)l.visible=false
     else l.intensity=power*Math.min(1,(score-edge)*4/edge)
   }
 }
 return (camera,paint)=>{
   camera.getWorldPosition(eye)
   camera.getWorldDirection(ahead).multiplyScalar(7).add(eye)
   try{
     select(points,pointLimit)
     select(spots,spotLimit)
     paint()
   }finally{
     for(const {l,power} of active){l.visible=true;l.intensity=power}
     active.length=0
   }
 }
}
