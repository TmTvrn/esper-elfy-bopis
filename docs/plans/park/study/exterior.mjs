import {T,V} from './facets.mjs'
import {crossing,position,deck,angleOfView} from './flight.mjs'
import {present} from './controls.mjs'
import {makeLandscape,groundAt} from './landscape.mjs'
import {createBank} from './bank.mjs'
import {front} from './front.mjs'
import {weather} from './twilight.mjs'

const mid=[34,11.69,-68]
const scenes=[
  ['Approach','Luna Line · Before the deck','Look between the trees. Follow the pink boats toward the brass mark.',[0,0,-25],mid,41,44],
  ['Window','Luna Line · The brass crescent','Stop here before boarding. Five pink boats are making a circuit. Look for the long gap.',deck.Window,mid,angleOfView.Window,12],
  ['Boarding','Luna Line · Behind the ship','A few steps south the gondola hides nearly the whole ride. Go back to the crescent for a clear view.',deck.Boarding,mid,angleOfView.Boarding,25],
  ['Bend','Over the stream · Aerial study','The long pause between boats lasts twice as long as the others. Watch the gaps in the three arcs.',[6,18,-47],mid,48,35],
  ['Skiff','Alongside · Moving camera','The paired travellers are a different size. Find the two gold portholes beneath their seats.',mid,mid,40,11],
  ['Storefront','Luna Line · Return','Turn back to the mountain. Compare the illuminated garden with the existing towers, sign and pickup bays.',[0,0,-29],[0,10.35,0],73,73],
  ['Petal gate','The crossing · Last clue','Five petals and one empty bezel. The door beneath them leads to the spring.',[0,0,-13.9],[0,5.1,-2.1],63,83]
]
const beats=[['East',0,0],['Low pass',11.25,11.25],['West',22.5,22.5],['High pass',33.75,33.75],['Again',45,45]]
let shade,garden
present({scenes,beats,far:600,home:1,still:12,tourStart:0,
  tourAt:t=>t<6?0:t<16?1:t<27?3:t<40?4:t<45?2:t<54?1:t<65?4:t<75?3:t<80?1:t<86?5:6,
  stage(scene){
    const ship=makeLandscape(T,scene)
    scene.add(createBank(groundAt(scene)))
    garden=front()
    scene.add(garden)
    const sky=scene.getObjectByName('Sky dome').material.uniforms
    const sunset=Object.fromEntries(Object.keys(sky).map(k=>[k,sky[k].value.clone()]))
    const night={zenith:'#170c3f',high:'#321b6e',mid:'#613486',low:'#c76593',horizon:'#ff8c79'}
    const ambient=new T.HemisphereLight(),sun=new T.DirectionalLight()
    sun.position.set(28,66,41)
    const flight=new T.Group()
    scene.add(ambient,sun,flight)
    const fly=crossing(flight)
    const light=weather(scene,flight)
    let dusk=true
    shade=evening=>{
      dusk=evening
      ambient.color.set(evening?0xb9b2ff:0xffefe9)
      ambient.groundColor.set(evening?0x92589c:0xc8b2ef)
      ambient.intensity=evening?.86:1.87
      sun.color.set(evening?0xff9482:0xffe1b9)
      sun.intensity=evening?.88:1.92
      for(const k in sky)sky[k].value.set(evening?night[k]:sunset[k])
    }
    shade(true)
    return time=>{ship(time*91/90);fly(time);light(time,dusk)}
  },
  buttonAction(button,refresh){
    let on=true
    button.textContent='Dusk'
    button.setAttribute('aria-pressed',on)
    button.onclick=()=>{
      on=!on;shade(on);button.setAttribute('aria-pressed',on);refresh()
    }
    const compare=document.createElement('button')
    compare.textContent='Garden'
    compare.setAttribute('aria-pressed',true)
    compare.onclick=()=>{
      garden.visible=!garden.visible
      compare.setAttribute('aria-pressed',garden.visible)
      refresh()
    }
    button.after(compare)
    return ()=>{}
  },
  frameView(camera,t,index){
    if(index!==4)return
    const {point,yaw}=position(t)
    const offset=V(-5.44,.29+camera.position.y-mid[1],3.27)
    offset.applyAxisAngle(V(0,1,0),yaw)
    camera.position.copy(point).add(offset)
    camera.lookAt(point.add(V(0,-.32,0)))
  }
})
