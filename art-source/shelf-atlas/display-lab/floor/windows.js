// A layered toy town beyond the shop. The glazing is open so the towers
// slide against the painted horizon as you walk past the windows.
import { BackSide, CanvasTexture, SphereGeometry, Mesh, MeshBasicMaterial, RepeatWrapping, SRGBColorSpace } from 'three'
import { levels, STEP } from './levels.js'

const gold='#ffbd53', ink='#281e48', cream='#fff5bb'
export function windows(scene,{box,ball,put}) {
  let seed=524
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const sky=document.createElement('canvas')
  sky.width=2048; sky.height=1024
  const g=sky.getContext('2d')
  const gradient=g.createLinearGradient(0,250,0,676)
  for (const [t,c] of [[0,'#26154e'],[.38,'#67469b'],[.54,'#d978a0'],[.66,'#ffaf76'],[.78,'#86518b'],[1,ink]]) gradient.addColorStop(t,c)
  g.fillStyle=gradient; g.fillRect(0,0,2048,1024)
  for(let i=0;i<850;i++){
    const x=rand()*2048, y=rand()*502, r=.35+rand()**5*3
    g.fillStyle=cream;g.fillRect(x-r,y,r*2,1.2);g.fillRect(x,y-r,1.2,r*2)
  }
  for (const [line,color] of [[584,'#99598c'],[628,'#583b78'],[682,'#382857']]) {
    for(let x=0;x<2048;) {
      const w=12+rand()*45,y=line-rand()*80,h=rand()**2*85
      g.fillStyle=color;g.fillRect(x,y,w,1024-y)
      g.beginPath();g.moveTo(x-2,y);g.lineTo(x+w*.5,y-h);g.lineTo(x+w+2,y);g.fill()
      g.fillStyle='#ffdb91';g.fillRect(x+w*.5-1,y-h-1,2,2)
      for(let j=x+4;j<x+w-3;j+=6) for(let k=y+4;k<y+62;k+=9) if(rand()>.6) g.fillRect(j,k,2,4)
      x+=w-1
    }
  }
  const backdrop=new CanvasTexture(sky)
  backdrop.colorSpace=SRGBColorSpace
  backdrop.wrapS=RepeatWrapping
  backdrop.repeat.x=2
  const horizon=new Mesh(new SphereGeometry(126,96,48),
    new MeshBasicMaterial({map:backdrop,fog:false,side:BackSide}))
  horizon.position.y=11
  scene.add(horizon)
  box(0,-.54,0,224,1,224,ink)


  const roofs=['#b33357','#d77740','#4eb9b5','#7253c8']
  for(let i=0;i<37;i++) {
    // The middle blocks stand beyond the Luna Line platform and mooring.
    const x=(i-18)*2.38,setback=Math.abs(x)<8?18:0
    const z=-36-setback-rand()*14,h=4.85+rand()*7.6,w=1.25+rand()*2.2
    const tint=roofs[i%4]
    put('rod',x,h*.5,z,w,h,w,i%2?'#58407d':'#42356a')
    for (let j=0;j<3;j++){
      const y=h-.7-j*1.65
      put('rod',x,y-.62,z,w+.25,.16,w+.25,tint)
      for(let k=-2;k<=2;k++){
        const a=k*.58
        put('bulb',x+w*.5*Math.sin(a),y,z+w*.5*Math.cos(a),.23,.62,.23,rand()<.3?gold:cream)
      }
    }
    const spire=1.1+rand()*2.65
    put('spire',x,h+spire*.5,z,w+.5,spire,w+.5,tint)
    put('rod',x,h+spire*.85,z,.055,spire*.86,.055,gold)
    ball(x,h+spire*1.28,z,.28,cream)
  }
  // Over the platform the lanterns climb and drift west on the updraft.
  for(let i=0;i<8;i++){
    const lane=(i-3.5)*5.37,cruise=11.2+rand()*5.6,z=-35-rand()*12
    const lift=Math.abs(lane)<5?Math.max(0,14.8-(z+37.6)-cruise):0
    const x=lane-.24*lift,y=cruise+lift
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4
      put('bead',x+.46*Math.sin(a),y,z+.46*Math.cos(a),.86,2.06,.86,j%2?gold:roofs[i%4])
    }
    for(const sign of [-1,1]) put('rod',x+sign*.33,y-1.13,z,.04,1,.04,gold)
    put('rod',x,y-1.69,z,1,.48,1,ink)
    put('rod',x,y-1.53,z,1.13,.095,1.13,gold)
    for(const k of [-1,0,1]) ball(x+k*.25,y-1.73,z+.47,.13,cream)
  }
  for(const [l,t] of levels.entries()){
    const y=l*STEP, first=l===2?-4:-3,last=[1,0,4][l]
    const left=first*4.4-2.2,right=last*4.4+2.2
    box((-30+left)/2,y+2.7,-.25,30+left,5.4,.5,t.dark)
    box((30+right)/2,y+2.7,-.25,30-right,5.4,.5,t.dark)
    box((left+right)/2,y+4.9,-.25,right-left,1,.49,t.dark)
    for(const [a,b] of (l?[[left,right]]:[[left,-2.15],[2.15,right]])) box((a+b)/2,y+.38,-.25,b-a,.76,.49,t.dark)
    for(let i=first;i<=last;i++){
      if (!l&&!i) continue
      const x=i*4.4
      box(x,y+.74,-.06,4.4,.14,.4,gold)
      box(x,y+4.35,-.06,4.4,.15,.42,gold)
      for(const side of [-1,1]) {
        const u=x+side*2.1
        box(u,y+2.6,-.19,.2,3.6,.5,t.main)
        box(u,y+2.6,.07,.045,3.85,.04,gold)
        box(x+side*1.69,y+3.995,-.08,.13,1.16,.2,gold,0,0,side*.785)
        ball(u,y+3.58,.075,.23,cream)
      }
      box(x,y+1.04,-.13,4.4,.055,.08,gold)
      put('gem',x,y+4.31,.065,.52,.81,.16,t.light)
      ball(x,y+3.9,.075,.11,cream)
    }
  }
}
