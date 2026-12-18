// The shared shelf under Pit Lane. Each lane starts with the take-home
// pack, then opens onto a wider section for a working model.
export const deck=.264
export const kits=[
  {id:'loop-hauler',name:'Loop Hauler',price:26,keywords:'TO/GT Bolt Crew transporter silver cube',
    u:-1.75,width:.514,capacity:3,w:480,h:360,d:240,front:1.469,gap:7,
    pad:-1.061,span:.842,label:'Roll the cargo up',action:'LOAD',color:'#ffb529'},
  {id:'dirt-angel-14',name:'Dirt Angel #14',price:16,keywords:'Dirt Angel number 14 pull-back trail racer',
    u:-.443,width:.342,capacity:6,w:300,h:280,d:30,front:1.456,gap:51,
    pad:.181,span:.875,label:'Launch number 14',action:'LAUNCH',color:'#ff66ac'},
  {id:'loopwood-cycle',name:'Loopwood Cycle',price:24,keywords:'Ponderosa Loopwood Bike Works trail cycle',
    u:.928,width:.575,capacity:3,front:1.449,gap:60,d:146,
    pad:1.62,span:.775,label:'Pedal the trail bike',action:'PEDAL',color:'#c8ee72'}
]
export const controls=kits.map(({label,pad,span})=>({label,u:pad,w:span,h:.486,height:.579}))
const stock=kits.map(({id,u,width})=>({id,u,w:width,h:.447,height:.609}))
export const bank={x:29.98,y:0,z:4.07,yaw:-Math.PI/2,front:1.478,reach:2.76,slots:[...controls,...stock]}
const distance=3.29
const stop={name:'Motor Pool • Trail deck',x:bank.x-distance,y:0,z:bank.z+controls[1].u,
  yaw:bank.yaw,pitch:Math.atan2(controls[1].h-1.65,distance-bank.front)}
const view={from:[26.735,.855,4.063],to:[28.65,.515,4.07]}
export default {stop,view,
  brief:'Choose Explore store. Try the ramp, pull-back racer or pedals with E. Each price tag marks a separate toy to take home. Q visits Star Post.'}

export function deckRail({box,label}){
  const ink='#121935',blue='#214595',steel='#91b3ce',paper='#fff5d6'
  box(0,.235,.998,4.032,.031,.99,blue)
  box(0,.52,.658,4.023,.554,.065,ink)
  for(const {id,color,u,width,name,price,action,pad,span} of kits){
    const ticket=id==='dirt-angel-14'?'DIRT ANGEL':name.toUpperCase()
    box(u,.229,1.509,width-.021,.028,.004,ink)
    for(const [x,w,caption,tint] of [
      [u,width,ticket+'  $'+price,paper],[pad,span,action,color]
    ]){
      box(x,.257,1.094,w,.014,.799,ink)
      box(x,.229,1.495,w,.037,.026,color)
      box(x,.151,1.493,w,.098,.032,ink)
      label(caption,x,.151,1.514,0,caption===action?.41:w-.014,.08,ink,tint)
      box(x,.793,1.269,w,.018,.368,ink)
      box(x,.781,1.388,w*.839,.007,.046,color)
    }
    for(const k of [-1,1]){
      box(u+k*(width*.5-.012),.514,.731,.012,.504,.052,blue)
      box(u+k*(width*.5-.012),.746,.761,.012,.038,.017,color)
      for(let j=0;j<3;j++)
        box(pad+k*(.275+j*.035),.153,1.511,.017,.052,.008,color,0,0,.41)
    }
    if(id==='loop-hauler')continue
    // A single peg passes through all six cards. The bikes next door
    // travel loose on individual stands beneath their department sign.
    if(id==='dirt-angel-14'){
      box(u,.656,1.086,.331,.017,.702,steel)
      box(u,.639,.741,.071,.27,.023,steel)
    }else{
      box(u,.65,1.34,.388,.254,.02,steel)
      for(const k of [-1,1])box(u+k*.116,.706,1.001,.039,.039,.674,blue)
    }
  }
}
