import {Group} from 'three'
import workshop from './workshop-feature.js'
import {recesses} from './workshop-passage-site.js'
import {nookTargets} from './workshop-nook-site.js'
import {mine} from './workshop-nook-mine.js'
import {hideout} from './workshop-nook-latch.js'

// Each stop is a reversible mechanical cycle. Taking the return stroke
// halfway through a lift must preserve the position of every moving part.
export function nooks({scene,shop,bus,cameras,reduced,track},makeRiftwick){
  function mount(key,build,duration,labels,chord){
    const {x,y,z,side}=recesses[key]
    const root=new Group()
    root.name='Workshop • '+key
    root.position.set(x,y,z)
    root.rotation.y=side*Math.PI/2
    root.scale.setScalar(.001)
    const pose=build(root,makeRiftwick)
    const {slot,...bank}=nookTargets[key]
    let t=0,end=cameras?.fixed?1:0,phase=end
    function tick(now){
      const dt=Math.max(0,now-t)
      t=now
      if(phase===end)return
      const delta=reduced?1:dt/duration
      phase=phase<end?Math.min(end,phase+delta):Math.max(end,phase-delta)
      pose(phase,t)
    }
    function demo(){
      end=1-end
      const notes=end?chord:chord.slice().reverse()
      bus.emit('sound',notes.map((n,i)=>[n,i*.072,.23,.145,2210+i*240]))
      if(reduced)tick(t)
    }
    // watchStore measures the installation once. Give it the spread
    // of the open wings before returning the working sample to rest.
    const spread=key==='latch'?1:phase
    pose(spread,t)
    scene.add(root)
    track(root,12,.042)
    if(spread!==phase)pose(phase,t)
    const action={...slot,demo,get label(){return labels[end]}}
    shop?.register({...bank,slots:[action]},[],()=>{},workshop.stop)
    return tick
  }
  const jewel=mount('peek',mine,2.3,['Load the mine cart','Hoist the mine cart gem'],[4,11,16,20])
  const latch=mount('latch',hideout,1.35,['Open the Latch workshop','Close the Latch workshop'],[4,9,13,16])
  return t=>{jewel(t);latch(t)}
}
