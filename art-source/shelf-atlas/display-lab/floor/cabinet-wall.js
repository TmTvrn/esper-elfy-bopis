import { nameplate as name } from './nameplate.js'

// Atlas 044's gothic doll windows, the little rooms of 093 and the
// gold proscenium of 009. The two open doors frame the Countess and her crown.
const ink='#150f27',berry='#351139',plum='#65195f',velvet='#902862',rose='#f36391'
const violet='#7540bc',lilac='#ca9cff',enamel='#fff3dc',gold='#efb555',brass='#995328'
const recess='#0f1d3a',plinth='#101e3a'
const fir='#123140',teal='#137575',lime='#cafa47',mint='#75ffc5'
const {PI,sin,cos}=Math
const dolls=[
  ['dribble','cinder_maud','sniffle','lank','murmur','calla_stare'],
  ['granny_tatter','dame_pitch','flesh_cabinet','countess_carbuncle','matron_clutch','madam_lining']
]
const grins=[
  ['frill_gulper','maw_maiden','ribcage_brute'],
  ['seam_stalker','mab_milktooth','apron_ghoul']
]

function build({box,put,ball,logo,figure,label,art}){
  const round=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const inset=(x,y,z,w,h,c)=>put('rod',x,y,z,w,.043,h,c,PI/2)
  const jewel=(x,y,z,w,h,c)=>put('gem',x,y,z,w,h,.078,c)
  const stage=-1.168

  // Each shelf holds six dolls and three wider monster boxes.
  const facing={seam_stalker:-.792,apron_ghoul:-.873,flesh_cabinet:.33,mab_milktooth:.083,
    frill_gulper:-.756,ribcage_brute:-.649,maw_maiden:0,calla_stare:-.68,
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
    // Open the bottom row a little wider vertically for a standing
    // visitor. Keep each doll's original scale and carton depth.
    const low=!row&&!split
    const y=row ? .959 : .179,h=row ? .735 : low ? .681 : .667
    ids.forEach((id,i)=>{
      const x=left+(i+.5)*pitch,z=(row?1.344:1.381)+.074*cos(i*2.324+row*2)
      // These samples are pressed to the selected sculpt once its real
      // geometry is available. Keep the little aisle mark on the upper
      // hanger stop. Pull the lower carton out from under the next lip.
      if(split&&(row||id==='maw_maiden')){
        const base=.123+.035*((i+row)%2)
        if(row)logo('grins',x,y+h-.04,z+.026,.072,.022)
        figure(id,x,y+base,row?z-.193:1.454-.2125,h-base-.102,facing[id])
        return
      }
      const trim=split?lime:i%2?lilac:rose, paper=split?fir:i%2?berry:plum
      const inside=split?recess:[violet,velvet,plum][(i+row)%3]
      box(x,y+h/2,z-.585,w,h,.048,inside)
      for(const s of [-1,1]){
        const edge=x+s*(w/2-.013)
        box(edge,y+h/2,z-.412,.026,h,.369,paper)
        box(edge,y+h/2,z-.223,.019,h-.042,.018,trim)
      }
      const sill=low ? .061 : .084,cap=low ? .058 : .072
      box(x,y+sill/2,z-.297,w,sill,.61,paper)
      box(x,y+h-cap/2,z-.297,w,cap,.61,paper)
      box(x,y+h-(low ? .033 : .041),z+.01,w-.029,low ? .069 : .094,.022,ink)
      logo(split?'grins':'cabinet',x,y+h-(low ? .034 : .04),z+.026,w*(low ? .475 : .8),low ? .074 : .126)
      // End the paper below the colored rim. Coplanar lids flickered
      // most clearly between Matron Clutch's six slippers.
      const step=(i+row)%2
      const base=low ? .09+.022*step : .123+.035*step,paperHeight=base-.024
      round(x,y+paperHeight/2,z-.209,w*.851,paperHeight,.509,paper)
      // Keep the bright trim on the rim, away from the five pale claws.
      round(x,y+base-.012,z-.209,w*.87,.024,.518,trim)
      label(name(id),x,y+(low ? .042 : .055),z+.059,0,w-.039,low ? .072 : .088,paper,enamel)
      const size=low ? .442-.035*step : Math.min(w-.061,h-base-.102)
      // The packed fingers used to sit just 3 mm from the window.
      // Recess both versions and center the tips between the uprights.
      const matron=id==='matron_clutch'
      figure(id,x-(matron ? .004 : 0),y+base,z-(matron ? .215 : .193),size,facing[id]??-.158*x)
    })
  }
  for(const row of [0,1]){
    stock(dolls[row],-2.955,.409,row,false)
    stock(grins[row],.533,2.566,row,true)
  }

  // Thirteen ruby drops echo the Countess’s crown.
  box(stage,3.091,.123,3.682,2.569,.185,berry)
  box(stage,2.72,.252,2.36,1.86,.091,plum)
  for(let i=-5;i<=5;i++){
    const a=i*.239
    box(stage+.714*sin(a),2.596+.714*cos(a),.318,.157,1.084,.033,i%2?velvet:violet,0,0,-a)
  }
  inset(stage,3.105,.365,1.722,1.692,lilac)
  inset(stage,3.082,.394,1.61,1.608,velvet)
  for(let j=-6;j<=6;j++){
    const a=j*.245,x=stage+1.082*sin(a),y=2.779+1.034*cos(a)
    box(x,y,.413,.296,.223,.173,brass,0,0,-a)
    box(x,y,.509,.27,.127,.06,gold,0,0,-a)
    put('bead',x,y,.586,.183,.222,.181,lilac,0,0,-a)
    jewel(x,y,.697,.153,.202,'#e4245f')
    ball(x-.019,y+.031,.722,.04,enamel)
  }
  // Both shutters turn on brass pins. Pane bars, knobs and even the
  // lamplight behind the windows follow the same hinge as the wood.
  function shutter(s){
    const a=-s*(s<0 ? .896 : 1.038),c=cos(a),t=sin(a)
    const hinge=stage+s*1.063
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
  round(stage,1.877,.921,1.822,.1,1.095,brass)
  round(stage,1.944,.921,1.759,.041,1.062,gold)
  round(stage,1.978,.921,1.668,.033,.952,velvet)
  figure('countess_carbuncle',stage,1.995,.94,1.583,-.095)
  box(stage,1.887,1.461,1.597,.17,.051,gold)
  label(name('countess_carbuncle'),stage,1.888,1.494,0,1.535,.135,berry,enamel)
  for(const s of [-1,1])jewel(stage+s*.803,1.884,1.476,.162,.193,lilac)

  // Split Grins. A giant open zipper frames the same trio as the
  // upper row of cartons. The pull hangs from Mab’s plinth.
  const middle=1.57
  box(middle,2.986,.103,2.431,2.379,.155,ink)
  inset(middle,2.85,.219,2.32,2.194,teal)
  inset(middle,2.85,.251,2.09,2.016,fir)
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const t=.205+i*.213
      const x=middle+side*1.048*sin(t),y=2.626+.988*cos(t)
      box(x,y,.332,.183,.228,.097,teal,0,0,-side*t)
      box(x,y,.407,.156,.112,.077,enamel,0,0,-side*t)
    }
  }
  // Lift Mab above the other two so her outstretched hand reads clearly.
  for(const [id,x,y,z,size,width] of [
    ['seam_stalker',.795,1.924,1.05,.805,.68],
    ['mab_milktooth',middle,2.262,.784,1.13,.82],
    ['apron_ghoul',2.333,1.924,1.05,.807,.68]
  ]){
    round(x,(1.827+y)/2,z,width,y-1.827,.789,fir)
    round(x,y-.019,z,width,.037,.798,lime)
    if(id==='seam_stalker')round(x,y-.003,z,width*.991,.01,.794,plinth)
    figure(id,x,y,z,size,facing[id])
    label(name(id),x,1.768,1.514,0,width-.05,.113,ink,mint)
  }
  inset(middle,2.006,1.196,.315,.263,gold)
  inset(middle,2.006,1.228,.166,.125,ink)
  box(middle,2.163,1.193,.107,.152,.08,rose)

  // Gold pins at either end hold the crooked marquees in place.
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
  crest('cabinet',stage-.058,4.214,3.565,.877,.042,berry,lilac)
  crest('grins',middle+.148,4.01,2.337,.702,-.079,ink,lime)
}

export const cabinetWall={name:'Cabinet 13 • Split Grins',key:'cabinet',ref:44,dept:20,level:1,x:-25.6,z:45.98,width:6.18,depth:1.52,build}
