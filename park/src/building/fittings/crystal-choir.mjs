import {ctx,cos,sin} from '../../core/scene-context.mjs'
import * as THREE from 'three'
import {tau} from '../../core/math.mjs'
import {mixHex} from '../../core/colors.mjs'

// Long notes descend from the wave, with a second, quieter brass line above.
// The longest pipe ends at or above 15.52, 3.44 m clear of the finished floor.
export function choir(){
 const {box,put,beam}=ctx
 // Alternating dark-light-dark N15 prism cadence (adjacent pipe ΔL* 49.1–71.2)
 // keeps chimes crisp against both the dark geode vault and A3 Cloud Room canopy.
 const notes=['#3b2078','#78e8f8','#1c3c7a','#ffea94','#521b5e','#7ef5dc','#751b42','#f09ef2']
 const gems=['#3f6bff','#ffc21a','#18b9a6','#a05cff','#ff4f8b','#ff8a1f','#2fd17a','#e83a3a'], crystals=[]
 const count=40, cavity='#140a29', bezel='#24153d', spine='#23163b'
 const brassRail='#ebae3d', brassCap='#f2bc4e', brassHi='#ffe28a'
 const pt=(rx,rz,t,y)=>[-31+rx*cos(t),y,44+rz*sin(t)]
 const pos=(i,r=0)=>{
    const t=tau*i/count
    return [-31+(3.59+r)*cos(t),17.59+.15*sin(3*t),44+(5.28+r)*sin(t)]
 }
 // Recessed dark obsidian coffer seals the ceiling underside inside the geode vault.
 put('post',-31,17.985,44,4.42,.03,6.50,cavity)
 // Three concentric stepped violet-amethyst geode strata tiers + outer vaulted cavern lip.
 const strata=[
    [12,1.52,2.22,t=>17.95+.03*cos(3*t),.74,.16,1.06,['#3a1f6b','#4d2d8a','#311a5c']],
    [16,2.58,3.76,t=>17.89+.05*sin(3*t+.4),.86,.20,1.28,['#5f3aa6','#764dc4','#4d2c8c','#885fd6']],
    [20,3.62,5.28,t=>17.88+.11*sin(3*t),.68,.18,1.38,['#4e2c8a','#6a42b3','#3d2170','#7e54c9']],
    [20,4.10,6.00,t=>17.71+.08*sin(3*t),.36,.33,1.46,['#3e2073','#5b359e','#2f1759','#764bc2']],
 ]
 for(const [n,rx,rz,fy,sx,sy,sz,cols] of strata){
    for(let j=0;j<n;j++){
       const t=tau*j/n
       put('stone',-31+rx*cos(t),fy(t),44+rz*sin(t),sx,sy,sz,cols[j%cols.length],.15*sin(2*t),t,.14*cos(3*t))
    }
 }
 // Outer faceted amethyst crystal teeth tucked into the vaulted perimeter rim.
 for(let j=0;j<20;j++){
    const t=tau*j/20
    put('spire',-31+4.12*cos(t),17.34+.06*sin(3*t),44+6.02*sin(t),.21,.36+.16*sin(5*t),.21,
       j%2?'#9b6ee0':'#3d1e73',Math.PI,t,.14)
 }
 // Dark recessed cavity shadow rings between strata tiers + inlaid gold acoustic trim rings.
 const grooves=[
    [1.04,1.48,()=>17.77,.052,false],
    [2.04,2.98,t=>17.71+.02*sin(3*t),.062,true],
    [3.12,4.56,t=>17.65+.06*sin(3*t),.068,true],
 ]
 for(let j=0;j<20;j++){
    const t0=tau*j/20, t1=tau*(j+1)/20
    for(const [rx,rz,fy,rad,trim] of grooves){
       beam(pt(rx,rz,t0,fy(t0)),pt(rx,rz,t1,fy(t1)),rad,cavity,true)
       if(trim)beam(pt(rx,rz,t0,fy(t0)-.06),pt(rx,rz,t1,fy(t1)-.06),.021,'#f4c25e',true)
    }
 }
 // Twelve inlaid gold/brass acoustic rib spokes radiating from the central rosette to the chime rail.
 for(let j=0;j<12;j++){
    const t=tau*j/12, main=j%2===0
    const p0=pt(.84,1.20,t,17.62)
    const p1=pt(2.04,2.98,t,17.64+.02*sin(3*t))
    const p2=pt(3.12,4.56,t,17.58+.06*sin(3*t))
    const p3=pt(3.59,5.28,t,17.59+.15*sin(3*t))
    const pts=[p0,p1,p2,p3]
    for(let s=0;s<3;s++){
       const a=pts[s], b=pts[s+1]
       beam([a[0],a[1]+.03,a[2]],[b[0],b[1]+.03,b[2]],.040,'#180d30')
       beam(a,b,main?.027:.019,main?'#f6c963':'#e0a538',true)
    }
    put('post',p1[0],p1[1]-.01,p1[2],.065,.045,.065,brassHi,0,0,0,true)
    put('post',p2[0],p2[1]-.01,p2[2],.072,.048,.072,brassHi,0,0,0,true)
 }
 // Central glowing crystal rosette medallion: stepped dark/brass bezel, 8 alternating crystal petals, diamond finial.
 put('post',-31,17.74,44,.98,.12,1.40,'#1a0e33')
 put('post',-31,17.66,44,.88,.07,1.26,brassRail)
 put('post',-31,17.62,44,.83,.024,1.19,brassHi,0,0,0,true)
 put('post',-31,17.59,44,.74,.07,1.06,bezel)
 for(let j=0;j<8;j++){
    const t=tau*j/8, bright=j%2===0
    const px=-31+.56*cos(t), pz=44+.80*sin(t)
    if(bright){
       put('stone',px,17.53,pz,.26,.09,.14,notes[(j+1)%8],0,t,.18,true)
       box(-31+.36*cos(t),17.54,44+.50*sin(t),.10,.06,.08,brassCap,0,t)
    }else{
       put('stone',px,17.54,pz,.24,.11,.15,notes[j-1],0,t,-.14)
    }
 }
 put('flute',-31,17.50,44,.34,.09,.34,brassCap)
 put('post',-31,17.43,44,.29,.065,.29,bezel)
 put('post',-31,17.38,44,.26,.035,.26,'#fff0b3',0,0,0,true)
 put('flute',-31,17.27,44,.23,.20,.23,'#7ef2ff',Math.PI,0,0,true)
 put('spire',-31,17.07,44,.145,.24,.145,'#e0fcff',Math.PI,Math.PI/8,0,true)
 // Forty tuned crystal chime pendants hung from an arched brushed-brass suspension rail with crisp shackles.
 for(let i=0;i<count;i++){
    const [x,y,z]=pos(i), [nxp,nyp,nzp]=pos(i+1), t=tau*i/count
    const ang=Math.atan2(5.28*cos(t),-3.59*sin(t)), even=i%2===0
    const len=.95+.41*(1+cos(4*t+.34))
    // Arched suspension rail: dark obsidian structural spine + dual brushed-brass track bars + specular lip.
    beam([x,y+.04,z],[nxp,nyp+.04,nzp],.078,spine)
    for(const k of [-1,1]){
       const a=pos(i,k*.088), b=pos(i+1,k*.088)
       beam([a[0],a[1]-.005,a[2]],[b[0],b[1]-.005,b[2]],.044,brassRail)
       const ah=pos(i,k*.105), bh=pos(i+1,k*.105)
       beam([ah[0],ah[1]+.025,ah[2]],[bh[0],bh[1]+.025,bh[2]],.018,brassHi,true)
    }
    // Vertical brass ceiling anchor rods with dark stone escutcheons (every 2nd chime).
    if(i%2===0){
       beam([x,y+.04,z],[x,17.98,z],.026,'#e2aa42')
       put('post',x,17.78,z,.082,.055,.082,spine)
    }
    // Crisp mechanical mounting shackle, clevis neck, sculpted brass crown cap, and #24153d bezel collar.
    box(x,y-.015,z,.26,.095,.24,'#f0b646',0,ang)
    put('post',x,y-.088,z,.072,.065,.072,'#d4962c')
    put('flute',x,y-.140,z,.192,.065,.192,brassCap)
    put('post',x,y-.172,z,.196,.018,.196,'#ffe394',0,0,0,true)
    put('post',x,y-.215,z,.174,.076,.174,bezel)
    // One faceted hexagonal crystal per chime (instanced below): saturated hue, pointed lower facet.
    const top=y-.25, h=len-.25-.1*0, r=.1+.05*(h-.7)/.82
    crystals.push([x,top-h,-z,r,h,-ang+Math.PI/6,mixHex(gems[i%gems.length],i%2?'#1a0c33':'#ffffff',i%2?.16:.05)])
 }
 // Shared hexagonal crystal geometry: tip (0), lower bevel, six-sided shaft, top bevel, flat cap; flat shading
 // plus per-facet vertex tones give each prism six readable faces for 34 triangles.
 const ring=(y,r)=>Array.from({length:6},(_,k)=>[r*cos(tau*k/6),y,r*sin(tau*k/6)])
 const levels=[[0,0],[.2,1],[.88,1],[1,.62]], pos3=[], col3=[]
 const tone=(k,lift)=>{const v=Math.min(1.2,Math.max(.4,.66+.4*cos(tau*(k+.5)/6-.9)+lift));return [v,v,v]}
 const tri=(p,q,w,t)=>{for(const v of [p,q,w]){pos3.push(...v);col3.push(...t)}}
 const rg=levels.map(([y,r])=>r?ring(y,r):null)
 for(let k=0;k<6;k++){
    const k1=(k+1)%6
    tri([0,0,0],rg[1][k1],rg[1][k],tone(k,-.16))
    for(const [p,q] of [[1,2],[2,3]]){
       const a=rg[p][k],b=rg[p][k1],c=rg[q][k],d=rg[q][k1], t=tone(k,q===3?.2:0)
       tri(a,b,c,t);tri(b,d,c,t)
    }
    tri([0,1,0],rg[3][k],rg[3][k1],[1.2,1.2,1.2])
 }
 const cg=new THREE.BufferGeometry()
 cg.setAttribute('position',new THREE.Float32BufferAttribute(pos3,3))
 cg.setAttribute('color',new THREE.Float32BufferAttribute(col3,3))
 cg.computeVertexNormals()
 const cm=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.35,metalness:.08,emissive:'#1c1c2a',side:THREE.DoubleSide}),crystals.length)
 const o=new THREE.Object3D()
 crystals.forEach(([x,y,z,r,h,ry,c],i)=>{
    o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(r,h,r);o.updateMatrix()
    cm.setMatrixAt(i,o.matrix);cm.setColorAt(i,new THREE.Color(c))
 })
 // A2/I. Hold the cutaway display above the 1.53 m card faces.
 // Four inboard stanchions carry the entire coin shelf, including the end notes.
 {
    const X=-30.75,Y=12.08+1.60,Z=46.2,brass='#f2b744',lamp='#fff2a8',violet='#311741'
    for(const z of [44.81,47.67])for(const x of [X-.14,X+.14]){
       put('post',x,13.342,z,.022,.55,.022,brass)
       put('post',x,13.586,z,.045,.056,.045,violet)
    }
    box(X,Y-.037,46.24,.86,.074,2.994,violet)
    box(X,Y-.008,46.24,.83,.016,2.95,'#64216a')
    for(const x of [X-.43,X+.43])box(x,Y-.034,46.24,.01,.017,2.984,brass,0,0,0,true)
    // An inverted bell with two pearl lenses, three crystal horns and a held mallet.
    box(X,Y+.03,Z,.62,.06,.62,'#211336')
    box(X,Y+.075,Z,.5,.03,.5,brass,0,.4)
    put('flute',X,Y+.36,Z,.285,.546,.306,'#19b4a3')
    put('flute',X,Y+.153,Z,.313,.121,.332,'#ff8a1f')
    put('post',X,Y+.112,Z,.321,.034,.337,brass)
    put('stone',X,Y+.781,Z,.27,.26,.3,'#58e0cf',0,.3,0)
    for(const s of [-1,1]){
       const z=Z+s*.11
       put('round',X+.218,Y+.8,z,.064,.113,.1,'#2e1247')
       put('round',X+.258,Y+.811,z,.045,.078,.07,lamp,0,0,0,true)
       put('round',X+.295,Y+.817,z-.012,.014,.04,.033,'#571155')
       put('spire',X-.02,Y+1.028,Z+s*.15,.07,.3,.07,'#ffc21a',s*.39,0,0,true)
       beam([X,Y+.46,Z+s*.181],[X+.227,Y+.5,Z+s*.34],.043,'#0f8f85')
       put('stone',X+.224,Y+.496,Z+s*.34,.056,.054,.053,lamp)
       for(let j=0;j<3;j++)box(X+.225,Y+.265+.013*j,Z+s*(.042+.055*j),.02,.1+.047*j,.026,violet)
    }
    put('spire',X-.02,Y+1.096,Z,.08,.42,.08,'#ff4f8b',0,0,0,true)
    beam([X+.22,Y+.28,Z+.34],[X+.22,Y+.72,Z+.34],.026,brass)
    put('stone',X+.22,Y+.76,Z+.34,.09,.09,.09,'#a05cff',0,0,0,true)
    // The eight notes have individual pitches, timbres and lit faces.
    const shapes=['spire','flute','stone','half'],heights=[.34,.30,.24,.20,.40,.34,.26,.22]
    heights.forEach((h,j)=>{
       const z=j<4?44.98+.22*j:47+.202*(j-4),x=j%2?X-.195:X+.195,k=shapes[j%4]
       put('post',x,Y+.015,z,.104,.03,.104,brass)
       const stone=k==='stone',half=k==='half',height=stone?h*.52:h
       put(k,x,Y+.03+(half?0:h*.5),z,half?.18:.091,height,half?.14:.086,gems[j],0,half?Math.PI/2:0,0)
       const ey=Y+.03+(half?.25:.43)*h
       for(const side of [-1,1]){
         const ex=x+(k==='spire'?.051:half?.071:.075)
         put('stone',ex,ey,z+side*.027,.018,.022,.017,violet)
         put('stone',ex+.012,ey+.008,z+side*.027,.009,.009,.009,lamp,0,0,0,true)
       }
    })
 }
 cm.name='crystals';cm.frustumCulled=false
 ctx.group('details2').add(cm)
}
