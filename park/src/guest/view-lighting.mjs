// The hour of the day and what is shown at it: sky, sun or moon, base light and lamps (sky.mjs), roofs, doors, figures and shafts.
// Night is a different mood, not a dimmer: a low moon for the base layer, warm pools and raking light from light.mjs, and the spring as landmark.
import {ctx} from '../core/scene-context.mjs'
import {HOURS,isNight,dayAt,setSky} from '../render/sky.mjs'
import {mood} from '../render/light.mjs'
import {trimLighting} from '../building/scenic-trim.mjs'
import {surfaceLighting} from '../style/fitted-fabrics.mjs'
import {night as streetNight} from '../style/floors-and-ceilings.mjs'

/** view: the camera's {deck,cut}. options: what the visitor switched on. relit() is called after a change of light, changed() after any change. */
export function makeViewLighting({world,sun,sky,lens,castSun,canvas,view,relit,changed}){
 const options={shafts:true,openDoors:false,hidePeople:false,night:false,gray:false,plain:false}
 let hour=HOURS.day,day=dayAt(hour)
 const setMood=()=>mood({day,cut:view.cut,plain:options.plain,sun,lens})
 const shown=k=>{
  const {deck,cut}=view
  let on=!cut?true:k==='spring'?deck==='0'||deck==='1'||deck==='2':k.endsWith(deck)&&!k.startsWith('lid')
  if(k==='doorsG')on=on&&!options.openDoors
  if(k.startsWith('people'))on=on&&!options.hidePeople
  if(k.startsWith('shafts'))on=on&&options.shafts
  if(k.startsWith('night'))on=on&&options.night
  return on
 }
 function show(){setMood();for(const [k,g] of Object.entries(ctx.groups))g.visible=shown(k)}
 function light(){
  if(options.night!==isNight(hour))hour=options.night?HOURS.night:HOURS.day
  day=dayAt(hour);setSky(day,{sun,sky,world})
  trimLighting(options.night);surfaceLighting(options.night);streetNight(day.n)
  castSun(false)
  canvas.style.filter=options.gray?'grayscale(1)':''
  relit();show();changed()
 }
 return {
  options,light,show,
  get hour(){return hour},
  /** The time of day, 0 to 24 or a name from HOURS. Cheap enough to call every second while a shift runs. */
  setHour(h){
   h=typeof h==='string'?HOURS[h]:h
   const turned=isNight(h)!==options.night
   hour=h;options.night=isNight(h)
   if(turned)return light()
   day=dayAt(hour);setSky(day,{sun,sky,world});streetNight(day.n);castSun(false);setMood();changed()
  },
  reset(){hour=HOURS.day;Object.assign(options,{shafts:true,night:false,gray:false,plain:false,hidePeople:false,openDoors:false});light()}
 }
}
