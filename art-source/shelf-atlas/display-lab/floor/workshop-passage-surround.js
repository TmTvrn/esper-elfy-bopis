import {box,beam,panel} from './gearbench-parts.js'
import {slab,stone,stud,group,rock,ink,lead,copper,bronze,gilt,quartz,purple,opal,ice} from './workshop-passage-slate.js'
import {portal,recesses,flanks} from './workshop-passage-site.js'

// An arch of fifteen tapered stones with a metal inlay. The alternating
// tile shades continue around the bend down to the two copper posts.
function arch(g,bright,span,y,base){
  const corner=span/2+19
  const arc=(i,d)=>[(corner+d)*Math.cos(i*Math.PI/15),y+(216+d)*Math.sin(i*Math.PI/15)]
  for(let i=0;i<15;i++){
    const ring=(a,b)=>[arc(i+.028,a),arc(i+.972,a),arc(i+.972,b),arc(i+.028,b)]
    panel(g,i%2?0x6d677c:0xa7999c,ring(0,84),-29,32,0)
    panel(g,copper,ring(-16,1),-20,24,0)
    panel(g,gilt,ring(76,88),-17,21,0)
    if(i%3===1)panel(bright,opal,ring(-10,-5),-7,4,0)
  }
  for(const s of [-1,1]){
    const x=s*corner
    box(g,copper,x,(y+base)/2,-29,19,y-base+39,37)
    box(g,gilt,x-s*8,(y+base)/2,-13,6,y-base+7,9)
    box(g,lead,x+s*44,(y+base)/2,-32,57,y-base+7,31)
    for(let j=1;j<=4;j++)stud(g,x+s*44,base+j*(y-base)/5,-22,9)
    stone(g,x+s*26,y,-33,57,opal)
  }
  stone(g,0,y+258,-37,79,opal)
}

function edge(g,light,len){
  for(const [y,h,c] of [[78,156,ink],[158,31,copper],[232,106,lead],[330,65,ink],[419,67,lead]])
    box(g,c,0,y,-43,len-12,h,44)
  box(g,gilt,0,168,-21,len-14,5,5)
  box(g,copper,0,327,-19,len-11,39,9)
  box(light,ice,0,327,-11,len-9,14,8)
  const n=Math.floor(len/220)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*208
    for(let j=-2;j<=2;j++)box(g,ink,x+j*25,229,-22,14,82,13).rotation.z=-.267
    stud(g,x+89,103,-22,10)
  }
}

// Keep all facets and trim out of the two usable rectangular volumes.
// The narrow last wedge descends to the small outcrop in the diorama.
function fissure(g,bright){
  for(const s of [-1,1]){
    const q=pts=>pts.map(([x,y])=>[x*s,y])
    slab(g,q([[575,886],[648,877],[642,1570],[566,1281]]),-134,211,rock[2])
    slab(g,q([[568,922],[624,840],[618,1189],[561,1066]]),-246,99,rock[4])
    slab(g,q([[563,1023],[619,1252],[607,1498],[563,1262]]),-188,86,rock[6])
    slab(g,q([[454,1556],[627,1530],[618,1647],[432,1590]]),-268,85,rock[4])
    slab(g,q([[565,1449],[632,1544],[594,1581]]),-92,144,rock[2])
    slab(g,q([[581,848],[620,847],[611,971]]),-112,181,purple)
    beam(bright,quartz,s*607,884,s*588,955,-108,6,36)
  }
  for(let i=0;i<8;i++){
    const x=i*145-580,y=1550+21*Math.sin(i*1.56)
    slab(g,[[x,y],[x+145,1550+21*Math.sin((i+1)*1.56)],[x+181,1613],[x-18,1651]],
      -87-i%3*38,162,rock[i%5])
  }
}

// Recessed mosaics face the bright bypass and the science aisle.
function facade(g,len,d){
  const outside=group(g,0,0,-d,Math.PI)
  outside.scale.z=.418
  for(let i=0;i<6;i++){
    const a=265+i*455,b=a+452
    for(let j=0;j<3;j++){
      const x=(j-1)*(len-24)/3,w=(len-36)/6
      slab(outside,[[x-w,a],[x+w,a+76],[x+w,b],[x-w,b-54]],-5,42,rock[(2*i+j)%7])
    }
  }
  for(let j=0;j<3;j++){
    const x=(j-1)*len*.27,h=1337+373*Math.cos(j*2.2)
    for(const s of [-1,1]){
      beam(outside,ink,x,h,s*145+x,h+313,-8,47,14)
      beam(outside,copper,x,h,s*145+x,h+313,-3,13,6)
    }
    stone(outside,x,h+20,-33,73,j===1?quartz:opal)
  }
}

