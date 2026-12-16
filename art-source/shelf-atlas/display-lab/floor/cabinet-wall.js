// Atlas 044's gothic doll windows, the little rooms of 093 and the
// gold proscenium of 009. The two open doors frame Mab's own toy stage.
const ink='#150f27',berry='#351139',plum='#65195f',velvet='#902862',rose='#f36391'
const violet='#7540bc',lilac='#ca9cff',enamel='#fff3dc',gold='#efb555',brass='#995328'
const fir='#123140',teal='#137575',lime='#cafa47',mint='#75ffc5'
const {PI,sin,cos}=Math
const dolls=[
  ['yolk','dribble','cinder_maud','sniffle','lank','murmur','calla_stare'],
  ['granny_tatter','dame_pitch','mab_milktooth','countess_carbuncle','matron_clutch','madam_lining']
]
const grins=[
  ['frill_gulper','maw_maiden','ribcage_brute'],
  ['seam_stalker','flesh_cabinet','apron_ghoul']
]

function build({box,put,ball,logo,figure,label,art}){
  const round=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const inset=(x,y,z,w,h,c)=>put('rod',x,y,z,w,.043,h,c,PI/2)
  const jewel=(x,y,z,w,h,c)=>put('gem',x,y,z,w,h,.078,c)
  const names={seam_stalker:'Hushlurk',apron_ghoul:'Tallowgob',flesh_cabinet:'Dreadhinge',
    frill_gulper:'Mirebelly',maw_maiden:'Madame Devoura',ribcage_brute:'Gorehusk'}
  const name=id=>(names[id]??id.replaceAll('_',' ')).toUpperCase()
  const mab=-1.168

  // A stepped pair of shelves. Broad monsters take three windows per
  // shelf. The slimmer dolls get a run of seven, then six larger boxes.
  const facing={seam_stalker:-.792,apron_ghoul:-.873,flesh_cabinet:-.318,
    frill_gulper:-.756,ribcage_brute:-.649,maw_maiden:-.296,calla_stare:-.68,
    murmur:-.39,lank:-.462,cinder_maud:-.152,dame_pitch:.463,granny_tatter:.171}
  box(-.184,.907,.118,5.756,1.814,.174,ink)
  function shelf(y,h,z){
    box(-.184,y-h/2,z/2,5.756,h,z,berry)
    box(-.184,y-.025,z+.01,5.751,.037,.02,gold)
    box(-.184,y-h+.023,z+.01,5.749,.023,.019,violet)
  }
  shelf(.177,.177,1.48)
  shelf(.957,.091,1.448)
  shelf(1.827,.113,1.488)
  for(const x of [-3.011,.466,2.638]){
    box(x,.935,.685,.083,1.615,1.134,ink)
    round(x,.935,1.354,.111,1.646,.111,brass)
    for(const y of [.21,.841,.978,1.672])round(x,y,1.354,.132,.062,.132,gold)
  }
  function stock(ids,left,right,row,split){
    const pitch=(right-left)/ids.length,w=pitch-.019
    const y=row ? .959 : .179,h=row ? .735 : .667
    ids.forEach((id,i)=>{
      const x=left+(i+.5)*pitch,z=(row?1.344:1.381)+.074*cos(i*2.324+row*2)
      const trim=split?lime:i%2?lilac:rose, paper=split?fir:i%2?berry:plum
      const inside=split?teal:[violet,velvet,plum][(i+row)%3]
      box(x,y+h/2,z-.585,w,h,.048,inside)
      for(const s of [-1,1]){
        const edge=x+s*(w/2-.013)
        box(edge,y+h/2,z-.412,.026,h,.369,paper)
        box(edge,y+h/2,z-.223,.019,h-.042,.018,trim)
      }
      box(x,y+.042,z-.297,w,.084,.61,paper)
      box(x,y+h-.036,z-.297,w,.072,.61,paper)
      box(x,y+h-.041,z+.01,w-.029,.094,.022,ink)
      logo(split?'grins':'cabinet',x,y+h-.04,z+.026,w*.8,.126)
      const base=.123+.035*((i+row)%2)
      round(x,y+base/2,z-.209,w*.851,base,.509,paper)
      round(x,y+base-.012,z-.209,w*.87,.024,.518,trim)
      label(name(id),x,y+.055,z+.059,0,w-.039,.088,paper,enamel)
      const size=Math.min(w-.061,h-base-.102)
      figure(id,x,y+base,z-.193,size,facing[id]??-.158*x)
    })
  }
  for(const row of [0,1]){
    stock(dolls[row],-2.955,.409,row,false)
    stock(grins[row],.533,2.566,row,true)
  }

  // A velvet alcove with a scalloped crown. Thirteen porcelain lamps
  // pick out the edge of the arch like Mab's little milk teeth.
  box(mab,3.091,.123,3.682,2.569,.185,berry)
  box(mab,2.72,.252,2.36,1.86,.091,plum)
  for(let i=-5;i<=5;i++){
    const a=i*.239
    box(mab+.714*sin(a),2.596+.714*cos(a),.318,.157,1.084,.033,i%2?velvet:violet,0,0,-a)
  }
  inset(mab,3.105,.365,1.722,1.692,lilac)
  inset(mab,3.082,.394,1.61,1.608,berry)
  for(let j=-6;j<=6;j++){
    const a=j*.245,x=mab+1.082*sin(a),y=2.779+1.034*cos(a)
    box(x,y,.413,.296,.223,.173,brass,0,0,-a)
    box(x,y,.509,.27,.127,.06,gold,0,0,-a)
    put('bead',x,y,.586,.183,.222,.181,lilac,0,0,-a)
    ball(x,y,.657,.112,enamel)
  }
  // Both shutters turn on brass pins. Pane bars, knobs and even the
  // lamplight behind the windows follow the same hinge as the wood.
  function shutter(s){
    const a=-s*(s<0 ? .896 : 1.038),c=cos(a),t=sin(a)
    const hinge=mab+s*1.063
    function pane(u,y,v,w,h,d,tint){
      box(hinge+s*u*c+v*t,y,.463-s*u*t+v*c,w,h,d,tint,0,a)
    }
    pane(.555,2.805,0,1.11,1.946,.103,ink)
    pane(.555,2.8,.059,1.041,1.856,.039,gold)
    pane(.555,2.8,.086,.974,1.79,.04,plum)
    pane(.555,2.464,.117,.732,.759,.043,berry)
    // Two framed catalogue cards turn with the lower shutter panels.
    const w=s<0?.412:.468
    pane(.449,2.45,.149,w+.051,.606,.036,gold)
    art(s<0?'044-13':'044-12',hinge+s*.449*c+.18*t,2.45,.463-s*.449*t+.18*c,a,w,.558)
    pane(.555,3.219,.115,.763,.706,.038,ink)
    for(const k of [-1,1]){
      pane(.555+k*.407,2.854,.159,.058,1.609,.114,berry)
      pane(.555+k*.407,2.854,.222,.021,1.614,.027,gold)
    }
    for(const k of [-1,1])for(const f of [-1,1]){
      const bright=s===k||f>0
      pane(.556+k*.18,3.219+f*.162,.138,.32,.282,.025,bright?enamel:violet)
      if(bright)pane(.556+k*.18,3.186+f*.162,.156,.321,.218,.022,s>0?mint:gold)
    }
    for(const h of [2.061,2.849,3.602]){
      pane(.555,h,.183,.914,.077,.153,brass)
      pane(.555,h+.016,.261,.943,.034,.036,gold)
    }
    for(const k of [-1,1]){
      const u=.555+k*.405
      ball(hinge+s*u*c+.231*t,3.704,.463-s*u*t+.231*c,.078,lilac)
    }
    for(const h of [2.175,3.491])round(hinge,h,.463,.135,.253,.135,gold)
    round(hinge,2.766,.463,.08,1.824,.08,brass)
    const knob=v=>[hinge+s*.853*c+v*t,2.553,.463-s*.853*t+v*c]
    put('rod',...knob(.165),.217,.083,.217,brass,PI/2,a)
    put('bead',...knob(.247),.143,.143,.143,gold)
    ball(...knob(.311),.054,enamel)
  }
  shutter(-1)
  shutter(1)
  round(mab,1.877,.921,1.822,.1,1.095,brass)
  round(mab,1.944,.921,1.759,.041,1.062,gold)
  round(mab,1.978,.921,1.668,.033,.952,velvet)
  figure('mab_milktooth',mab,1.995,.986,1.889,.072)
  box(mab,1.887,1.461,1.597,.17,.051,gold)
  label('MAB  MILKTOOTH',mab,1.888,1.494,0,1.535,.135,berry,enamel)
  for(const s of [-1,1])jewel(mab+s*.803,1.884,1.476,.162,.193,lilac)

  // The gold zipper pull and lavender horns repeat the tiny mascot on
  // the sign. The eyes are in the shadows above the two open windows.
  const middle=1.749
  box(middle,2.986,.103,2.431,2.379,.155,ink)
  for(const s of [-1,1]){
    const x=middle+s*.616
    box(x,2.975,.229,1.179,2.264,.084,fir,0,0,.046)
    box(x,2.597,.284,1.017,1.476,.057,teal,0,0,.046)
    box(x+s*.52,2.91,.373,.079,2.159,.193,brass,0,0,.046)
    box(x+s*.52,2.91,.475,.028,2.154,.036,gold,0,0,.046)
    for(const side of [-1,1]){
      put('bulb',x+.127*side,3.477,.343,.18,.077,.048,lime,0,0,side*.403)
      ball(x+.109*side,3.495,.376,.039,enamel)
    }
  }
  const imp=1.704
  put('bead',imp,3.109,.536,.543,.773,.405,ink)
  for(const s of [-1,1]){
    put('spire',imp+.181*s,3.425,.559,.151,.26,.162,lilac,0,0,-s*.438)
    for(let i=0;i<7;i++){
      const t=i-3
      box(imp+.046*s,3.146+t*.079+.019*s,.747-.006*t*t,.099,.047,.041,enamel)
    }
  }
  box(imp,2.849,.709,.158,.116,.123,rose)
  inset(imp,2.752,.79,.152,.204,gold)
  inset(imp,2.741,.817,.07,.105,ink)
  for(const [id,x,y,z,size,turn] of [
    ['seam_stalker',1.001,1.987,.923,1.095,facing.seam_stalker],
    ['apron_ghoul',2.328,1.919,.921,1.174,facing.apron_ghoul]
  ]){
    round(x,(1.827+y)/2,.902,1.079,y-1.827,1.107,fir)
    round(x,y-.019,.91,1.08,.037,1.128,lime)
    figure(id,x,y,z,size,turn)
    label(name(id),x-.118,1.775,1.514,0,.934,.109,ink,mint)
  }

  // Offset pediments keep the key below the main crest clear of the
  // arch. Gold pins at either end hold the crooked marquees in place.
  function crest(id,x,y,w,h,angle,bg,light){
    box(x,y,.556,w,h,.271,brass,0,0,angle)
    box(x,y,.707,w-.047,h-.052,.063,gold,0,0,angle)
    box(x,y,.751,w-.089,h-.099,.055,bg,0,0,angle)
    for(const s of [-1,1]){
      const u=s*(w/2-.118)
      ball(x+u*cos(angle),y+u*sin(angle),.807,.093,light)
    }
    logo(id,x,y,.884,w-.158,h+.194)
  }
  crest('cabinet',mab-.058,4.214,3.565,.877,.042,berry,lilac)
  crest('grins',middle+.051,4.01,2.337,.702,-.079,ink,lime)
}

export const cabinetWall={name:'Cabinet 13 • Split Grins',key:'cabinet',ref:44,dept:20,level:1,x:-25.6,z:45.98,width:6.18,depth:1.52,build}
