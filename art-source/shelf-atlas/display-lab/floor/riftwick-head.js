// A flake of dark blue slate folded over itself above the left temple.
// The front is cut like a shield. A little hatch opens on the back.
import {Color,Group,Quaternion,Vector3} from 'three'
import {at,point as P,Forge,prism,PI,TAU} from './riftwick-forge.js'

const mint=0x71ffe2,teal=0x174359,ink=0x211c37,night=0x111931
const copper=0xc35427,gold=0xffc35c
const slate=[0x233354,0x183249,0x153e55,0x273557,0x212041,0x321947,0x17263e,0x172036]
const underside=[0x351948,0x231936,0x281b43,0x122336,0x144555,0x27415b]
const crest=[0x414064,0x146077,0x34486a,0x315875,0x182c4c,0x213959,0x314d71,0x33566e]

function shield(f){
  // Seen from the front the lower edge first breaks into a narrow chin,
  // then splits the light at the right temple.
  const outline=[
    [63,191],[64,232],[98,266],[113,309],[153,337],[208,353],[234,375],
    [316,378],[390,352],[422,329],[485,296],[495,263],[519,224],[512,184],
    [463,157],[384,136],[337,140],[241,132],[187,111],[122,102],[83,133]
  ]
  function contour(sx,sy,z,depth,dx=0,dy=0){
    return outline.map(([x,y])=>P(294+(x-294)*sx+dx,241+(y-241)*sy+dy,
      z-Math.pow((x-294)/233,2)*depth))
  }
  const edge=contour(.835,.825,136,40,4),belt=contour(1,1,61,46)
  const temple=contour(1.015,1.008,-29,15),lower=contour(.92,.92,-87,-16,6)
  const rear=contour(.70,.69,-131,-17,17)
  f.cap(P(300,252,160),edge,[0x172639,0x16263d,0x192944,0x1a3444,0x183445,0x143243,0x1c384d])
  f.join(edge,belt,slate)
  f.join(belt,temple,underside)
  f.join(temple,lower,slate)
  f.join(lower,rear,crest)
  f.cap(P(308,248,-143),rear,slate,true)

  // Doubled lip over the eyes. The thin top edge runs through a notch
  // in the crest. The lip projects beyond the right side of the shell.
  const ledge=[
    [40,204,108],[66,140,120],[126,99,126],[190,130,142],[242,118,118],
    [306,111,146],[350,92,135],[407,110,118],[475,131,121],
    [541,170,116],[571,218,76]
  ]
  const rows=[
    [[0,0],[8,44],[14,72],[1,28],[24,48],[15,39],[7,55],[3,42],[-7,41],[-7,26],[0,0]],
    [[0,0],[0,23],[9,44],[-8,9],[0,16],[0,17],[0,10],[0,16],[0,13],[0,12],[0,0]]
  ]
  function row(i,z){
    return ledge.map(([x,y,d],j)=>P(x+rows[i][j][0],y+rows[i][j][1],d+z))
  }
  const lip=row(0,17),ridge=row(1,-34),top=ledge.map(([x,y])=>P(x,y,-14))
  const back=ledge.map(([x,y])=>P(297+(x-297)*.909,y+19,-91))
  const under=lip.map((p,i)=>p.clone().add(new Vector3(0,i===0||i===10?-5:-18,-23)))
  const low=back.map((p,i)=>p.clone().add(new Vector3(0,i===0||i===10?-6:-48,11)))
  const strips=[under,lip,ridge,top,back,low,under]
  for(let k=0;k<strips.length-1;k++){
    const a=strips[k],b=strips[k+1]
    const colors=[underside,crest,slate,crest,slate,underside][k]
    for(let j=0;j<ledge.length-1;j++){
      f.triangle(a[j],a[j+1],b[j+1],colors[j%colors.length])
      f.triangle(a[j],b[j+1],b[j],colors[(j+2)%colors.length])
    }
  }
  f.cap(P(57,205,20),strips.slice(0,-1).map(r=>r[0]),slate,true)
  f.cap(P(556,216,16),strips.slice(0,-1).map(r=>r.at(-1)),slate)

  // Six sided loft over the turned-up corner. Its last face bends back
  // toward the plate, exposing a strip of violet rock under the blue.
  const fan=[
    [43,201,41,30,55,-2.35],[58,150,49,55,79,-1.33],
    [85,110,58,51,93,-.87],[113,81,57,44,81,-.76],
    [140,55,56,28,50,-.87],[159,38,59,16,24,-.64],
    [178,23,65,3,5,-.56]
  ].map(([x,y,z,r,d,a])=>Array.from({length:7},(_,j)=>{
    const k=TAU*j/7+.32
    return P(x-r*Math.sin(a)*Math.cos(k),y+r*Math.cos(a)*Math.cos(k),z+d*Math.sin(k))
  }))
  for(let i=1;i<fan.length;i++)f.join(fan[i-1],fan[i],
    [0x347a96,0x1a567c,0x352058,0x722aa2,0x582288,0x2d2056,0x286586])
  f.cap(P(47,214,43),fan[0],underside)
  f.cap(P(180,20,63),fan.at(-1),0xce68fb,true)
  for(const [a,b,r] of [
    [[414,152,6],[399,102,42],14],[[432,150,4],[445,55,30],23],[[448,154,8],[488,97,48],16]
  ])prism(f,P(...a),P(...b),r)
}

