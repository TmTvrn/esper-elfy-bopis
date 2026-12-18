// Atlas 009, with the shadow theatre's moon and its dark cut-paper
// landscape. The larger window on the left holds a single artist's proof.
const ink='#11111c',ebony='#1d1828',jade='#12534c',pine='#0c3539',sea='#278375'
const silk='#83c9a3',ivory='#fff0c9',gold='#e8ad51',amber='#ad6c32',wax='#b03541'
const dusk='#4c3044',moss='#70835c',apricot='#e59765',iris='#504a76'
const {PI,sin,cos}=Math

// Catalog order determines the number printed on each lid.
const editions=[
  ['molting_saint_3d','Molting Monarch',jade,silk,.576,0],
  ['quillon_hush','Quillon Hush',dusk,apricot,.589,.017],
  ['vitra','Vitra',pine,gold,.609,.111],
  ['mimeograph','Mimeograph',iris,sea,.547,-.167],
  ['gear_widow','Matron Caliper',jade,ivory,.588,-.213],
  ['hollow_courier_3d','Hollow Courier',dusk,apricot,.53,.065],
  ['taper_3d','Taper',pine,sea,.527,-.576],
  ['sclera_magus_3d','Sclera Seer',jade,silk,.549,-.498],
  ['stitched_seraph_3d','Sentinel + Nil',iris,apricot,.539,-.619],
  ['attendant_3d','Attendant',dusk,gold,.555,-.678],
  ['chochin_3d','Lanternbloom',pine,moss,.527,-.24]
]

