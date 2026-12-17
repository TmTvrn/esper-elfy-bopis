// A continuous enamel ribbon. Every transverse section samples the same
// station on the walking surface, even across the unequal radii of a bend.
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three'
import { half, rampPoint, run, stations } from './curve.js'
import { levels } from './levels.js'

const plum='#392554', ink='#271b43', grape='#5c4075', brass='#b05e2f'
const gold='#ffb637', honey='#ffdb71', light='#fff5be', pearl='#ffefda'
const sides=[-1,1], rail=half-.1

export function addPromenade(scene,{put,ball}){
  const material=new MeshBasicMaterial({vertexColors:true,side:DoubleSide})
  for(const i of [0,1]){
    const palette=levels[i+1]
    const vertices=[],colors=[],indices=[],swatch=new Map()
    const point=(s,u)=>rampPoint(i,s,u)
    function vertex(s,u,h,color){
      if(!swatch.has(color))swatch.set(color,new Color(color))
      const {x,y,z}=point(s,u),{r,g,b}=swatch.get(color)
      vertices.push(x,y+h,z)
      colors.push(r,g,b)
    }
    // Split the outer curve until the greatest chord error is under 1 mm.
    // The length limit also handles a straight leading into a short bend.
    const samples=[0]
    function split(a,b){
      const m=(a+b)/2, p=point(a,half), q=point(b,half), r=point(m,half)
      if(b-a>.7 || Math.hypot(r.x-(p.x+q.x)/2,r.z-(p.z+q.z)/2)>.0009){
        split(a,m)
        split(m,b)
      }else samples.push(b)
    }
    const joints=stations(i,.65)
    for(let j=1;j<joints.length;j++)split(joints[j-1],joints[j])

    // Sweep a colored cross-section down a single indexed strip. A dark
    // underside and a narrow highlight give the rails their round profile.
    function strip(u,h,v,k,c,shade=c){
      const first=vertices.length/3
      for(const s of samples){
        const n=vertices.length/3
        vertex(s,u,h,c)
        vertex(s,v,k,shade)
        if(n>first)indices.push(n-2,n-1,n,n,n-1,n+1)
      }
    }
    function tube(u,y,r,paints){
      const count=paints.length
      for(let j=0;j<count;j++){
        const a=2*Math.PI*j/count, b=2*Math.PI*(j+1)/count
        strip(u+r*Math.cos(a),y+r*Math.sin(a),u+r*Math.cos(b),y+r*Math.sin(b),paints[j],paints[(j+1)%count])
      }
    }

    // The outside edge travels farther than the inside edge. Crosswise
    // subdivisions keep the triangular facets close to the walking height.
    for(let k=-5;k<5;k++){
      const a=half*k/5,b=half*(k+1)/5
      strip(a,0,b,0,palette.main)
      strip(a,-.28,b,-.28,plum)
    }
    for(const side of sides){
      const edge=side*half, axis=side*rail
      // A narrow gold pinstripe, enamel curb and an inset lamp ribbon.
      strip(edge,-.28,edge,-.231,ink,grape)
      strip(edge,-.231,edge,-.198,brass,gold)
      strip(edge,-.198,edge,-.075,palette.dark,plum)
      strip(edge,-.075,edge,-.035,gold,honey)
      strip(edge,-.035,edge,.139,palette.dark)
      strip(edge,.139,edge,.161,honey)
      strip(edge,.161,side*(rail-.076),.161,palette.trim)
      strip(side*(rail-.076),.161,side*(rail-.076),0,palette.dark)
      strip(side*1.055,.004,side*1.17,.004,palette.dark)
      strip(side*1.076,.006,side*1.109,.006,gold)
      strip(side*1.132,.007,side*1.155,.007,light)
      // Matching brass pinstripes are visible from beneath the balcony.
      strip(side*1.17,-.283,side*1.226,-.283,brass,honey)
      strip(side*.362,-.283,side*.387,-.283,gold)
      tube(axis,.575,.021,[brass,gold,honey,brass,plum,brass])
      tube(axis,1.025,.061,[gold,light,honey,gold,brass,plum,brass,honey])

      const bays=Math.ceil(run/.97)
      for(let j=0;j<=bays;j++){
        const {x,y,z}=point(j*run/bays,axis)
        put('rod',x,y+.594,z,.072,.89,.072,palette.dark)
        put('rod',x,y+.207,z,.125,.099,.125,gold)
        put('rod',x,y+.925,z,.118,.073,.118,brass)
        // Recessed firefly beads sit just under the handrail.
        put('bead',x,y+.852,z,.119,.126,.119,j%2?honey:light)
        if(j%2===0)put('gem',x,y+.551,z,.146,.219,.146,palette.light)
      }
      for(let j=0;j<bays;j++){
        const {x,y,z}=point((j+.5)*run/bays,side*(half-.039))
        ball(x,y-.128,z,.108,light)
      }
    }
    // Inlaid uphill arrows. Each wing follows its own slope around the bend.
    // The raised cream face sits on a darker shadow to survive bright lighting.
    const count=Math.round(run/1.55)
    for(let j=0;j<count;j++){
      const s=(j+.5)*run/count
      for(const [c,h,width,tip,weight] of [[palette.dark,.009,.403,.19,.173],[pearl,.014,.356,.155,.105]]){
        for(const side of sides){
          for(let n=0;n<=5;n++){
            const f=n/5, lead=s+tip-f*.286, u=side*width*f
            const k=vertices.length/3
            vertex(lead,u,h,c)
            vertex(lead-weight,u,h,c)
            if(n)indices.push(k-2,k-1,k,k,k-1,k+1)
          }
        }
      }
      const p=point(s,0)
      put('gem',p.x,p.y-.297,p.z,.227,.052,.227,j%2?gold:palette.light)
    }
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
    geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
    geometry.setIndex(indices)
    const mesh=new Mesh(geometry,material)
    mesh.name='Promenade to '+palette.name
    scene.add(mesh)
  }
}