function backPlate(f){
  // Winding socket, relief cut into the back. Readable upside down too.
  const c=P(314,247,-142)
  const q=(x,y,z)=>c.clone().add(new Vector3(x,y,z))
  const ring=(radius,z,t=0,n=12)=>Array.from({length:n},(_,i)=>{
    const a=-TAU*i/n+t
    return q(radius*Math.cos(a),radius*Math.sin(a),z)
  })
  let prev=ring(81,22)
  for(const [r,z,color] of [[82,0,0x202035],[77,-4,copper],[74,-4,gold],[71,-1,0x843144],[67,0,ink],[63,-1,teal]]){
    const now=ring(r,z)
    f.join(now,prev,color)
    prev=now
  }
  f.cap(q(0,0,-3),prev,[0x372550,0x392858,0x272048])
  const star=(r,z)=>Array.from({length:8},(_,i)=>{
    const a=-TAU*i/8,k=i%2?.43:1
    return q(Math.cos(a)*k*r,Math.sin(a)*k*r,z)
  })
  f.join(star(52,-7),star(52,0),copper)
  f.join(star(43,-7),star(52,-7),gold)
  f.join(star(43,-2),star(43,-7),0x773744)
  f.cap(q(0,0,-4),star(43,-2),[0x08868a,0x00bcaa])
  for(let i=0;i<4;i++){
    const a=PI/4+PI*i/2,x=41*Math.cos(a),y=41*Math.sin(a)
    f.pearl(gold,q(x,y,-6),5,5,3)
  }
}

const Z=new Vector3(0,0,1),Y=new Vector3(0,1,0)
const angle=(axis,a)=>new Quaternion().setFromAxisAngle(axis,a)
const rounded=t=>Math.sign(t)*Math.pow(Math.abs(t),.605)
function squircle(w,h,s,z,n=24){
  return Array.from({length:n},(_,i)=>{
    const a=TAU*i/n
    return new Vector3(w*s*rounded(Math.cos(a)),h*s*rounded(Math.sin(a)),z)
  })
}