export function surrounds(body,lights){
  for(const {west,east,end,cove} of flanks){
    const {y,z,w,h,side}=cove
    const center=(portal.z+end)*.5,width=(portal.z-end)*1000
    const depth=(east-west)*1000,front=side>0?east:west
    const place=g=>group(g,(front-portal.x)*1000,0,(center-portal.z)*1000,side*Math.PI/2)
    const g=place(body),glow=place(lights)
    const u=side*(center-z)*1000,span=w*1000+(side>0?102:40)
    const base=1000*y,top=base+h*1000+54,mid=(base+top)/2
    const rear=side>0?-374:-459,d=-(rear+42),v=(rear-42)/2
    // A join halfway down the longer backing lets the outer edge turn
    // away from Sky & Water without folding into the Latch compartment.
    const halves=side<0?[-1,1]:[0]
    for(const i of halves){
      const span=(width-127)/halves.length,center=side*58+i*span/2
      box(g,ink,center,1640,(rear-depth+7)/2,span,3280,depth+rear-7)
      box(g,lead,center,base/2,v,span,base,d)
      box(g,ink,center,(top+3283)/2,v,span,3283-top,d)
    }
    for(const s of [-1,1]){
      const mouth=s===-side
      const shift=mouth?116:0
      const left=u+s*span/2,right=s*(width/2-43-shift)
      box(g,lead,(left+right)/2,mid,v,Math.abs(right-left),top-base,d)
      // End grain at each mouth. Turn the copper bar around the outer return.
      const end=width/2-shift
      box(g,ink,s*(end-34),1614,-depth/2,64,3228,depth-22)
      box(g,copper,s*(end-12),1522,-depth/2,16,2961,depth-38)
      box(g,ink,s*(end-7),1522,-depth/2,11,2935,depth-91)
      box(glow,opal,s*(end-2.8),327,-depth/2,4,14,depth-73)
    }
    const stage=group(g,u),sign=group(glow,u)
    // The carcass reaches to 42 mm behind the jamb. Continue its top
    // with one narrow lip. Leave a 2 mm reveal above the copper rail.
    box(stage,ink,0,base-14,-28.5,span+12,28,27)
    box(stage,copper,0,base-48,-31,span+131,92,39)
    box(stage,gilt,0,base-12,-12,span+129,10,5)
    box(stage,ink,0,base-53,-12,span+98,42,5)
    for(let j=-4;j<=4;j++){
      box(sign,j%2?opal:quartz,j*124,base-53,-8,j%2?38:85,11,3)
      if(j%2===0)stud(stage,j*124+57,base-54,-15,7)
    }
    if(cove===recesses.peek){
      for(const s of [-1,1])box(stage,copper,s*607,1188,-373,6,632,8)
      fissure(stage,sign)
    }
    arch(stage,sign,span,top,base)
    edge(g,glow,width)
    facade(g,width,depth)

    // Farther into the chamber the Latch aperture is offset toward
    // the exit, leaving room for a tall seam of violet inclusions.
    if(side<0){
      const rib=group(g,752,0,-24)
      for(let i=0;i<7;i++){
        const y=460+i*241
        slab(rib,[[-605,y],[-10,y+65],[-297,y+267],[-614,y+221]],-15,52,rock[i])
        slab(rib,[[14,y+56],[636,y],[644,y+233],[176,y+301]],-16,61,rock[(i+3)%7])
      }
      const strand=[[741,469],[926,827],[660,1064],[715,1181],[566,1399],[752,1776],[653,1953],[765,2289]]
      for(let j=1;j<strand.length;j++){
        const ab=[...strand[j-1],...strand[j]]
        beam(g,bronze,...ab,-28,57,49)
        beam(glow,j%3?quartz:ice,...ab,-6,14,6)
      }
      for(const i of [2,5])stone(g,...strand[i],-35,119)
    }
  }
}
