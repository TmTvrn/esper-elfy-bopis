import {BoxGeometry,Group,Mesh,MeshPhongMaterial} from 'three'
import {amber,bead,box,chime,cream,disc,hoop,midnight,mould,panel,rounded,step,wire} from './fieldclub-moulds.js'
import {board,directions,eye,route,slide,start} from './inkmaze-route.js'

const {PI,cos,sin}=Math,black=0x090c1a,pink=0xff2281,cyan=0x26f3f4,plum=0x50214b
const u=cell=>(cell%9-4)*117,v=cell=>(3-Math.floor(cell/9))*107
function circuit(g){
  rounded(g,black,0,0,0,1146,825,88,23)
  rounded(g,plum,0,0,48,1117,796,29,12)
  rounded(g,midnight,0,0,65,1092,768,14,6)
  for(const s of [-1,1]){
    box(g,cyan,0,376*s,76,1067,7,6)
    box(g,cyan,532*s,0,76,7,757,6)
    for(const k of [-1,1]){
      disc(g,amber,545*s,385*k,85,13,9)
      disc(g,black,545*s,385*k,91,7,6)
    }
  }
  for(let j=0;j<board.length;j++)for(let i=0;i<board[j].length;i++){
    const n=j*9+i,x=u(n),y=v(n)
    if(board[j][i]==='#'){
      rounded(g,plum,x,y,93,115,104,39,11)
      rounded(g,pink,x,y,114,102,93,9,4)
      rounded(g,midnight,x,y,121,87,77,8,3)
      wire(g,cyan,4,[[x-31,y-24,128],[x-12,y-24,128],[x+15,y+21,128],[x+31,y+21,128]])
      disc(g,cream,x-30,y-24,129,7,6)
    }else{
      disc(g,0x245478,x,y,76,11,5)
      for(const [dx,dy] of [[0,1],[1,0]])if(board[j+dy]?.[i+dx]==='.')
        box(g,0x225073,x+dx*58.5,y-dy*53.5,78,dx?111:5,dy?102:5,3)
    }
  }
  for(const s of [-1,1])wire(g,cream,6,[[-49,0,85],[-20,31*s,85],[17,34*s,85],[49,0,85]])
  disc(g,cyan,0,0,84,26,7)
  disc(g,black,0,0,88,19,7)
}
function arrow(g,x,i){
  const [dx,dy]=directions[i],r=new Group()
  r.position.set(x,0,-14)
  r.rotation.z=Math.atan2(-dy,dx)
  g.add(r)
  panel(r,pink,[[-33,-7],[1,-7],[1,-20],[34,0],[1,20],[1,7],[-33,7]],0,5)
}
export function maze(root,plate,preview){
  const base=new Group()
  root.add(base)
  mould(base,'Think Drip • sealed circuit',circuit)
  const cover=new Mesh(new BoxGeometry(1093,761,6),new MeshPhongMaterial({
    color:0x7fffee,transparent:true,opacity:.074,specular:0xb4eeff,shininess:27,depthWrite:false}))
  cover.position.z=151
  base.add(cover)
  const ink=mould(base,'Think Drip • ink bead',g=>{
    bead(g,pink,0,0,0,42)
    bead(g,black,0,0,13,38,37,33)
    bead(g,cyan,-9,6,38,16,16,11)
    bead(g,cream,-17,16,45,8)
  })
  const blink=mould(base,'Think Drip • lit eye',g=>{
    hoop(g,cyan,0,0,107,44,7)
    for(let j=0;j<8;j++)box(g,pink,51*sin(j*PI/4),51*cos(j*PI/4),108,7,18,7).rotation.z=-j*PI/4
  })
  // The paper sleeve slides into the counter behind the stock. A separate
  // flap rotates up to expose the six moves printed on its underside.
  const sleeve=mould(root,'Think Drip • paper sleeve',g=>{
    rounded(g,cream,0,0,0,1172,840,31,13)
    rounded(g,black,-443,349,30,99,194,21,8)
  })
  plate(sleeve,'sleeve',1141,809,0,0,17)
  const flap=mould(root,'Think Drip • solution flap',g=>{
    rounded(g,black,0,-67,0,1137,132,19,9)
    box(g,cyan,0,-67,-11,1122,124,6)
    box(g,midnight,0,-67,-16,1111,111,6)
    for(const [i,direction] of route(start).entries()){
      const row=new Group()
      row.position.set(-222+i*91,-67,-39)
      row.rotation.x=PI
      g.add(row)
      arrow(row,0,direction)
    }
  })
  plate(flap,'title',413,112,0,-67,11)
  // On the rear face the unmarked circuit invites a second try.
  plate(root,'solution',1017,677,0,-10,-519,PI)
  plate(root,'title',455,129,0,394,-522,PI)
  flap.position.set(0,457,208)
  let cell=preview?eye:start,open=preview
  const label=()=>!open?'Slide off the sleeve':cell===eye?'Reset the ink maze':'Guide the next tilt'
  function seat(from,to,direction,t){
    const f=step(.057,.583,t),slope=sin(PI*step(0,.729,t))
    const [dx,dy]=directions[direction]
    base.rotation.set(.12*dy*slope,-.091*dx*slope,-.078*dx*slope)
    ink.position.set(u(from)+(u(to)-u(from))*f,v(from)+(v(to)-v(from))*f,107)
    blink.visible=to===eye&&f===1
  }
  function slidePaper(f){
    sleeve.position.set(0,-1001*f,187)
    flap.rotation.x=PI*f
  }
  slidePaper(+open)
  seat(cell,cell,0,1)
  function play(direction){
    // An arrow is a real first move, even when the guide arrives before
    // the sleeve has opened. Run the two motions in order.
    if(!open&&direction!=null){
      const paper=play(),turn=play(direction),at=paper.duration
      const delayed=turn.notes.map(([hz,time,...voice])=>[hz,time+at,...voice])
      return {duration:at+turn.duration,notes:[...paper.notes,...delayed],pose(t){
        paper.pose(t)
        if(t>=at)turn.pose(t-at)
      }}
    }
    if(!open||cell===eye){
      open=!open
      cell=start
      blink.visible=false
      return {duration:1.073,notes:chime(open?[293,392,523]:[392,293]),pose(t){
        const f=step(.011,.854,t)
        slidePaper(open?f:1-f)
        if(open||f>.915)seat(start,start,0,1)
      }}
    }
    const old=cell,d=direction??route(cell)[0]
    cell=slide(cell,d)
    const win=cell===eye
    return {duration:.739,notes:chime(win?[392,523,659,784,1046]:cell===old?[147]:[392,523],.121),
      pose(t){seat(old,cell,d,t)}}
  }
  return {label,play}
}