function amberPane(parent,casework,index,x,y,z,w,h,slant){
  // Recessed bronze gaskets are fixed. Closing an eyelid compresses only
  // the amber behind the lip, so a blink leaves four dark sockets.
  const origin=P(x,y,z),tilt=angle(Y,slant).multiply(angle(Z,.086))
  const ring=(s,depth)=>squircle(w,h,s,depth).map(v=>v.applyQuaternion(tilt).add(origin))
  let last=ring(.94,-27)
  for(const [s,t,c] of [
    [1.06,-11,0x341527],[1.05,-5,0x77352a],[1,0,0xe57835],
    [.966,1,0xffb159],[.914,.5,0x9b4126],[.88,-2,0x451a24]
  ]){
    const next=ring(s,t)
    casework.join(next,last,c)
    last=next
  }
  casework.cap(new Vector3(0,0,-3).applyQuaternion(tilt).add(origin),last,0x371223)
  const g=at(parent,origin,'Shutter '+(index+1))
  g.quaternion.copy(tilt)
  const face=new Forge()
  const size=.867
  const rings=[[size,-1],[.825,4],[.76,7],[.59,9],[.25,10.5],[.008,10.8]]
  function shade(p,i){
    const mass=[0xdf4907,0xff7008,0xffae0b,0xffcb08,0xffdb18,0xffeb34][i]
    const v=new Color(mass).lerp(new Color(0xfff036),Math.max(0,-p.y/h)*.8)
    return v.lerp(new Color(0xbd3f00),Math.max(0,p.y/h)*.68)
  }
  last=squircle(w,h,...rings[0])
  for(let j=1;j<rings.length;j++){
    const next=squircle(w,h,...rings[j])
    for(let i=0;i<next.length;i++){
      const k=(i+1)%next.length
      const a=next[i],b=last[i],c=last[k],d=next[k]
      face.triangle(a,b,c,[shade(a,j),shade(b,j-1),shade(c,j-1)])
      face.triangle(a,c,d,[shade(a,j),shade(c,j-1),shade(d,j)])
    }
    last=next
  }
  face.cap(new Vector3(0,0,10.8),last,0xffe927)
  for(const [dx,dy,rx,ry] of [[-.32,.59,.187,.056],[-.55,.505,.04,.046],[.58,-.39,.065,.028]])
    face.pearl(0xffffd0,new Vector3(w*dx,h*dy,9.7),w*rx,h*ry,1.6,angle(Z,.18))
  const lens=face.cast('Amber lens '+(index+1),{spec:0x775000,shine:31,emissive:0x6e2c01})
  g.add(lens)
  const ink=new Forge()
  ink.pearl(0x3c0724,new Vector3(),.315*w,.443*h,5,angle(Z,-.22))
  ink.pearl(0x1e0920,new Vector3(.035*w,.041*h,2.3),.254*w,.366*h,4)
  ink.pearl(0xfff9ae,new Vector3(.115*w,.242*h,6.4),.063*w,.094*h,1.7)
  const pupil=ink.cast('Pupil '+(index+1),{shine:53,spec:0x371528})
  g.add(pupil)
  return ({look,blink,glow,aim})=>{
    g.scale.y=Math.max(.028,1-blink*.972)
    pupil.position.set(w*(.06+look*.386),h*(-.131+aim*.16),11)
    pupil.visible=blink<.83
    lens.material.emissive.setHex(0x6e2c01).lerp(new Color(0xffd342),glow*.79)
  }
}

export function locksmithHead(){
  const head=new Group(),rock=new Forge(),trim=new Forge()
  shield(rock)
  backPlate(rock)
  head.add(rock.cast('Cleft slate and quartz',{spec:0x3c4065,shine:26}))

  const controls=[
    [178,262,147,33,31,-.205],[267,248,162,52,45,-.08],
    [371,239,157,46,46,.15],[450,242,141,30,32,.315]
  ].map((args,i)=>amberPane(head,trim,i,...args))

  // Cast the eyebrow as a shallow arch with a warm lower bevel.
  const lift=[[135,231,141],[195,204,159],[265,183,169],[336,172,171],[390,173,165],[450,191,149]]
  const brow=lift.map(p=>P(...p))
  trim.tube(0x641b1b,brow.map(p=>p.clone().add(new Vector3(0,-3,-6))),9)
  trim.tube(copper,brow,8)
  trim.tube(0xffb675,brow.map(p=>p.clone().add(new Vector3(0,4,6))),1.65,18,5)
  head.add(trim.cast('Beaten copper brow and four bezels',{spec:0xffcea0,shine:57}))

  const grin=new Forge()
  const line=[[217,309],[227,314],[238,310],[263,326],[286,323],[304,330],
    [341,313],[377,303],[398,292],[410,292],[417,286]]
  const w=[.8,1.6,2.3,3.3,3,3.6,2.4,1.7,1.5,1,.7]
  const trace=(color,thickness,offset)=>{
    const row=(sign)=>line.map(([x,y],i)=>P(x,y+sign*thickness*w[i],
      153-((x-296)**2*.0018)-Math.abs(y-292)*.16+offset))
    const top=row(-1),bottom=row(1)
    for(let i=0;i<line.length-1;i++)grin.quad(bottom[i],bottom[i+1],top[i+1],top[i],color)
  }
  trace(0x036563,1.6,0)
  trace(mint,1,1.5)
  trace(0xffffcb,.42,2.8)
  head.add(grin.cast('The fault line',{emissive:0x39af92,shine:11}))
  return {head,poseEyes:options=>controls.forEach((control,i)=>control({...options,glow:options.panes[i]||0}))}
}
