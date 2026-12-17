// The Third Voice is a stage prop. Three enamel faces take turns singing
// over a single caged heart. Study Triplicant (311), Rattlecage (261)
// and the parted red gown in Madame Devoura's Gallery plate (80).
import {BoxGeometry,CylinderGeometry,Group,MeshBasicMaterial,OctahedronGeometry,SphereGeometry} from 'three'
import {bake,part} from './wonder.js'

const tau=2*Math.PI,{PI}=Math
const gold=0xffb532,brass=0xa64920,ivory=0xfff2c1,wine=0x812148,velvet=0xd72154
const shadow=0x1c1133,plum=0x652a71,gleam=0xfffeeb,ice=0x4bffe7

export function thirdVoice(turntable){
  const gown=new Group(),voices=new Group()
  const disk=new CylinderGeometry(1,1,1,16),gem=new OctahedronGeometry()
  const bell=new CylinderGeometry(.57,1,1,8),cap=new CylinderGeometry(1,.48,1,8)
  const pearl=new SphereGeometry(1,8,5),cube=new BoxGeometry()
  const material=new MeshBasicMaterial({vertexColors:true})
  const on=(o,g,c,x,y,z,r,h=r,d=r)=>part(o,g,c,x,y,z,r,h,d)
  const ring=(y,r,h,c)=>on(gown,disk,c,0,y,0,r,h,r)
  // Stepped velvet hem with a lantern visible through the parted skirt.
  ring(.054,.222,.039,wine)
  ring(.082,.229,.027,gold)
  on(gown,bell,velvet,0,.138,0,.224,.098,.224)
  ring(.199,.131,.025,brass)
  ring(.545,.122,.033,brass)
  on(gown,cap,wine,0,.608,0,.191,.112,.191)
  ring(.649,.192,.028,gold)
  ring(.674,.138,.031,shadow)
  for(const [y,r] of [[.209,.123],[.525,.112]])ring(y,r,.023,gold)
  for(let i=0;i<9;i++){
    const rib=new Group()
    rib.rotation.y=(i+.5)*tau/9
    gown.add(rib)
    on(rib,gem,i%3===1?gold:velvet,0,.366,.171,.034,.189,.046)
    on(rib,gem,ivory,0,.371,.212,.019,.063,.011)
    for(const k of [-1,1]){
      on(rib,cube,wine,0,.366+k*.107,.148,.036,.18,.038).rotation.x=-k*.435
      on(rib,gem,gold,0,.367+k*.075,.182,.05,.061,.022)
      on(rib,gem,ivory,0,.368+k*.074,.148,.026,.037,.047)
    }
    on(rib,gem,ivory,0,.122,.197,.043,.046,.032)
    on(rib,gem,velvet,0,.613,.166,.055,.066,.063)
    on(rib,gem,ivory,0,.648,.208,.052,.045,.043)
  }
  on(gown,disk,gold,0,.463,0,.012,.118,.012)
  on(gown,gem,ice,0,.344,0,.112,.119,.112)
  for(const x of [-.043,.043])on(gown,pearl,ice,x,.395,0,.057,.049,.069)
  on(gown,disk,brass,0,.747,0,.053,.176,.053)
  const skirt=bake(gown,material)
  skirt.name='Third Voice • lantern'
  turntable.add(skirt)
  // The rotating spindle carries three differently shaped porcelain
  // masks. Their expressions can be read without relying on the hues.
  on(voices,disk,shadow,0,.869,0,.125,.277,.125)
  for(const [i,tint] of [0xff4163,0x4aceff,0xffbc32].entries()){
    const face=new Group()
    face.rotation.y=i*tau/3
    voices.add(face)
    const cheek=(g,c,x,y,z,w,h,d,a=0)=>on(face,g,c,x,y,z,w,h,d).rotation.z=a
    cheek(gem,brass,0,.901,.088,.213,.252,.112)
    cheek(pearl,tint,0,.895,.116,.171,.183,.083)
    cheek(pearl,ivory,0,.873,.135,.145,.147,.079)
    cheek(pearl,shadow,0,.877,.149,.134,.132,.075)
    cheek(gem,gold,0,.749,.132,.046,.079,.048)
    for(const k of [-1,1]){
      const x=k*.052
      cheek(gem,tint,k*.136,.975,.143,.049,.121,.026,-k*.498)
      cheek(gem,gleam,k*.184,1.072,.143,.026,.044,.026)
      if(i===0){
        for(const m of [-1,1])cheek(cube,ivory,x+.017*m,.907,.224,.053,.022,.013,-m*.734)
        cheek(gem,tint,k*.086,.857,.217,.023,.019,.011)
      }else if(i===1){
        cheek(pearl,ice,x,.912,.217,.027,.035,.013)
        cheek(gem,gleam,x,.849,.226,.014,.026,.008)
      }else{
        cheek(gem,ivory,x,.91,.219,.049,.024,.011,k*.391)
        cheek(cube,tint,x,.958,.202,.073,.019,.018,k*.391)
      }
    }
    if(i===1)cheek(pearl,ivory,0,.827,.217,.031,.034,.018)
    else{
      cheek(gem,ivory,0,.832,.221,.074,i===2?.014:.038,.015)
      if(i===0)cheek(gem,tint,0,.826,.235,.046,.015,.012)
    }
    cheek(gem,plum,0,1.029,.173,.068,.093,.028)
    cheek(gem,gold,0,1.034,.2,.032,.045,.013)
    cheek(gem,ivory,0,1.13,.142,.036,.074,.034)
  }
  on(voices,cap,wine,0,1.07,0,.131,.136,.131)
  on(voices,bell,gold,0,1.173,0,.117,.133,.117)
  on(voices,gem,ice,0,1.263,0,.065,.082,.065)
  const spindle=bake(voices,material)
  spindle.name='Third Voice • masks'
  turntable.add(spindle)
  // The platform turns once per show. A three-to-one escapement changes
  // which singer faces front on the next opening. Time zero is the red mask.
  return cycle=>{spindle.rotation.y=-PI-.22-cycle*tau/3}
}
