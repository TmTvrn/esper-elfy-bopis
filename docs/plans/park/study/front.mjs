// Optional exterior set. Keep the working sign, towers, awnings, parade,
// pickup banks and lane markings. No extra collision on the pavement.
import {Facets,T,V,PI,tau,sin,cos,abs,random,mix,brass,gold,cream,ink,aqua} from './facets.mjs'
const bulb='#fff2b9',copper='#af5635'
const tints=['#ff7da7','#5adfdb','#fead40','#8763d1','#ed6f99']

function sixPetals(f){
  for(const s of [-1,1]){
    f.arc([[s*2.73,3.46,-3.29],[s*3.76,4.64,-3.45],[s*4.07,5.12,-3.7],[0,5.21,-3.96]],.1,brass)
    f.arc([[s*2.73,3.35,-3.51],[s*4.22,4.67,-3.77],[s*5.32,5.13,-4.05],[0,5.13,-4.07]],.06,gold)
    f.arc([[s*2.73,2.18,-3.52],[s*2.84,3.3,-3.68],[s*1.92,3.73,-3.75]],.07,gold)
    for(const x of [2.95,3.6])f.ball(x*s,3.81,-3.88,.134,.218,.134,bulb,8,5)
  }
  for(let j=0;j<6;j++){
    const sign=j<3?1:-1,k=j%3,a=sign*(.253+k*.468)
    const center=V(sin(a)*(.84+k*.72),5.26+.16*cos(a)+.183*k,-4.05)
    const edge=(t,u)=>{
      const radius=sin(PI*t)**.935*(.529+.131*k)
      const point=center.clone(),sweep=(4.14-.49*k)*t
      point.x+=sin(a)*sweep+cos(a)*radius*u
      point.y+=cos(a)*sweep-sin(a)*radius*u
      point.z-=radius*.79*(1-abs(u))-.18*t
      return point
    }
    for(const s of [-1,1]){
      f.line(t=>edge(t,s),j===5?.122:.066,brass,12)
      f.line(t=>edge(t,s).add(V(0,0,j===5?-.116:-.062)),j===5?.063:.03,j===5?gold:cream,12)
    }
    f.arc([[0,5.31,-4.16],[center.x*.5,5.465,-4.16],center],.061,gold,6)
    if(j===5)continue
    f.skin(6,4,(u,v)=>edge(u,v*2-1),
      (u,v,i,l)=>mix('#74158d',l%2?'#ff8092':'#ff40b3',.987-u*.83+.32*sin(12*u+6*v)),.61)
    f.line(t=>edge(t,0),.024,'#ffc491',8)
    for(const u of [.28,.59])f.line([edge(u+.12,-1),edge(u,0),edge(u+.12,1)],.016,'#ffbdcd')
  }
  f.ball(0,5.33,-4.16,.37,.38,.2,brass,8,6)
  f.ball(0,5.33,-4.28,.245,.239,.178,bulb,8,6)
}