export function curios(kit){
  const {box,ball,put,art,logo,figure,label}=kit
  const disk=(x,y,z,d,c)=>put('rod',x,y,z,d,.006,d,c,PI/2)
  const oval=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  function star(x,y,z,h,c){
    put('gem',x,y,z,h*.254,h,.012,c)
    put('gem',x,y,z,h*.827,h*.226,.011,c)
  }
  function leaf(x,y,z,w,a,c){
    put('bead',x,y,z,w*.333,w,.011,c,0,0,a)
  }
  box(0,1.369,.011,5.902,2.718,.018,ink)
  box(0,.063,.323,5.919,.123,.634,ebony)
  for(const y of [.029,.097])box(0,y,.645,5.907,.015,.013,gold)
  for(const x of [-2.906,-.302,2.906]){
    box(x,1.404,.147,.084,2.564,.251,ebony)
    box(x,1.388,.282,.027,2.473,.019,gold)
    for(const y of [.176,2.606])put('gem',x,y,.302,.091,.149,.073,gold)
  }
  box(0,2.694,.138,5.91,.054,.232,ebony)
  box(0,2.671,.258,5.889,.018,.013,gold)

  // Print the moon in three inks. A broken ring of foil spokes follows
  // its upper edge, with an unbroken field behind the open black wings.
  const moon=-1.583
  box(moon,1.378,.027,2.514,2.49,.011,pine)
  for(const [z,d,c] of [[.038,2.121,gold],[.046,2.079,ink],[.054,2.014,sea]])
    disk(moon,1.514,z,d,c)
  for(let i=-13;i<=13;i++){
    const a=i*PI/17,h=i%2?.088:.153
    box(moon+1.126*sin(a),1.514+1.126*cos(a),.061,.017,h,.006,i%2?amber:gold,0,0,-a)
  }
  // The smaller sun sits just behind the porcelain mask. Its crown
  // and the figure's halo stay clear of the outer cornice.
  disk(moon,1.996,.062,.817,amber)
  disk(moon,1.996,.07,.775,gold)
  for(const k of [-1,1]){
    star(moon+k*1.074,2.374,.062,.164,ivory)
    star(moon+k*.912,2.488,.062,.074,gold)
    star(moon+k*.58,1.965,.082,.086,ivory)
    // Gold ginkgo sprays grow from both lower corners of the print.
    for(let i=0;i<5;i++){
      const a=k*(.239+i*.276),l=.233+.139*cos((i-2)*.682)
      leaf(moon+k*1.067-l*sin(a),.39+l*cos(a),.08,l*1.475,a,i%2?amber:gold)
    }
  }
  const proof=-1.489
  for(const [y,w,h,d,c] of [[.186,1.452,.118,.561,jade],[.257,1.489,.042,.582,gold],
    [.39,1.314,.229,.54,ebony],[.512,1.372,.034,.565,gold],[.556,1.268,.057,.52,jade]])
    oval(proof,y,.347,w,h,d,c)
  box(proof,.388,.609,1.206,.166,.043,ink)
  label('MOLTING MONARCH',proof,.388,.642,0,1.142,.143,ink,ivory)
  figure(editions[0][0],proof,.589,.368,1.744,0)

  // Narrow companion sets are turned slightly inward on either side
  // of the plinth. A black linen border separates each print from the foil.
  for(const [id,x,a] of [['009-02',-2.554,.26],['009-04',-.583,-.181]]){
    box(x,.397,.325,.394,.536,.353,ebony,0,a)
    box(x+.181*sin(a),.397,.325+.181*cos(a),.363,.495,.014,gold,0,a)
    art(id,x+.196*sin(a),.397,.325+.196*cos(a),a,.334,.465)
  }

  // Two width classes leave more shoulder room for the wide first
  // edition. Narrow upright castings share the six-window run below it.
  const mid=1.298
  function run(first,n,y,h){
    const pitch=3.056/n,w=pitch-.019
    for(let i=0;i<n;i++){
      const index=first+i,[id,name,paper,tint,size,yaw]=editions[index]
      const x=mid+(i+.5-n/2)*pitch,z=.577+.028*cos(index*2.206)
      const window=y+h*.512
      box(x,y+h/2,z-.481,w,h,.052,paper)
      // A different pair of inks in each box, with a foil half moon,
      // slim gilded flutes and a dark velvet stand for the figure.
      disk(x,window+.067,z-.448,w*.878,gold)
      disk(x,window+.041,z-.438,w*.861,tint)
      for(const k of [-1,1]){
        const u=x+k*(w/2-.02)
        box(u,y+h/2,z-.367,.036,h,.232,ebony)
        box(u,y+h/2,z-.245,.014,h-.017,.012,gold)
        box(u,y+.079,z-.242,.034,.113,.034,amber)
        star(x+k*w*.351,y+h-.181,z-.417,.053,ivory)
      }
      box(x,y+.057,z-.226,w,.114,.451,paper)
      box(x,y+h-.055,z-.226,w,.109,.451,ebony)
      box(x,y+h-.102,z+.004,w-.017,.013,.013,gold)
      // Widen Mimeograph's oval to support the far corner of the stamp.
      const wide=id==='mimeograph'
      oval(x,y+.121,z-.216,w*(wide ? .938 : .874),.031,.419,gold)
      oval(x,y+(wide ? .144 : .141),z-.216,w*(wide ? .89 : .822),.022,.395,ink)
      const serial=String(index+1).padStart(2,'0')
      disk(x-w*.338,y+h-.05,z+.021,.083,wax)
      label(serial,x-w*.338,y+h-.05,z+.031,0,.062,.054,wax,ivory)
      logo('curios',x+w*.063,y+h-.053,z+.019,w*.612,.093)
      label(name.toUpperCase(),x,y+.061,z+.017,0,w-.033,.087,paper,ivory)
      figure(id,x,y+(id==='quillon_hush'?.152:.155),z-.207,size,yaw)
      if(id==='stitched_seraph_3d')figure('acolyte_nil_3d',x-.149,y+.155,z-.148,.246,-.5)
    }
  }
  box(mid,.996,.329,3.112,.069,.612,ebony)
  box(mid,.997,.639,3.107,.026,.019,gold)
  run(0,5,1.033,.897)
  run(5,6,.127,.821)

  // A scalloped black cartouche, with the two stepped wings of the
  // gilded emblem echoing the silhouette of the sculpture across it.
  box(mid,2.304,.081,3.079,.701,.103,jade)
  for(const k of [-1,1]){
    for(let j=0;j<5;j++){
      const x=mid+k*(1.377-.022*j)
      box(x,2.503-.068*j,.165,.251+.028*j,.027,.029,gold,0,0,-k*.143)
    }
    disk(mid+k*1.086,2.327,.187,.51,ink)
    star(mid+k*1.34,2.095,.203,.112,gold)
  }
  box(mid,2.327,.183,2.17,.511,.017,ink)
  logo('curios',mid,2.356,.394,2.344,.603)
  label('LIMITED  EDITIONS',mid,2.003,.364,0,1.536,.113,ink,gold)
}
