import { createAim } from './figure-aim.js'
import { createPreview } from './figure-preview.js'
import { inspectionTarget, nearestExhibit } from './inspect.js'
import { tour } from './tour.js'
import { nameplate } from './nameplate.js'

// Static casts can be picked up in Explore. Animated display props keep
// running, and the separate pickup order still scans only printed packages.
export function figureStudy(renderer,extras,opaqueBacks=[]){
  const aim=createAim(extras,opaqueBacks),preview=createPreview(renderer)
  const names=new Map()
  const places=new Map(extras.map(b=>[b.level+'/'+b.x+'/'+b.z,b.title]))
  for(const s of tour)places.set(s.key,s.name)
  let version=0
  async function loadNames(){
    const response=await fetch(new URL('../casting/roster.tsv',import.meta.url))
    if(!response.ok)throw Error(response.statusText)
    for(const line of (await response.text()).trimEnd().split('\n').slice(1)){
      const [id,name,source,kind]=line.split('\t')
      const suffix=source==='companion'?(kind==='part'?'Accessory':'Boss'):'Gallery #'+source
      names.set(id,{name,suffix})
    }
    version++
  }
  loadNames().catch(e=>console.warn('Figure names unavailable',e))
  return {
    get version(){return version},
    register(mesh,model,placements){
      aim.register(mesh,model,placements)
      preview.register(mesh,model)
      version++
    },
    hit:aim.hit,
    focus(stop,id,eye,displays,turning){
      return aim.focus(stop,id,eye,(view,hit)=>{
        const pack=inspectionTarget(displays,view,eye,turning)
        return nearestExhibit(pack,hit)===hit
      })
    },
    draw:preview.draw,
    detail:preview.detail,
    dismiss:preview.dismiss,
    describe({model,placement}){
      const id=model==='shardling'?'amethyst_crawler':model
      const {name=nameplate(id),suffix='Figure'}=names.get(id)??{}
      const location=places.get(placement.reverse||placement.stop||placement.display)
      return {name,shelf:location||'Save Sparky',source:(location?'Save Sparky   ·   ':'')+suffix}
    }
  }
}
