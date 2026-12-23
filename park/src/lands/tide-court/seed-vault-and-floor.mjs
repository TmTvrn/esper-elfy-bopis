// Seed Court's ceiling arches, skylights, pendants and sunlit floor.
import {cos,sin,ctx} from '../../core/scene-context.mjs'

export function buildSeedVaultAndFloor({face,surface,plate,bronze,gold,sides,line,leaf,gem,fan,tQuad,aqua,sun,tri,plum,wine,mint,cream,star,bevelLeaf,finish,tint,tDisc,disc,chevron,ink,jade,finishGlass}){

 // =========================================================================
 // 4. GOLDEN VAULTED ATRIUM ARCHES, SKYLIGHTS & WINGED-SEED PENDANTS
 // Strictly y <= 5.62 so nothing pokes into Level 1 (Loop floor at y = 6.0).
 // =========================================================================
 face(0,44)
 surface(5.994,3.154,5.494,1.407,['#42214e','#552049','#7c3856','#3d1840','#782b56'],9,3)
 plate(0,3.211,1.448,6,.106,.048,bronze,.014,gold)
 for(let i=-3;i<=3;i++){
   const u=.85*i
   for(const s of sides){
     line([[u,3.21,1.445],[u+s*.08,3.68,1.444],[u+s*.29,4.1,1.454],[u+s*.42,4.34,1.428]],.072,'#e37254',.022)
     leaf([u,3.495,1.466],[u+.32*s,3.99,1.456],.105,i%2?'#146c7d':'#9d4388',gold)
   }
   gem(u,3.382,1.482,.075,.134,.054,gold,6)
 }
 // Vaulted polygonal seed-case ceiling arches & stained-glass turquoise/chartreuse skylights
 face(0,0)
 for(let i=0;i<8;i++){
   const x=-8.98+i*1.5
   for(let j=0;j<4;j++){
     const z=45.42+j*1.82
     const skylight=(i>=4&&j<=1)||((i+j)%4===0&&i>=2)
     const c=skylight?'#1698a8':['#682850','#4f1d42','#421b4d','#802f52','#401b40'][(i+j*2)%5]
     const p=[x,5.572,z],q=[x+1.5,5.572,z],r=[x+1.5,5.572,z+1.82],t=[x,5.572,z+1.82]
     fan([p,q,r,t],[x+.75,5.298,z+.91],c,skylight?1.45:.62)
     if(skylight){
       // Glowing faceted aquamarine & gold skylight crystal insert
       const m=[x+.75,5.285,z+.91]
       tQuad([x+.28,5.48,z+.32],[x+1.22,5.48,z+.32],[x+1.22,5.48,z+1.5],[x+.28,5.48,z+1.5],aqua,'#8affea',sun,'#75ffda')
       tri([x+.25,5.52,z+.91],[x+.75,5.52,z+.28],m,'#24c6d4','#88fff2',aqua)
       tri([x+1.25,5.52,z+.91],[x+.75,5.52,z+1.54],m,'#a6e844',sun,'#54e8d2')
     }
     for(const s of sides){
       const a=[x+.75,5.085,z+.91],b=[x+.75+s*.75,5.599,z]
       const k=[x+.75+s*.33,5.128,z+.53]
       tri(a,k,b,bronze,'#fa9468',plum)
       tri(a,b,[x+.75+s*.1,5.38,z+.51],gold,plum,wine)
       line([a,k,b],.024,gold,.016)
       if((i+j)%3===0)leaf(a,[x+.75+s*.71,5.439,z+1.76],.22,j===1?'#cee036':'#0892a0',mint)
     }
   }
 }
 // Five suspended winged-seed blossom pendant lanterns (clear of the green crown)
 for(const [x,z,y,r] of [[5.81,45.711,4.218,.315],[5.357,45.912,4.698,.29],[6.174,45.99,4.43,.2],[3.23,46.809,4.431,.385],[2.69,46.734,4.012,.265]]){
   face(x,z,.65)
   line([[0,5.6,0],[0,y,0]],.02,gold)
   gem(0,y+.09,0,r*.34,r*.41,r*.34,gold,6)
   gem(0,y-r*.46,0,r*.38,r*.67,r*.38,'#ffbe14',7)
   gem(0,y-r*.48,0,r*.24,r*.48,r*.24,cream,6)
   star(0,y-r*.466,r*.378,r*.39,cream)
   for(const s of sides)for(const j of sides){
     bevelLeaf([0,y,0],[r*s,y-r*.48,j*r*.36],r*.225,'#7a2fa0',j===1?'#f594ff':'#b44fd0',sun,gold,.085*s)
   }
 }
 finish('details0','Seed Court • vault, rest bay and fountain')

 // =========================================================================
 // 5. WARM SUNLIT FLOOR, DAPPLED LIGHT POOLS, FOOTPRINTS & CHEVRONS
 // Note: under face(0,0), local u maps to plan x = -u, local v maps to plan z = v!
 // =========================================================================
 face(0,0)
 const fields=['#945274','#b3676e','#cc7b6d','#cf8782','#a85a6f','#9d5572','#9f6580','#7a4b69']
 for(let i=0;i<20;i++)for(let j=0;j<13;j++){
   const u=-11+i*.86,v=42.34+j*.884
   const p=[u,.008,v],q=[u+.86,.008,v],r=[u+.86,.008,v+.884],s=[u,.008,v+.884]
   const c=fields[(i*7+j*5+i*j)%8]
   // Warm diagonal sunlit pool across the open right walkway (u∈[-5.5,-1.5], v∈[44,51])
   const sunBand=Math.max(0,1-Math.hypot((u+3.3)*.42,(v-47.2)*.26))
   const k=(.74+.44*cos(i*.72+j*.89))*(1+.22*sunBand)
   tri(p,q,r,tint(c,.78),tint(c,k),c)
   tri(p,r,s,c,tint(c,.72+k*.54),tint(c,.66))
   if((i+2*j)%4===1&&u>-7.5&&u<-.5){
     const a=[u+.08,.0095,v+.14],b=[u+.78,.0095,v+.68]
     tri(a,[u+.31,.0095,v+.24],b,c,'#ffc86e','#f29a76')
     tri(a,b,[u+.5,.0095,v+.6],c,'#ffe288','#f7aa74')
   }
 }
 // Soft translucent sunlit leaf-dapple pools raking across the right walkway
 for(const [du,dv,rx,rz] of [[-2.6,45.8,1.05,.62],[-3.4,47.3,1.2,.68],[-2.1,48.6,.95,.58],[-4.6,49.4,1.15,.55],[-1.8,44.4,.95,.6]]){
   tDisc(du,.011,dv,rx,rz,'#ffe588',8,false,.25)
 }
 // Three-toed glowing visitor footprint inlays leading from foreground to the map
 for(let i=0;i<7;i++){
   const t=i/6,u=-7.56+3.049*t+.082*(-1)**i,v=50.937-4.064*t+.108*(-1)**i
   const c=i<5?'#ffc86a':mint
   disc(u,.012,v,.076,.07,c,7)
   for(let j=-1;j<=1;j++)disc(u+.09*cos(j*.797-.866),.013,v+.09*sin(j*.797-.866),.031,.041,c,6)
 }
 // Sweeping flush golden guide arc & crisp V-shaped directional brass chevrons
 const arcPts=[]
 for(let j=0;j<10;j++){
   const u=-4.18+.36*j,v=46.84-.021*j*j
   arcPts.push([u,.012,v])
   if(j<8)chevron(u,v,.36,-.042*j,.145,.014,gold,sun)
 }
 line(arcPts,.016,gold,.012)
 // Grounded baked contact shadows + glowing mint footlight halo under signpost
 for(const [x,v,r,d] of [[4.21,46.2,.72,.56],[7.624,45.932,1.76,.48],[3.635,49.647,.36,.62]]){
   disc(-x,.015,v,r,d,ink,14,false,2.74)
   disc(-x,.016,v,r*.8,d*.76,'#150d24',12)
 }
 tDisc(-4.2,.0175,46.2,.86,.68,mint,14,false,.15)
 // Sprouting golden-jade finials along the curving helix balcony facing Seed Court
 let prev=null
 for(const [s,x,y,z] of ctx.helix||[]){
   if(z<35||y>3.65){prev=null;continue}
   const a=Math.atan2(z-28,x),u=-13.85*cos(a),v=28+13.85*sin(a)
   const p=[u,y+1.094,v]
   if(prev)line([prev,p],.022,gold)
   prev=p
   if(Math.floor(s*2)%4===0){
     for(const k of sides)leaf([u,y+.938,v],[u+.16*k,y+1.235,v+.035],.052,jade,sun)
     gem(u,y+1.192,v,.044,.086,.048,sun,5)
   }
 }
 finish('details0','Seed Court • path to the spring')
 finishGlass('details0','Seed Court • skylight panes, water glow and sun dapples',.34)
}