// A very shallow window box. Leave the upper panes open and put the glow
// behind the existing windows, independent of the cloth on the entry canopy.
function window(f,x,y,type,rand){
  const z=-.582
  for(const s of [-1,1]){
    f.arc([[x+2*s,y+.75,z],[x+1.96*s,y+3.02,z],[x+1.18*s,y+3.94,z],[x,y+4.3,z]],.054,gold,10)
    f.arc([[x+2*s,y+3,z],[x+1.66*s,y+3.9,z],[x+1.74*s,y+4.21,z]],.033,brass,6)
  }
  f.ball(x,y+4.095,z,.102,.21,.09,bulb,7,4)
  f.box(x,y+.927,.57,3.96,.23,.76,copper)
  f.box(x,y+1.075,.23,4.06,.095,.113,gold)
  const palette=tints[type%5]
  // One moving-world clue per pane. The miniature omits price cards.
  const badge=(u,r)=>V(x+cos(u*tau)*r,y+2.825+sin(u*tau)*r,.261)
  switch(type%4){
    case 0:
      f.ball(x,y+2.759,.413,.425,.425,.426,palette,10,7)
      f.line(u=>V(x+.836*cos(u*tau),y+2.759+.242*cos(u*tau),.38+.615*sin(u*tau)),.036,bulb,18,4)
      break
    case 1:
      f.line(t=>badge(t,.618),.045,gold,18)
      for(let j=0;j<5;j++){
        const p=badge(j/6,.62)
        f.ball(...p,.12,.119,.106,'#ff649d',6,3)
      }
      break
    case 2:
      for(const s of [-1,1])f.arc([[x+s*.72,y+3.25,.164],[x+s*.41,y+2.587,.184],[x,y+2.47,.187]],.112,gold,9)
      f.ball(x,y+2.817,.212,.185,.213,.186,bulb,8,4)
      break
    case 3:
      for(let j=0;j<7;j++){
        const p=badge(j/7,.4)
        f.ball(...p,.116,.124,.153,tints[j%5],6,4)
      }
      f.ball(...badge(0,0),.187,.19,.159,bulb,7,5)
  }
  for(let j=-2;j<=2;j++){
    const u=j*.709
    f.ball(x+u,y+3.575-.153*u*u,.22,.058,.084,.06,bulb,6,4)
  }
  for(let j=-3;j<=3;j++){
    const dx=x+j*.47,h=.45+.37*rand()+.41*(1-abs(j/3)),c=rand()<.3?palette:tints[Math.floor(rand()*5)]
    if((type+j)%3===0){
      f.drum(dx,y+1.1,.6,.206,.206,h,c,6)
      f.drum(dx,y+1.1+h,.6,.236,0,.38,palette,6)
      f.box(dx,y+1.2+.46*h,.394,.114,.194,.047,cream)
    }else if((type+j)%3===1){
      f.drum(dx,y+1.1,.5,.08,.236,h*.63,palette,5)
      f.drum(dx,y+1.1+h*.63,.5,.236,0,h*.73,'#ffa5d6',5)
    }else{
      f.drum(dx,y+1.065,.5,.19,.133,h*.51,c,8)
      f.ball(dx,y+1.12+.63*h,.51,.224,.193,.21,palette,7,4)
      for(const s of [-1,1])f.ball(dx+.103*s,y+1.16+.62*h,.348,.051,.073,.028,ink,6,3)
    }
    f.ball(dx,y+1.037,.181,.042,.043,.042,bulb,5,3)
  }
}

function grotto(f,x,y,z,w,h,d,rand){
  const rings=[],n=25
  const colours=['#2b204e','#55347c','#44275d','#5a327f','#173749']
  for(const [width,height] of [[.13,-1],[.57,-.62],[.97,-.13],[1,0],[.84,.079],[0,.1]]){
    const row=[]
    for(let j=0;j<n;j++){
      const a=tau*j/n+height*.19
      const r=width*(.85+.22*rand())
      row.push(V(x+cos(a)*w*r,y+h*(height+rand()*.095),z+sin(a)*d*r))
    }
    if(rings.length)for(let j=0;j<n;j++){
      const last=rings.at(-1),k=(j+1)%n,c=colours[rings.length-1]
      f.quad(last[j],last[k],row[k],row[j],mix(c,ink,.61*rand()),.8)
      if(rings.length===2&&j%3===0)f.line([last[j],row[j]],.062,'#c58bbe',1,4)
    }
    rings.push(row)
  }
  for(let j=0;j<n;j++)f.tri(rings[0][j],rings[0][(j+1)%n],V(x,y-h,z),ink)
  return rings[3]
}

function fronds(f,x,y,z,h,hot,rand){
  const up=V(0,1,0),p=V(x,y,z),key=rand()*tau
  for(let k=0;k<8;k++){
    const a=key+k*tau/8
    const forward=V(cos(a),0,sin(a)),right=V(-sin(a),0,cos(a))
    const reach=h*(.44+rand()*.59),rise=h*(.45+rand()*.63)
    const tip=(t,lane)=>p.clone().addScaledVector(forward,reach*t**1.62)
      .addScaledVector(up,rise*(t+.271*sin(t*PI)+abs(lane)*.071*sin(t*PI)))
      .addScaledVector(right,.163*h*lane*sin(t*PI))
    const accent=k%3?hot:aqua
    f.skin(6,2,(u,v)=>tip(u,2*v-1),(t,v)=>mix('#402060',accent,t*(.76+.5*v)))
    f.line(t=>tip(t,0),t=>.015*rise*(1-t*.77),accent,6,3)
    const stem=tip(1,0)
    f.ball(...stem,.043*h,.059*h,.042*h,bulb,5,3)
  }
}

function garland(f,start,length,rand,lamp){
  if(start.y>20)length=Math.min(length,start.y-20.30)
  const a=rand()*tau,tip=t=>start.clone().add(V(.136*sin(5*t+a),-length*t,-.333*sin(t*PI)-.5))
  f.line(tip,.034,brass,10,4)
  const n=Math.round(length/.255)
  for(let j=0;j<n;j++){
    const p=tip(j/n),s=j%2?-1:1
    f.ball(p.x+s*.13,p.y,p.z,.123,.225,.112,
      mix('#086e78','#7ffcc5',rand()*.8),5,3,s*.56)
  }
  if(!lamp)return
  const {x,y,z}=tip(1)
  f.drum(x,y-.31,z,.22,0,.36,gold,6)
  f.drum(x,y-.68,z,0,.212,.38,bulb,6)
  f.ball(x,y-.73,z,.098,.123,.098,'#ff8597',6,3)
}

