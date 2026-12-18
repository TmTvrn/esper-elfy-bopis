import {handPress,cycle,impact} from './keepsake-press.js'
import {sites,pressBank} from './keepsake-sites.js'

// Hand-stamped prizes are demonstrations in Explore. They never consume
// retail inventory and cannot intercept an order or checkout scanner.
export function keepsakePresses({scene,track,shop,bus,reduced,album}){
  let clock=0,working
  const presses=sites.map(site=>{
    const {root,pose}=handPress(site),{slug,note}=site.item
    const earned=()=>!!album?.has(slug)
    const rest=()=>pose(cycle,earned())
    rest()
    scene.add(root)
    // The grip travels through a short arc beyond the rim at midstroke.
    track(root,11,.049)
    function pull(){
      if(working)return
      working={slug,note,pose,start:clock,struck:false}
      bus.emit('sound',[[2,0,.075,.35,980],[6,.06,.057,.28,1140]])
      advance(reduced?cycle:0)
    }
    function read(){
      if(!working)album?.open(slug)
    }
    shop?.register(pressBank(site,pull,read),[],()=>{},site.stop)
    return rest
  })

  function advance(age){
    const {slug,note,pose}=working
    if(age>=impact&&!working.struck){
      working.struck=true
      if(!album?.has(slug))album?.stamp(slug)
      bus.emit('sound',[[0,0,.093,.56,771],[note,.042,.26,.31,2750],[note+7,.17,.4,.24,2270]])
    }
    pose(age,working.struck)
    if(age>=cycle){
      working=null
      album?.open(slug)
    }
  }
  function reset(){
    working=null
    for(const rest of presses)rest()
  }
  bus.on('start',reset)
  bus.on('control:active',on=>{if(!on&&working)reset()})
  return time=>{
    clock=time
    if(working)advance(time-working.start)
  }
}

export default keepsakePresses
