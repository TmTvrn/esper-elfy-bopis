// Quiver Glop on the green tank brim and the Galltank toy pouring into its beaker, Goo Sluice.
import {L} from './goo-plates.mjs'
import * as T from 'three'
import {V,ctx,sin,cos} from '../../core/scene-context.mjs'
import {placeCast} from '../../people/sculpted-cast.mjs'

export function buildGooFiguresAndTank({put,std,M,cyl,pinkM,G,sph,glint,CHROME,env,ooze,chromeM,greenM}){

  // ======================================================================================================
  // #12 QUIVER GLOP (keep, goo area only): Neon low-poly jelly_gardener sculpt on the green tank brim between the two green falls.
  // ======================================================================================================
  {
    const [X,,Z]=L(-3.12,0,12.76)
    // Grounded elliptical hooped timber brim plinth sitting squarely on the green tank (y 1.335), clear of rails & hoops.
    put('post',X,1.36,Z,.50,.08,.70,0x5b6b7a)
    put('post',X,1.42,Z,.47,.06,.66,0x8a5a36)
    // Pastel mint-cream deck contrast collar & glossy cranberry-pink jelly splash rim under jelly_gardener's boots.
    const mintCollarM=std(0xe8faee,{roughness:.24,emissive:0x9ad8b6,emissiveIntensity:.48,envMapIntensity:.65})
    M(cyl,mintCollarM,X,1.454,Z,.43,.01,.61)
    M(new T.TorusGeometry(1,.036,8,32),pinkM,X,1.460,Z,.45,.63,.45,Math.PI/2)
    // Lighter pastel mint-cream arched backdrop medallion + soft blush-cream contrast halo directly behind jelly_gardener.
    const arch=(w,h)=>{const s=new T.Shape();s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,h);s.absarc(0,h,w,0,Math.PI,false);s.closePath();return s}
    const [bx,,bz]=L(-3.407,0,12.78)
    const frameGeo=new T.ExtrudeGeometry(arch(.72,1.47),{depth:.022,bevelEnabled:false});frameGeo.translate(0,0,-.011)
    const frameM=std(0x9a6d3f,{roughness:.34,metalness:.55,envMapIntensity:.85})
    const bFrame=new T.Mesh(frameGeo,frameM);bFrame.position.copy(V(bx,1.46,bz));bFrame.rotation.y=Math.PI/2;G.add(bFrame)
    const mintBackM=new T.MeshStandardMaterial({color:0xecfaef,emissive:0xb4e5c8,emissiveIntensity:.58,roughness:.36,metalness:0,side:T.DoubleSide})
    const bFace=new T.Mesh(new T.ShapeGeometry(arch(.68,1.44),28),mintBackM);bFace.position.copy(V(bx+.014,1.49,bz));bFace.rotation.y=Math.PI/2;G.add(bFace)
    const haloM=new T.MeshStandardMaterial({color:0xffd8e8,emissive:0xff9bc8,emissiveIntensity:.44,transparent:true,opacity:.34,roughness:.25,depthWrite:false,side:T.DoubleSide})
    const bHalo=new T.Mesh(new T.CircleGeometry(1,32),haloM);bHalo.position.copy(V(bx+.019,2.66,bz));bHalo.scale.set(.62,.94,1);bHalo.rotation.y=Math.PI/2;G.add(bHalo)
    // Flanking glossy cranberry-pink jelly splash beads & rim catchlight.
    for(const [dz,dy,r] of [[-.56,2.85,.052],[-.62,2.42,.042],[.58,2.18,.048]]){
      const [dx,,dzz]=L(-3.08,0,12.76+dz);M(sph,pinkM,dx,dy,dzz,r,r*1.55,r)
    }
    glint(X+.30,1.485,Z-.18,.085,.025,.05,CHROME)
    // Wired from park-cast.mjs (zero new GLB bytes): scaled up gracefully (2.34 m tall) on the brim perch, facing east (+x).
    placeCast(G,'jelly_gardener',V(X,1.44,Z),[1.45,2.34,.95],Math.PI/2)
    // Unobstructive name plate mounted low on the front tank rim (below the boots & rail sightline in standing & cart eye).
    const [sx,,sz]=L(-2.22,0,12.76)
    for(const dz of [-.36,.36]){
      put('post',sx-.06,1.38,sz+dz,.032,.34,.032,0xb0743d)
      put('box',sx-.15,1.46,sz+dz,.18,.032,.032,0xb0743d)
    }
    put('box',sx-.012,1.44,sz,.02,.23,.97,0x3b1830)
    ctx.sign('QUIVER GLOP',sx,1.44,sz,.95,.21,'#ff4f98',Math.PI/2,'#fff3fa')
  }

  // ======================================================================================================
  // #14 GALLTANK (keep, Gloop display toy): Neon Batch-3 polished spout_tortoise_b3_v2 GLB pouring into a glass beaker.
  // Stands in the 1 m pocket between the W and I runs (plan x -29..-28.15, z 25.5..26.5).
  // ======================================================================================================
  {
    const cx=-28.60, cz=25.97, yaw=-Math.PI*.36
    // Low dark-iron & brass-rimmed floor pad inside the 1 m pocket.
    put('box',cx,.02,cz,.78,.04,.9,0x14202e)
    put('box',cx,.042,cz,.8,.012,.92,0xb0743d)
    // Shared park-cast.mjs registry entry (spout_tortoise_b3_v2.glb); 3/4 pose faces west-southwest toward aisle.
    placeCast(G,'spout_tortoise',V(cx,.04,cz),[.8,.9,.86],yaw)
    // Pouring lime ooze stream emerging from the hollow spout bore, arcing cleanly over the lower lip into beaker center.
    const fwd=(d)=>[cx+d*sin(yaw),cz-d*cos(yaw)]
    const [s0x,s0z]=fwd(.398), [s1x,s1z]=fwd(.448), [s2x,s2z]=fwd(.470), [bx,bz]=fwd(.475)
    const pourM=std(0x98f22c,{roughness:.12,emissive:0x428c0a,emissiveIntensity:.38,envMapIntensity:.85})
    const meniscusM=std(0xc6ff4a,{roughness:.08,emissive:0x7be018,emissiveIntensity:.55,envMapIntensity:1.0})
    const beakerGlassM=new T.MeshStandardMaterial({color:0xdff6df,transparent:true,opacity:.38,roughness:.05,envMap:env,envMapIntensity:1.35,depthWrite:false,side:T.DoubleSide})
    ooze([[s0x,.752,s0z],[s1x,.730,s1z],[s2x,.510,s2z],[bx,.185,bz]],.027,.019,pourM,18)
    // Specular catchlights along the aisle-facing edge of the pouring stream.
    glint(s2x+.022*sin(yaw),.62,s2z-.022*cos(yaw),.022,.085,.022,CHROME)
    glint(bx+.021*sin(yaw),.34,bz-.021*cos(yaw),.018,.06,.018,CHROME)
    // Level iron & brass beaker coaster flush with the pad edge (stays inside S3/I front line x -29.15, zero aisle protrusion).
    put('post',bx,.02,bz,.108,.04,.108,0x14202e)
    put('post',bx,.041,bz,.112,.012,.112,0xb0743d)
    // Glass beaker sitting cleanly on the y 0.048 coaster: thick base, tapered glass wall, chrome rim collar & mid-band.
    M(cyl,beakerGlassM,bx,.055,bz,.084,.014,.084)
    M(new T.CylinderGeometry(1,.89,1,24,1,true),beakerGlassM,bx,.178,bz,.094,.26,.094)
    M(new T.TorusGeometry(.095,.0085,8,28),chromeM,bx,.308,bz,1,1,1,Math.PI/2)
    M(new T.TorusGeometry(.0915,.0035,6,28),chromeM,bx,.245,bz,1,1,1,Math.PI/2)
    // Lime ooze fill, bright clinging meniscus collar, and central pour splash crown.
    M(cyl,greenM,bx,.126,bz,.080,.128,.080)
    M(cyl,meniscusM,bx,.191,bz,.081,.012,.081)
    M(new T.TorusGeometry(.080,.009,8,28),meniscusM,bx,.195,bz,1,1,1,Math.PI/2)
    M(sph,meniscusM,bx,.198,bz,.034,.016,.034)
    M(new T.TorusGeometry(.042,.007,6,20),meniscusM,bx,.197,bz,1,1,1,Math.PI/2)
    // wall-mounted header on the east wall behind it, facing west
    ctx.sign('GALLTANK',-28.17,1.22,cz,.9,.2,'#0f2a3a',-Math.PI/2,'#c8ff5a')
  }
}
