// The original studies cut different products, posters and price strips
// from the same collector sheet. Keep those distinctions on the live stage.
const acts={
  '01-1':'014-05','01-2':'014-05', // green hatchling
  '02-1':'014-02','02-2':'014-02','02-3':'014-02',
  '02-7':'014-03','02-8':'014-07', // egg guide and plush assortment
  '03-1':'014-08','03-2':'014-08',
  '08-1':'014-03','16-1':'014-04',
  '17-1':'014-06','20-1':'014-04',
  '25-1':'014-03','25-2':'014-01','25-3':'014-07',
  '26-1':'014-01','26-2':'014-05','26-3':'014-06','26-4':'014-03','26-5':'014-04',
}
const bands={
  '014-01':['ORCHARD','#b4364b'],'014-02':['DUSK','#462173'],
  '014-03':['NEST','#a94c24'],'014-04':['VIOLET','#65449c'],
  '014-05':['LIME','#106857'],'014-06':['CORAL','#c13b28'],
  '014-08':['TEAL','#08607a'],
}
const words={
  'Teddy Ruxpin':'Dusk Dragon','Hatchimals':'Violet egg','Furby':'Lime hatchling',
  'Tickle Me Elmo':'Coral hatchling','Super Softies 19 in.':'Orchard & nest',
  'Huggy Bear':'Teal wings',
}
function playbill(p){
  for(const [old,name] of Object.entries(words)){
    if(p.text.includes(old))return {...p,text:p.text.replace(old,name)}
  }
  return p
}

// A tall souvenir carton with a fitted illustration. The picture, title
// and gold foot share one fixed front plane inside the old box volume.
function carton(p,id,fit){
  const [text,color]=bands[id],gold='#ffbd4a',cream='#ffefd2'
  const print=fit({...p,w:p.w*.924,h:p.h*.695},id)
  const gap=p.h-print.h,y=p.y+gap*.373
  const front=d=>({x:p.x+(p.d/2-d)*Math.sin(p.ry),z:p.z+(p.d/2-d)*Math.cos(p.ry),ry:p.ry,rx:0,rz:0})
  const box=(d,w,y,h,depth,tint)=>({kind:'box',...front(d),w,y,h,d:depth,color:tint})
  const h=Math.min(gap*.472,p.w*.278)
  return [
    box(p.d/2+.006,p.w,p.y,p.h,p.d-.012,color),
    box(.009,p.w*.96,y-.005,print.h+.01,.006,cream),
    {...print,...front(.004),d:.008,y,mounted:true,side:color},
    box(.008,p.w,p.y+.108*gap,.105*gap,.008,gold),
    {kind:'label',...front(.006),text,w:p.w*.91,y:y+print.h+(gap*.627-h)/2,h,bg:color,fg:cream,bold:true}
  ]
}
export function plushStage(prims,fit){
  return prims.flatMap(p=>{
    if(p.kind==='label')return playbill(p)
    // The two star cartons originally overlapped front to back. Give each
    // an equal share of the twin pedestals, inside the teal and violet acts.
    if(p.kind==='shadow'&&p.x===0&&p.w===.5&&p.z===.75)return {...p,z:.72,w:.86}
    if(!p.img?.startsWith('09-plush/'))return p
    const id=acts[p.img.slice(9,-5)]
    if(!id)return p
    if(id==='014-02'&&p.kind==='pack'&&p.z>0)
      return carton({...p,x:Math.sign(p.x)*.21,z:.72},id,fit)
    if(p.kind==='pack'&&!p.rx&&bands[id])return carton(p,id,fit)
    const face=fit(p,id)
    // The free-standing playbills stay on the ends of their poles.
    return p.kind==='card'&&!p.bill?{...face,y:p.y+(p.h-face.h)/2}:face
  })
}

// A strip of tall sleeves, four square prize badges, a collector case
// and a wordmark live at different offsets on the same catalogue page.
function prize(crop){
  const [x,y]=crop
  switch(x){
    case 25:return '020-11'
    case 150:return '020-12'
    case 258:return '020-13'
    case 425:return y===1065?'020-06':'020-08'
    case 565:return y===1065?'020-07':'020-09'
    case 1218:return '020-21'
    case 1245:return '020-05'
  }
}
const counter={
  '05-1':'020-06','06-1':'020-09','18-1':'020-10','19-1':'020-08',
  '21-1':'020-07','27-1':'020-04','28-1':'020-14','30-2':'020-11',
  '31-1':'020-06','35-1':'020-12',
}
const tickets={
  'BAGGED MINI BEARS 5.00':'BAGGED GLOOPS 5.00','MINI PLUSH 3.99':'SQUISH SETS 3.99',
  'NEW SQUAD 7.99':'GLOOP CREW 7.99','TAGGIES 6.99':'BLOB TAGS 6.99',
  'REGISTER 2':'PRIZE DIAL','CHECKOUT - PAY HERE':'CAPSULE EXCHANGE',
}
export function prizeCounter(prims,fit){
  return prims.map(p=>{
    if(tickets[p.text])return {...p,text:tickets[p.text]}
    if(!p.img?.startsWith('09-plush/'))return p
    const key=p.img.slice(9,-5)
    // Keep the actual coin dispensers and their two price notices.
    const id=key==='30-1'?prize(p.crop):counter[key]
    return id?fit(p,id):p
  })
}
