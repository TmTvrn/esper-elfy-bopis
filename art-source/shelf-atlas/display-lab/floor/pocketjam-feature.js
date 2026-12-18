// Two keyboard rows at Noise Parade. The upper row is melody, the lower
// row is rhythm. Each instrument faces the aisle beside its take-home set.
export const packs=[
  {id:'crown-chimes',name:'Crown Chimes',keywords:'Lord of the Dings mallets two player',
    source:'gear__lord-of-the-dings-chime-game',price:27,w:300,h:540,d:120,ox:0,oy:0,
    u:-1.34,width:.323,base:.943,capacity:5,color:'#f9c459',
    left:[8,8,283,1276],front:[307,8,709,1276],right:[1032,8,283,1276],
    back:[1331,8,709,1276],top:[8,1300,709,283],bottom:[733,1300,709,283]},
  {id:'ribbon-vase',name:'Wildflower Frequency',keywords:'sound vase pluck strings',
    source:'retail__wildflower-frequency-sound-vase',price:22,w:300,h:540,d:300,ox:0,oy:1024,
    u:.174,width:.323,base:.943,capacity:2,color:'#fe9b88',
    left:[8,8,560,1008],front:[584,8,560,1008],right:[1160,8,560,1008],
    back:[8,1032,560,1008],top:[584,1032,560,560],bottom:[1160,1032,560,560]},
  {id:'rift-drums',name:'Rift Echo Drums',keywords:'Jireh percussion four pads',
    source:'studies__jireh-rift-echo-drums',price:26,w:540,h:540,d:240,ox:1024,oy:1024,
    u:-1.222,width:.559,base:.282,capacity:3,color:'#cbf848',
    left:[8,8,364,818],front:[388,8,818,818],right:[1222,8,364,818],
    back:[8,842,818,818],top:[842,842,818,364],bottom:[8,1676,818,364]},
  {id:'taffy-pod',name:'Pixel Pod',keywords:'Taffy Circuit candy tap beads tempo',
    source:'retail__taffy-circuit-pixel-pod',price:18,w:340,h:206,d:80,ox:1024,oy:0,
    u:.196,width:.369,base:.437,capacity:6,color:'#66efee',
    left:[8,8,277,715],front:[301,8,1179,715],right:[1496,8,277,715],
    back:[8,739,1179,715],top:[8,1470,1179,277],bottom:[8,1763,1179,277]}
]
for(const p of packs){
  p.copies=Array.from({length:p.capacity},(_,i)=>[
    p.u,p.base,.014-(p.d/2+(p.capacity-1-i)*(p.d+15))*.001
  ])
}
export const stamps={
  crown:[12,803,343,184],flower:[377,819,620,178],
  taffy:[1633,389,390,221],rift:[1633,641,389,302]
}
export const stages=[
  {u:-.59,w:1.128,y:.943,title:'CROWN   •   COPY 3'},
  {u:.931,w:1.131,y:.943,title:'PLUCK   •   PLAY ALL'},
  {u:-.475,w:.898,y:.282,title:'RIFT   •   HIT THE LOGO FOR BASS'},
  {u:.946,w:1.09,y:.282,title:'TAP   •   PLAY   •   TEMPO'}
]
export const colors=['Ruby','Aqua','Amber','Violet','Jade']
export const ribbons=['Lilac','Coral','Gold']
export const beads=['Pink','Yellow','Mint','Purple']
const panel=(kind,label,u,h,w,height,key=0)=>({kind,label,u,h,w,height,key})
export const controls=[
  panel('challenge','Start Crown Chimes · Copy three',-.59,1.012,.969,.137),
  ...colors.map((name,i)=>panel('crown',name+' chime',-.59+(i-2)*.18,1.281,.179,.367,i)),
  ...ribbons.map((name,i)=>panel('flower','Pluck the '+name+' string',.931+(i-1)*.293,1.298,.287,.366,i)),
  panel('band','Play the pocket ensemble',.931,1.01,1.012,.129),
  ...['Left','Center','Right'].map((name,i)=>panel('drum',name+' echo pad',-.475+(i-1)*.259,.68,.251,.281,i)),
  panel('drum','Strike the Rift bass logo',-.475,.405,.805,.223,3),
  ...beads.map((name,i)=>panel('bead','Tap the '+name+' bead',.946+(i-1.5)*.185,.733,.18,.183,i)),
  panel('rhythm','Play the pixel beat',.756,.453,.343,.302),
  panel('tempo','Turn the tempo dial',1.136,.453,.343,.302)
]
export const bank={x:5.3,y:0,z:31.2,yaw:Math.PI,front:.042,reach:2.748,
  slots:[...controls,...packs.map(({id,u,width,base,h})=>({id,u,w:width,h:base+h/2000,height:.541}))]}
const stop={name:'Noise Parade • Pocket ensemble',x:5.618,y:0,z:29.099,yaw:Math.PI,
  pitch:Math.atan2(1.012-1.65,bank.z-29.099-bank.front)}
const view={from:[5.304,1.054,29.53],to:[5.301,.868,31.31]}
export default {stop,view,brief:'Choose Explore store. E plays each note. Copy the three crown lights in turn, tap beads, try the drums and pluck the vase. Press Play All for the ensemble.'}

export function ensembleShelves({box,label}){
  const ink='#121129',paper='#fff7d9',purple='#302150'
  const base=(x,y,v,...p)=>box(bank.x-x,y,bank.z-v,...p)
  for(const [i,p] of packs.entries()){
    const {base:y,width:w,color,u,price}=p
    const stage=stages[i],s=stage.y>.9?.93:.27,h=s-.045
    const title=['CROWN\nCHIMES','WILDFLOWER\nFREQUENCY','RIFT ECHO DRUMS','PIXEL POD'][i]
    for(const [x,W,text,c] of [[u,w,title+'  $'+price,paper],[stage.u,stage.w,stage.title,color]]){
      base(x,h,.048,W,.08,.014,ink)
      base(x,h+.038,.057,W,.008,.006,color)
      label(text,bank.x-x,h,bank.z-.06,Math.PI,W-.009,.067,ink,c)
    }
    base(u,y-.006,-.386,w,.012,.81,purple)
    if(y-s>.05)base(u,s+(y-s-.012)*.5,-.396,w,y-s-.012,.76,purple)
    const x=stage.u
    base(x,s+.287,-.334,stage.w,.571,.043,ink)
    for(const k of [-1,1]){
      const side=x+k*(stage.w/2-.007)
      base(side,s+.286,-.152,.013,.566,.354,purple)
      base(side,s+.286,.029,.008,.545,.012,color)
    }
    base(x,stage.y-.006,-.149,stage.w,.012,.365,purple)
  }
}
