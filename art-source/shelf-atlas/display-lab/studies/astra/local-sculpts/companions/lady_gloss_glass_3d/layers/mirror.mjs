// Local point is a normalized position in the ghost's own frame.
// Returns an sRGB hex color behind the separate projected ghost layer.
export function mirrorAt(point,frame,projection) {
 const {axes,height,palette,highlight:h,stripe:s}=projection;
 const [x,y]=axes.map(([u,v,w,o])=>point[0]*u+point[1]*v+point[2]*w+o);
 if(Math.abs(x+h.slope*y+Math.sin(h.phaseScale*frame)*h.travel)<h.halfWidth)return palette[3];
 const diagonal=x+y;
 return y>height-6||Math.abs(diagonal-s.interval*Math.round(diagonal/s.interval))<s.halfWidth ? palette[1] : palette[0];
}
