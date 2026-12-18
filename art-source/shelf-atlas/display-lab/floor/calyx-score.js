// One sixth-turn per click. Each crown carries three jewel tips.
// The three moons on the rim are fixed while the carrier turns.
import {prisms} from './cradle-feature.js'
export const families=prisms.map((prism,i)=>({...prism,...[
  {name:'Sunburst',tips:[0,1,2],phase:2,notes:[0,4,7,12,16,21],beat:.175,
    secret:'A little sun rises between the petals.'},
  // The paired gift tags play beats one, three and six.
  {name:'Pearl tide',tips:[0,2,5],phase:-2,notes:[3,7,10,12,15,19],beat:.25,
    secret:'A string of little moons slips out of the tide.'},
  {name:'Night bow',tips:[0,2,3],phase:3,notes:[-2,1,5,8,13,20],beat:.215,
    secret:'A pair of violet crescents cups the moon.'}
][i]}))
export const index=k=>(k%6+6)%6
export const initial=()=>({edition:1,offsets:[0,0,0],found:[false,false,false],ring:false})
export const target=(family,i)=>family.tips.includes(index(i-family.phase))
export const aimed=(s,k)=>{
  const f=families[s.edition]
  return f.tips.includes(k)&&target(f,k+s.offsets[s.edition])
}
export const matches=s=>families[s.edition].tips.filter(k=>aimed(s,k)).length
export function move(s,action,n=1){
  if(action==='wear')return {...s,ring:!s.ring}
  if(action==='choose'&&families[n])return {...s,edition:n,ring:false}
  if(action==='reset')return initial()
  if(action!=='turn'||s.ring||Math.abs(n)!==1)return s
  const {edition}=s
  const next={...s,offsets:[...s.offsets],found:[...s.found]}
  next.offsets[edition]+=n
  if(matches(next)===3)next.found[edition]=true
  return next
}
export function chime(s,all=false){
  const f=families[s.edition],notes=[]
  const order=[[0,1,2,3,4,5],[0,1,2,3,4,5],[5,4,3,2,1,0]][s.edition]
  for(const [i,k] of order.entries()){
    if(!all&&!f.tips.includes(k))continue
    notes.push([f.notes[k],.09+i*f.beat,.96,f.tips.includes(k)?.42:.19,3600])
  }
  if(all){
    notes.push([f.notes[0]+12,6*f.beat+.09,1.2,.24,3000])
    if(s.found.every(Boolean)){
      for(const [i,p] of families.entries())notes.push([p.notes[4],7*f.beat+.14*i,1.34,.28,3700])
    }
  }
  return notes
}