function balconies(f){
  const rand=random(70075)
  for(const side of [-1,1]){
    // The left and right roofs meet the mountain at different heights.
    const y=side>0?28.66:24.1
    const edge=grotto(f,side*34,y,5,13.7,y-19.35,7.4,rand)
    for(let k=0;k<edge.length;k++){
      const p=edge[k]
      if(p.z<7)garland(f,p,1.6+rand()*5.1,rand,k%3!==1)
      if(p.z<5){
        const q=p.clone().lerp(edge[(k+1)%edge.length],.38)
        garland(f,q,1.61+rand()*1.93,rand,false)
        fronds(f,q.x,q.y,q.z,1.26+rand()*.71,k%2?'#ff76b4':'#67e4d3',rand)
      }
    }
    for(let j=0;j<11;j++){
      const x=side*(24.1+j*1.8)
      fronds(f,x,y+.44,3.3+rand()*2.5,j%4===0?4.5:1.45+rand()*1.6,
        ['#ff75ce','#64e4ff','#ffd552'][j%3],rand)
    }
    for(const [width,top] of [[5.21,5.04],[5.37,10.56],[6,15.88]]){
      const x=side*24.51,z=-1.21
      f.box(x,top,z,width,.31,1.28,ink)
      f.box(x,top+.09,z-.67,width,.078,.14,brass)
      for(let j=0;j<5;j++){
        const X=x+(j-2)*width*.183
        fronds(f,X,top+.18,z,.57+rand()*.52,rand()<.5?'#ff93ba':'#4fbfc8',rand)
        garland(f,V(X,top+.24,z-.5),.38+.77*rand(),rand,j%3===1)
      }
    }
    for(let j=0;j<8;j++){
      const X=side*(13.3+j*1.58)
      fronds(f,X,18.89,-.55,1.42+.41*rand(),j%3?'#62e9fb':'#f381b3',rand)
    }
  }
}

// Three nested arches lead the eye past the doors to the water. The little
// far bank at the back is only a perspective model for the exterior camera.
function gardenView(f,rand){
  for(const z of [.69,2.04,3.61]){
    for(const s of [-1,1]){
      const x=s*(2.17-z*.088)
      f.arc([[x,0,z],[x,2.46,z],[x*.64,3.16,z],[0,3.36,z]],.115,'#156d78',12)
      f.arc([[x,.35,z-.09],[x,2.46,z-.09],[x*.64,3.16,z-.09],[0,3.36,z-.09]],.045,gold,12)
      for(let j=0;j<4;j++)
        f.ball(x*.992,.45+j*.521,z-.146,.054,.091,.068,cream,6,3)
      f.line([V(x,.023,z-1.4),V(x*.8,.028,z)],.036,gold,1)
    }
    for(let j=-5;j<=5;j++)f.ball(j*.304,3.15-.015*j*j,z,.092,.141,.094,bulb,6,4)
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*(1.27+i*.21)
      fronds(f,x,.04,3.88,.79+.49*rand(),i%2?aqua:'#ffd6a6',rand)
    }
    f.arc([[s*1.46,.083,3.66],[s*.063,.154,3.73],[s*.39,1.29,3.88],[0,2.115,3.89]],u=>.147-.112*u,aqua)
    f.arc([[s*1.71,.04,3.66],[s*.63,.197,3.73],[-s*.236,1.433,3.73],[0,2.113,3.71]],u=>.107-.09*u,'#36aad6')
    f.box(s*1.63,.021,.055,.066,.002,7.49,bulb)
  }
  for(let i=0;i<16;i++)f.ball(.49*sin(1.67*i),.485+i*.124,3.52,.041,.059,.041,bulb,6,4)
}

export function front({diorama=true}={}){
  const root=new T.Group(),f=new Facets(),leaves=new Facets()
  const rand=random(8074)
  sixPetals(f)
  // Preserve the same random sequence for the garden when testing the real
  // entrance behind it. The short model of the spring only fits in the film.
  gardenView(diorama?f:new Facets(),rand)
  for(const [level,first,last] of [[0,-3,1],[1,-3,0],[2,-4,4]]){
    for(let i=first;i<=last;i++)if(level||i)window(f,i*4.4,level*5.4,i+10+level,rand)
  }
  balconies(leaves)
  root.add(f.mesh('The petal gate'),leaves.mesh('Hanging gardens'))
  root.name='Garden front'
  return root
}
