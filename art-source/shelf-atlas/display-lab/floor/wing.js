// Side-panel fittings use the same pivot for toys, signs and trim.
export function turn(kit,x,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  const X=(u,v)=>x+c*u+s*v,Z=(u,v)=>z-s*u+c*v
  const put=(type,u,h,v,w,H,d,tint,rx=0,a=0,rz=0)=>
    kit.put(type,X(u,v),h,Z(u,v),w,H,d,tint,rx,angle+a,rz)
  const figure=(id,u,h,v,size,a=0)=>kit.figure(id,X(u,v),h,Z(u,v),size,angle+a)
  const logo=(key,u,h,v,w,H)=>kit.logo(key,X(u,v),h,Z(u,v),w,H,angle)
  const box=(...p)=>put('box',...p)
  const bead=(...p)=>put('bead',...p)
  const pad=(...p)=>put('rod',...p)
  const ball=(u,h,v,d,tint)=>put('bulb',u,h,v,d,d,d,tint)
  const disc=(u,h,v,d,t,tint)=>pad(u,h,v,d,t,d,tint,Math.PI/2)
  function line(u,h,U,H,v,w,d,tint){
    box((u+U)/2,(h+H)/2,v,Math.hypot(U-u,H-h)+.005,w,d,tint,0,0,Math.atan2(H-h,U-u))
  }
  const oval=(u,h,v,w,H,d,c,rz=0)=>bead(u,h,v,w,H,d,c,0,0,rz)
  return {oval,put,box,bead,pad,ball,disc,figure,logo,line}
}
